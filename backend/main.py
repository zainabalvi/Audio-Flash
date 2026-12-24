import os
import json
import logging
import re

from dotenv import load_dotenv

# Load backend/.env before importing modules that use environment variables.
load_dotenv()

import assemblyai as aai
from google import genai
from fastapi import FastAPI, UploadFile, File, Form, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field

from auth.routes import router as auth_router
from flashcard_routes import router as flashcard_router
from job_routes import router as job_router
from admin_routes import router as admin_router
from database import Base, engine
import models


# --------------------------------------------------
# Logging and configuration
# --------------------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

ASSEMBLYAI_API_KEY = os.getenv("ASSEMBLYAI_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

GEMINI_MODEL = os.getenv(
    "GEMINI_MODEL",
    "gemini-3.5-flash-lite",
)

if ASSEMBLYAI_API_KEY:
    aai.settings.api_key = ASSEMBLYAI_API_KEY

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

ALLOWED_EXTENSIONS = {".ogg", ".mp3", ".wav", ".m4a", ".webm"}
MAX_AUDIO_SIZE = 25 * 1024 * 1024  # 25 MiB
MAX_TRANSCRIPT_LENGTH = 100_000


# --------------------------------------------------
# Request models
# --------------------------------------------------

class NotesRequest(BaseModel):
    """Request body for generating lecture notes."""

    transcript: str = Field(
        ...,
        min_length=1,
        max_length=MAX_TRANSCRIPT_LENGTH,
        description="The lecture transcript used to generate notes.",
    )
    language: str = Field(
        default="English",
        min_length=1,
        max_length=50,
        description="The language in which to generate lecture notes.",
    )


# --------------------------------------------------
# FastAPI application
# --------------------------------------------------

app = FastAPI(title="Audio Flash API")

# Allow the local frontend and deployed Vercel frontends.
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://10.10.103.128:3000",
        "https://audioflash-ai.vercel.app",
        "https://audioflash-4v3rsd97c-audio-flash.vercel.app",
         "https://audio-flash-6tyk.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create missing tables without dropping existing data.
Base.metadata.create_all(bind=engine)

# Register all existing routers.
app.include_router(auth_router)
app.include_router(flashcard_router)
app.include_router(job_router)
app.include_router(admin_router)


# --------------------------------------------------
# Helper functions
# --------------------------------------------------

def validate_audio_file(file: UploadFile):
    """Validate the uploaded filename and audio extension."""

    filename = (file.filename or "").strip()

    if not filename:
        raise HTTPException(
            status_code=400,
            detail="Please select an audio file.",
        )

    extension = os.path.splitext(filename)[1].lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=(
                "Unsupported audio format. "
                "Please use OGG, MP3, WAV, M4A, or WEBM."
            ),
        )


def validate_audio_size(audio_data: bytes):
    """Reject empty audio and files larger than 25 MiB."""

    if not audio_data:
        raise HTTPException(
            status_code=400,
            detail="The selected audio file is empty.",
        )

    if len(audio_data) > MAX_AUDIO_SIZE:
        raise HTTPException(
            status_code=413,
            detail=(
                "Audio file is too large. "
                "Please upload a file no larger than 25 MiB."
            ),
        )


def clean_json_response(response_text: str) -> str:
    """Remove optional Markdown code fences from Gemini's response."""

    cleaned = response_text.strip()

    if cleaned.startswith("```"):
        cleaned = re.sub(
            r"^```(?:json)?\s*",
            "",
            cleaned,
            count=1,
            flags=re.IGNORECASE,
        )
        cleaned = re.sub(
            r"\s*```$",
            "",
            cleaned,
            count=1,
        )

    return cleaned.strip()


# --------------------------------------------------
# Basic test route
# --------------------------------------------------

@app.get("/")
def home():
    return {"message": "Audio Flash API is running."}


# --------------------------------------------------
# Test Gemini connection
# --------------------------------------------------

@app.get("/test-gemini")
def test_gemini():
    if client is None:
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY is missing from backend .env.",
        )

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents="Reply with exactly: Gemini is working.",
        )

        return {
            "message": "Gemini connection successful.",
            "model": GEMINI_MODEL,
            "response": response.text or "",
        }

    except Exception:
        logger.exception("Gemini connection test failed.")
        raise HTTPException(
            status_code=502,
            detail=(
                "Gemini connection failed. Check the API key, "
                "model availability, and API quota."
            ),
        )


# --------------------------------------------------
# Generate lecture summary and important notes
# --------------------------------------------------

@app.post("/api/notes/generate")
def generate_notes(request: NotesRequest):
    """Generate lecture notes from a transcript in the selected language."""

    if client is None:
        raise HTTPException(
            status_code=503,
            detail="GEMINI_API_KEY is missing from backend .env.",
        )

    transcript = request.transcript.strip()
    language = request.language.strip()

    if not transcript:
        raise HTTPException(
            status_code=400,
            detail="Please provide a lecture transcript.",
        )

    if not language:
        raise HTTPException(
            status_code=400,
            detail="Please select a language for the lecture notes.",
        )

    prompt = f"""
You are an educational assistant for university students.

Create clear, accurate study notes from the lecture transcript below.

LANGUAGE REQUIREMENTS:
1. Write all notes in {language}.
2. Use simple, student-friendly language.
3. Keep technical terms, names, and formulas accurate.
4. Preserve the meaning of the original transcript.
5. Do not invent facts or unsupported information.

NOTES REQUIREMENTS:
1. Write a clear, concise summary of the lecture.
2. Extract the most important concepts and ideas.
3. Include definitions, formulas, technical terms, and examples
   when they appear in the transcript.
4. Explain formulas and their variables when enough information
   is available.
5. Organize important notes into meaningful sections.
6. If the transcript is unclear or incomplete, do not guess.
7. Return valid JSON only, without Markdown or commentary.
8. The important_notes field must be a list of objects, each
   containing a heading and a content field.
9. If no formula appears in the transcript, do not invent one.

Use exactly this JSON structure:
{{
  "summary": "A short overview of the lecture.",
  "important_notes": [
    {{
      "heading": "Key Concept",
      "content": "An explanation of the main idea."
    }}
  ]
}}

Include only notes relevant to the actual transcript.
All summary text, headings, and note content must be written in {language}.
Keep the JSON keys exactly as specified above.

LECTURE TRANSCRIPT:
{transcript}
"""

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=prompt,
        )

        response_text = (response.text or "").strip()

        if not response_text:
            raise HTTPException(
                status_code=502,
                detail="Gemini returned an empty notes response.",
            )

        cleaned_response = clean_json_response(response_text)

        try:
            notes_data = json.loads(cleaned_response)
        except json.JSONDecodeError:
            logger.error("Gemini returned invalid JSON for lecture notes.")
            raise HTTPException(
                status_code=502,
                detail=(
                    "Gemini returned notes in an invalid format. "
                    "Please try generating the notes again."
                ),
            )

        if not isinstance(notes_data, dict):
            raise HTTPException(
                status_code=502,
                detail="Gemini returned an invalid notes structure.",
            )

        summary = notes_data.get("summary")
        important_notes = notes_data.get("important_notes")

        if not isinstance(summary, str) or not summary.strip():
            raise HTTPException(
                status_code=502,
                detail="Gemini did not return a valid lecture summary.",
            )

        if not isinstance(important_notes, list):
            raise HTTPException(
                status_code=502,
                detail="Gemini did not return a valid list of important notes.",
            )

        validated_notes = []

        for note in important_notes:
            if not isinstance(note, dict):
                continue

            heading = note.get("heading")
            content = note.get("content")

            if (
                isinstance(heading, str)
                and heading.strip()
                and isinstance(content, str)
                and content.strip()
            ):
                validated_notes.append(
                    {
                        "heading": heading.strip(),
                        "content": content.strip(),
                    }
                )

        return {
            "summary": summary.strip(),
            "important_notes": validated_notes,
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception("Lecture notes generation failed.")
        raise HTTPException(
            status_code=502,
            detail=(
                "Could not generate lecture notes. "
                "Check Gemini model availability, API quota, "
                "internet connection, and API configuration."
            ),
        )


# --------------------------------------------------
# Validate an audio upload
# --------------------------------------------------

@app.post("/api/audio/upload")
async def upload_audio(file: UploadFile = File(...)):
    validate_audio_file(file)

    try:
        audio_data = await file.read(MAX_AUDIO_SIZE + 1)
        validate_audio_size(audio_data)

        return {
            "filename": file.filename,
            "size_bytes": len(audio_data),
            "message": "Audio file received successfully.",
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception("Audio upload failed.")
        raise HTTPException(
            status_code=500,
            detail="Audio upload failed. Please try again.",
        )

    finally:
        await file.close()


# --------------------------------------------------
# Transcribe audio and optionally translate it
# --------------------------------------------------

@app.post("/api/audio/transcribe")
async def transcribe_audio(
    file: UploadFile = File(...),
    language: str | None = Form(None),
):
    validate_audio_file(file)

    try:
        audio_data = await file.read(MAX_AUDIO_SIZE + 1)
        validate_audio_size(audio_data)

        if not ASSEMBLYAI_API_KEY:
            raise HTTPException(
                status_code=503,
                detail="ASSEMBLYAI_API_KEY is missing from backend .env.",
            )

        transcriber = aai.Transcriber()
        selected_language = (language or "").strip().lower()
        if selected_language and selected_language != "auto":
            config = aai.TranscriptionConfig(language_code=selected_language)
            transcript = transcriber.transcribe(audio_data, config=config)
        else:
            transcript = transcriber.transcribe(audio_data)

        if transcript.status == aai.TranscriptStatus.error:
            logger.error(
                "AssemblyAI transcription failed: %s",
                transcript.error,
            )
            raise HTTPException(
                status_code=502,
                detail=(
                    "Audio transcription failed. "
                    "Please try another recording."
                ),
            )

        original_text = (transcript.text or "").strip()

        if not original_text:
            raise HTTPException(
                status_code=422,
                detail="No speech was detected in the audio file.",
            )

        translated_text = original_text
        translation_status = "original transcript returned"

        if client is not None:
            try:
                response = client.models.generate_content(
                    model=GEMINI_MODEL,
                    contents=(
                        "Translate the following lecture transcript into clear "
                        "English. Preserve technical terms, names, formulas, "
                        "and the original meaning. Return only the translated "
                        "transcript, without commentary.\n\n"
                        f"TRANSCRIPT:\n{original_text}"
                    ),
                )

                candidate_text = (response.text or "").strip()

                if candidate_text:
                    translated_text = candidate_text
                    translation_status = "translated to English"
                else:
                    translation_status = (
                        "translation unavailable; original returned"
                    )

            except Exception:
                logger.exception("Gemini translation failed.")
                translation_status = (
                    "translation unavailable; original returned"
                )

        return {
            "filename": file.filename,
            "status": "completed",
            "original_text": original_text,
            "text": translated_text,
            "translation_status": translation_status,
        }

    except HTTPException:
        raise

    except Exception:
        logger.exception("Audio processing failed.")
        raise HTTPException(
            status_code=502,
            detail=(
                "Audio processing failed. Check the AssemblyAI API key, "
                "internet connection, and audio file."
            ),
        )

    finally:
        await file.close()
