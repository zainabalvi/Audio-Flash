
import os
import logging

from dotenv import load_dotenv

# Load backend/.env before importing modules that use environment variables.
load_dotenv()

import assemblyai as aai
from google import genai
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from auth.routes import router as auth_router
from flashcard_routes import router as flashcard_router
from database import Base, engine
import models


# --------------------------------------------------
# Logging and configuration
# --------------------------------------------------

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

ASSEMBLYAI_API_KEY = os.getenv("ASSEMBLYAI_API_KEY")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# This default fixes the missing-model configuration error.
# You can override it by setting GEMINI_MODEL in backend/.env.
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.8-flash")

if ASSEMBLYAI_API_KEY:
    aai.settings.api_key = ASSEMBLYAI_API_KEY

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

ALLOWED_EXTENSIONS = {".ogg", ".mp3", ".wav", ".m4a"}


# --------------------------------------------------
# FastAPI application
# --------------------------------------------------

app = FastAPI(title="Audio Flash API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "http://10.10.103.128:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Create database tables if they do not already exist.
Base.metadata.create_all(bind=engine)

# Register routers once each.
app.include_router(auth_router)
app.include_router(flashcard_router)


# --------------------------------------------------
# Helper function
# --------------------------------------------------

def validate_audio_file(file: UploadFile):
    filename = file.filename or ""
    extension = os.path.splitext(filename)[1].lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Unsupported audio format. Use OGG, MP3, WAV, or M4A.",
        )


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
# Validate an audio upload
# --------------------------------------------------

@app.post("/api/audio/upload")
async def upload_audio(file: UploadFile = File(...)):
    validate_audio_file(file)

    try:
        audio_data = await file.read()

        if not audio_data:
            raise HTTPException(
                status_code=400,
                detail="The selected audio file is empty.",
            )

        return {
            "filename": file.filename,
            "size_bytes": len(audio_data),
            "message": "Audio file received successfully.",
        }

    finally:
        await file.close()


# --------------------------------------------------
# Transcribe audio and optionally translate it
# --------------------------------------------------

@app.post("/api/audio/transcribe")
async def transcribe_audio(file: UploadFile = File(...)):
    validate_audio_file(file)

    try:
        audio_data = await file.read()

        if not audio_data:
            raise HTTPException(
                status_code=400,
                detail="The selected audio file is empty.",
            )

        if not ASSEMBLYAI_API_KEY:
            raise HTTPException(
                status_code=503,
                detail="ASSEMBLYAI_API_KEY is missing from backend .env.",
            )

        # Transcribe the uploaded audio with AssemblyAI.
        transcriber = aai.Transcriber()
        transcript = transcriber.transcribe(audio_data)

        if transcript.status == aai.TranscriptStatus.error:
            logger.error("AssemblyAI transcription failed: %s", transcript.error)
            raise HTTPException(
                status_code=502,
                detail="Audio transcription failed. Please try another recording.",
            )

        original_text = (transcript.text or "").strip()

        if not original_text:
            raise HTTPException(
                status_code=422,
                detail="No speech was detected in the audio file.",
            )

        # Translation is optional. If Gemini is unavailable, preserve
        # the original transcript so the user does not lose the transcription.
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
                    translation_status = "translation unavailable; original returned"

            except Exception:
                logger.exception("Gemini translation failed.")
                translation_status = "translation unavailable; original returned"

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
