
import json
import logging
import os

import assemblyai as aai
from dotenv import load_dotenv
from fastapi import APIRouter, BackgroundTasks, Depends, File, HTTPException, UploadFile
from google import genai
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from auth.dependencies import get_current_user
from database import SessionLocal, get_db
from models import Flashcard, ProcessingJob
from flashcard_routes import parse_flashcards, VALID_CATEGORIES

load_dotenv()

logger = logging.getLogger(__name__)

ASSEMBLYAI_API_KEY = os.getenv("ASSEMBLYAI_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

gemini_client = (
    genai.Client(api_key=GEMINI_API_KEY)
    if GEMINI_API_KEY
    else None
)

router = APIRouter(prefix="/api/jobs", tags=["Background Jobs"])

ALLOWED_EXTENSIONS = {".ogg", ".mp3", ".wav", ".m4a", ".webm"}
MAX_AUDIO_SIZE = 25 * 1024 * 1024
MAX_TRANSCRIPT_LENGTH = 50000


class TranscriptJobRequest(BaseModel):
    transcript: str = Field(min_length=1, max_length=MAX_TRANSCRIPT_LENGTH)


def update_job(db, job, *, status=None, stage=None, progress=None,
               error_message=None, result_json=None):
    if status is not None:
        job.status = status
    if stage is not None:
        job.stage = stage
    if progress is not None:
        job.progress = progress
    if error_message is not None:
        job.error_message = error_message
    if result_json is not None:
        job.result_json = result_json

    db.commit()
    db.refresh(job)


def generate_and_save_cards(db, job, user_id, transcript):
    if not transcript.strip():
        raise ValueError("The lecture transcript is empty.")

    if len(transcript) > MAX_TRANSCRIPT_LENGTH:
        raise ValueError(
            "The transcript exceeds 50,000 characters. "
            "Please use a shorter transcript."
        )

    if gemini_client is None:
        raise ValueError("GEMINI_API_KEY is missing from backend .env.")

    update_job(
        db, job,
        status="processing",
        stage="generating_flashcards",
        progress=55,
    )

    response = gemini_client.models.generate_content(
        model=GEMINI_MODEL,
        contents=f"""
Create 5 useful study flashcards from this lecture transcript.

Return ONLY a valid JSON array. Each item must contain:
- question
- answer
- category: exactly concept, formula, or definition

Example:
[
  {{
    "question": "What is active recall?",
    "answer": "Retrieving information from memory without viewing notes.",
    "category": "definition"
  }}
]

Use only information supported by the transcript.

TRANSCRIPT:
{transcript}
""",
    )

    generated = parse_flashcards(response.text or "")

    if not isinstance(generated, list) or not generated:
        raise ValueError("Gemini did not return any flashcards.")

    saved_cards = []

    for item in generated:
        if not isinstance(item, dict):
            continue

        question = str(item.get("question", "")).strip()
        answer = str(item.get("answer", "")).strip()
        category = str(item.get("category", "concept")).strip().lower()

        if not question or not answer:
            continue

        if category not in VALID_CATEGORIES:
            category = "concept"

        card = Flashcard(
            user_id=user_id,
            question=question[:2000],
            answer=answer[:5000],
            category=category,
        )
        db.add(card)
        saved_cards.append(card)

    if not saved_cards:
        raise ValueError("Gemini returned no valid question-and-answer cards.")

    update_job(
        db, job,
        stage="saving_flashcards",
        progress=85,
    )

    db.commit()

    for card in saved_cards:
        db.refresh(card)

    result = {
        "text": transcript,
        "flashcards": [
            {
                "id": card.id,
                "question": card.question,
                "answer": card.answer,
                "category": card.category,
            }
            for card in saved_cards
        ],
    }

    update_job(
        db, job,
        status="completed",
        stage="completed",
        progress=100,
        result_json=json.dumps(result),
    )


def run_job(job_id, user_id, job_type, payload):
    """Run processing with a fresh database session."""
    db = SessionLocal()

    try:
        job = (
            db.query(ProcessingJob)
            .filter(
                ProcessingJob.id == job_id,
                ProcessingJob.user_id == user_id,
            )
            .first()
        )

        if job is None:
            return

        update_job(
            db, job,
            status="processing",
            stage="starting",
            progress=5,
        )

        transcript = ""

        if job_type == "audio":
            update_job(
                db, job,
                stage="transcribing_audio",
                progress=15,
            )

            if not ASSEMBLYAI_API_KEY:
                raise ValueError("ASSEMBLYAI_API_KEY is missing from backend .env.")

            aai.settings.api_key = ASSEMBLYAI_API_KEY
            audio_data = payload["audio_data"]

            transcription = aai.Transcriber().transcribe(audio_data)

            if transcription.status == aai.TranscriptStatus.error:
                raise ValueError(
                    "Audio transcription failed. Please try another recording."
                )

            transcript = (transcription.text or "").strip()

            if not transcript:
                raise ValueError("No speech was detected in the audio file.")

            # Match the existing feature: try English translation, but
            # retain the original transcript if translation fails.
            if gemini_client is not None:
                update_job(
                    db, job,
                    stage="translating_transcript",
                    progress=40,
                )

                try:
                    translated = gemini_client.models.generate_content(
                        model=GEMINI_MODEL,
                        contents=(
                            "Translate this lecture transcript into clear English. "
                            "Preserve technical terms, formulas, names, and meaning. "
                            "Return only the translation.\n\n"
                            f"TRANSCRIPT:\n{transcript}"
                        ),
                    )
                    translated_text = (translated.text or "").strip()
                    if translated_text:
                        transcript = translated_text
                except Exception:
                    logger.exception("Optional transcript translation failed.")

        elif job_type == "transcript":
            transcript = payload["transcript"].strip()

        else:
            raise ValueError("Unsupported background job type.")

        generate_and_save_cards(db, job, user_id, transcript)

    except Exception as error:
        logger.exception("Background job %s failed.", job_id)

        try:
            job = (
                db.query(ProcessingJob)
                .filter(ProcessingJob.id == job_id)
                .first()
            )

            if job is not None:
                update_job(
                    db, job,
                    status="failed",
                    stage="failed",
                    error_message=str(error)[:1000],
                )
        except Exception:
            db.rollback()
            logger.exception("Could not update failed job %s.", job_id)

    finally:
        db.close()


def create_job(db, user_id, job_type, filename=None):
    job = ProcessingJob(
        user_id=user_id,
        job_type=job_type,
        status="pending",
        stage="queued",
        progress=0,
        filename=filename,
    )
    db.add(job)
    db.commit()
    db.refresh(job)
    return job


def job_to_dict(job):
    result = {
        "id": job.id,
        "job_type": job.job_type,
        "status": job.status,
        "stage": job.stage,
        "progress": job.progress,
        "filename": job.filename,
        "error_message": job.error_message,
        "created_at": (
            job.created_at.isoformat()
            if job.created_at else None
        ),
        "updated_at": (
            job.updated_at.isoformat()
            if job.updated_at else None
        ),
    }

    if job.status == "completed" and job.result_json:
        result["result"] = json.loads(job.result_json)

    return result


@router.post("/transcript", status_code=202)
def start_transcript_job(
    request: TranscriptJobRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    transcript = request.transcript.strip()

    if not transcript:
        raise HTTPException(status_code=422, detail="Transcript cannot be empty.")

    job = create_job(db, current_user.id, "transcript")

    background_tasks.add_task(
        run_job,
        job.id,
        current_user.id,
        "transcript",
        {"transcript": transcript},
    )

    return job_to_dict(job)


@router.post("/audio", status_code=202)
async def start_audio_job(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    filename = (file.filename or "").strip()
    extension = os.path.splitext(filename)[1].lower()

    try:
        if not filename:
            raise HTTPException(status_code=400, detail="Please select an audio file.")

        if extension not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400,
                detail="Use an OGG, MP3, WAV, M4A, or WEBM audio file.",
            )

        audio_data = await file.read(MAX_AUDIO_SIZE + 1)

        if not audio_data:
            raise HTTPException(status_code=400, detail="The audio file is empty.")

        if len(audio_data) > MAX_AUDIO_SIZE:
            raise HTTPException(
                status_code=413,
                detail="Audio file must be no larger than 25 MiB.",
            )

        job = create_job(db, current_user.id, "audio", filename)

        background_tasks.add_task(
            run_job,
            job.id,
            current_user.id,
            "audio",
            {"audio_data": audio_data},
        )

        return job_to_dict(job)

    finally:
        await file.close()


@router.get("/{job_id}")
def get_job_status(
    job_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    job = (
        db.query(ProcessingJob)
        .filter(
            ProcessingJob.id == job_id,
            ProcessingJob.user_id == current_user.id,
        )
        .first()
    )

    if job is None:
        raise HTTPException(status_code=404, detail="Processing job not found.")

    return job_to_dict(job)

