
import os
import json
import logging
import re

from dotenv import load_dotenv
from fastapi import APIRouter, Depends, HTTPException
from google import genai
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from auth.dependencies import get_current_user
from database import get_db
from models import Flashcard


# Load configuration from backend/.env.
load_dotenv()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

# IMPORTANT: This default is also needed here because this is a separate
# Python module from main.py.
GEMINI_MODEL = os.getenv("GEMINI_MODEL", "gemini-3.5-flash-lite")

client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

router = APIRouter(prefix="/api/flashcards", tags=["Flashcards"])

VALID_CATEGORIES = {"concept", "formula", "definition"}


# --------------------------------------------------
# Request validation models
# --------------------------------------------------

class TranscriptRequest(BaseModel):
    transcript: str = Field(min_length=1, max_length=50000)


class FlashcardPreviewRequest(BaseModel):
    transcript: str = Field(min_length=1, max_length=50000)
    language: str = Field(default="English", min_length=1, max_length=50)


class FlashcardCreate(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    answer: str = Field(min_length=1, max_length=5000)
    category: str = Field(default="concept", min_length=1, max_length=50)


class SaveReviewedRequest(BaseModel):
    flashcards: list[FlashcardCreate] = Field(min_length=1)


class FlashcardUpdate(BaseModel):
    question: str = Field(min_length=1, max_length=2000)
    answer: str = Field(min_length=1, max_length=5000)
    category: str = Field(default="concept", min_length=1, max_length=50)


# --------------------------------------------------
# Helper functions
# --------------------------------------------------

def check_gemini():
    if client is None:
        raise HTTPException(
            status_code=503,
            detail=(
                "Gemini API key is missing. "
                "Please check GEMINI_API_KEY in your backend .env file."
            ),
        )


def validate_category(category: str) -> str:
    category = category.strip().lower()

    if category not in VALID_CATEGORIES:
        raise HTTPException(
            status_code=422,
            detail="Category must be concept, formula, or definition.",
        )

    return category


def card_to_dict(card: Flashcard):
    return {
        "id": card.id,
        "question": card.question,
        "answer": card.answer,
        "category": card.category,
    }




def parse_flashcards(response_text: str):
    """Parse Gemini's JSON array, including Markdown code fences."""
    text = (response_text or "").strip()

    if not text:
        raise ValueError("Gemini returned an empty response.")

    text = re.sub(
        r"^```(?:json)?\s*",
        "",
        text,
        flags=re.IGNORECASE,
    )
    text = re.sub(r"\s*```$", "", text)

    try:
        data = json.loads(text)
    except json.JSONDecodeError:
        start = text.find("[")
        end = text.rfind("]")

        if start == -1 or end == -1 or end < start:
            raise ValueError(
                "Gemini did not return a valid JSON array."
            )

        try:
            data = json.loads(text[start:end + 1])
        except json.JSONDecodeError as error:
            raise ValueError(
                "Gemini returned malformed JSON. Please try again."
            ) from error

    if not isinstance(data, list):
        raise ValueError("Gemini response must be a JSON array.")

    return data


# --------------------------------------------------
# Create one flashcard
# POST /api/flashcards/
# --------------------------------------------------

@router.post("/")
def create_flashcard(
    request: FlashcardCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    question = request.question.strip()
    answer = request.answer.strip()

    if not question or not answer:
        raise HTTPException(
            status_code=422,
            detail="Question and answer cannot be empty.",
        )

    category = validate_category(request.category)

    card = Flashcard(
        user_id=current_user.id,
        question=question,
        answer=answer,
        category=category,
    )

    try:
        db.add(card)
        db.commit()
        db.refresh(card)
        return card_to_dict(card)

    except Exception:
        db.rollback()
        logger.exception("Failed to create flashcard.")
        raise HTTPException(
            status_code=500,
            detail="Could not save the flashcard.",
        )


# --------------------------------------------------
# Get the current user's flashcards
# GET /api/flashcards/
# --------------------------------------------------

@router.get("/")
def get_flashcards(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    cards = (
        db.query(Flashcard)
        .filter(Flashcard.user_id == current_user.id)
        .order_by(Flashcard.id.desc())
        .all()
    )

    return [card_to_dict(card) for card in cards]


# --------------------------------------------------
# Preview flashcards with Gemini (without saving)
# POST /api/flashcards/preview
# --------------------------------------------------

@router.post("/preview")
def preview_flashcards(request: FlashcardPreviewRequest):
    transcript = request.transcript.strip()
    language = request.language.strip() or "English"

    if not transcript:
        raise HTTPException(
            status_code=422,
            detail="Lecture transcript cannot be empty.",
        )

    check_gemini()

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=f"""
Create 5 useful study flashcards in {language} from the lecture transcript below.

Return ONLY a valid JSON array. Do not include Markdown fences or
any explanation outside the JSON.

Every item must contain:
- "question": a clear study question written in {language}
- "answer": a short, accurate answer based on the transcript, written in {language}
- "category": exactly one of "concept", "formula", or "definition"

Use this format:
[
  {{
    "question": "What is active recall?",
    "answer": "Retrieving information from memory without looking at notes.",
    "category": "definition"
  }}
]

Do not invent information that is not supported by the transcript.

LECTURE TRANSCRIPT:
{transcript}
""",
        )

        response_text = response.text or ""

        if not response_text.strip():
            raise ValueError("Gemini returned an empty response.")

        generated_cards = parse_flashcards(response_text)

        preview_cards = []

        for item in generated_cards:
            if not isinstance(item, dict):
                continue

            question = str(item.get("question", "")).strip()
            answer = str(item.get("answer", "")).strip()
            category = str(item.get("category", "concept")).strip().lower()

            if not question or not answer:
                continue

            if category not in VALID_CATEGORIES:
                category = "concept"

            preview_cards.append(
                {
                    "question": question[:2000],
                    "answer": answer[:5000],
                    "category": category,
                }
            )

        if not preview_cards:
            raise ValueError(
                "Gemini returned no cards with both a question and an answer."
            )

        return {"flashcards": preview_cards}

    except HTTPException:
        raise

    except Exception:
        logger.exception("Gemini flashcard preview failed.")
        raise HTTPException(
            status_code=502,
            detail="Flashcard generation failed. Please try again.",
        )


# --------------------------------------------------
# Save reviewed flashcards for the current user
# POST /api/flashcards/save-reviewed
# --------------------------------------------------

@router.post("/save-reviewed")
def save_reviewed_flashcards(
    request: SaveReviewedRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    saved_cards = []

    for item in request.flashcards:
        question = item.question.strip()
        answer = item.answer.strip()

        if not question or not answer:
            raise HTTPException(
                status_code=422,
                detail="Every flashcard must have both a question and an answer.",
            )

        category = validate_category(item.category)

        card = Flashcard(
            user_id=current_user.id,
            question=question,
            answer=answer,
            category=category,
        )
        db.add(card)
        saved_cards.append(card)

    try:
        db.commit()

        for card in saved_cards:
            db.refresh(card)

        return {
            "message": "Flashcards saved successfully.",
            "count": len(saved_cards),
            "flashcards": [card_to_dict(card) for card in saved_cards],
        }

    except Exception:
        db.rollback()
        logger.exception("Failed to save reviewed flashcards.")
        raise HTTPException(
            status_code=500,
            detail="Could not save your flashcards.",
        )


# --------------------------------------------------
# Generate flashcards with Gemini
# POST /api/flashcards/generate
# --------------------------------------------------

@router.post("/generate")
def generate_flashcards(
    request: TranscriptRequest,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    transcript = request.transcript.strip()

    if not transcript:
        raise HTTPException(
            status_code=422,
            detail="Lecture transcript cannot be empty.",
        )

    check_gemini()

    try:
        response = client.models.generate_content(
            model=GEMINI_MODEL,
            contents=f"""
Create 5 useful study flashcards from the lecture transcript below.

Return ONLY a valid JSON array. Do not include Markdown fences or
any explanation outside the JSON.

Every item must contain:
- "question": a clear study question
- "answer": a short, accurate answer based on the transcript
- "category": exactly one of "concept", "formula", or "definition"

Use this format:
[
  {{
    "question": "What is active recall?",
    "answer": "Retrieving information from memory without looking at notes.",
    "category": "definition"
  }}
]

Do not invent information that is not supported by the transcript.

LECTURE TRANSCRIPT:
{transcript}
""",
        )

        response_text = response.text or ""

        if not response_text.strip():
            raise ValueError("Gemini returned an empty response.")

        generated_cards = parse_flashcards(response_text)

        if not generated_cards:
            raise ValueError("Gemini returned an empty flashcard array.")

        saved_cards = []

        for item in generated_cards:
            if not isinstance(item, dict):
                continue

            question = str(item.get("question", "")).strip()
            answer = str(item.get("answer", "")).strip()
            category = str(item.get("category", "concept")).strip().lower()

            if not question or not answer:
                continue

            if category not in VALID_CATEGORIES:
                category = "concept"

            new_card = Flashcard(
                user_id=current_user.id,
                question=question[:2000],
                answer=answer[:5000],
                category=category,
            )

            db.add(new_card)
            saved_cards.append(new_card)

        if not saved_cards:
            raise ValueError(
                "Gemini returned no cards with both a question and an answer."
            )

        db.commit()

        for card in saved_cards:
            db.refresh(card)

        return {
            "message": "Flashcards generated and saved successfully.",
            "count": len(saved_cards),
            "flashcards": [card_to_dict(card) for card in saved_cards],
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception as error:
        db.rollback()
        logger.exception("Gemini flashcard generation failed.")

        error_message = str(error)
        if GEMINI_API_KEY:
            error_message = error_message.replace(GEMINI_API_KEY, "[hidden]")

        raise HTTPException(
            status_code=502,
            detail=(
                "Flashcard generation failed. "
                f"Technical detail: {error_message[:300]}"
            ),
        )


# --------------------------------------------------
# Update one flashcard
# PUT /api/flashcards/{card_id}
# --------------------------------------------------

@router.put("/{card_id}")
def update_flashcard(
    card_id: int,
    request: FlashcardUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    card = (
        db.query(Flashcard)
        .filter(
            Flashcard.id == card_id,
            Flashcard.user_id == current_user.id,
        )
        .first()
    )

    if card is None:
        raise HTTPException(
            status_code=404,
            detail="Flashcard not found.",
        )

    question = request.question.strip()
    answer = request.answer.strip()

    if not question or not answer:
        raise HTTPException(
            status_code=422,
            detail="Question and answer cannot be empty.",
        )

    category = validate_category(request.category)

    try:
        card.question = question
        card.answer = answer
        card.category = category

        db.commit()
        db.refresh(card)

        return {
            "message": "Flashcard updated successfully.",
            "flashcard": card_to_dict(card),
        }

    except HTTPException:
        db.rollback()
        raise

    except Exception:
        db.rollback()
        logger.exception("Failed to update flashcard.")
        raise HTTPException(
            status_code=500,
            detail="Could not update the flashcard.",
        )


# --------------------------------------------------
# Delete one flashcard
# DELETE /api/flashcards/{card_id}
# --------------------------------------------------

@router.delete("/{card_id}")
def delete_flashcard(
    card_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user),
):
    card = (
        db.query(Flashcard)
        .filter(
            Flashcard.id == card_id,
            Flashcard.user_id == current_user.id,
        )
        .first()
    )

    if card is None:
        raise HTTPException(
            status_code=404,
            detail="Flashcard not found.",
        )

    try:
        db.delete(card)
        db.commit()

        return {
            "message": "Flashcard deleted successfully.",
            "id": card_id,
        }

    except Exception:
        db.rollback()
        logger.exception("Failed to delete flashcard.")
        raise HTTPException(
            status_code=500,
            detail="Could not delete the flashcard.",
        )
