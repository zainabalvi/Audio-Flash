
from datetime import datetime, timezone

from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    ForeignKey,
    Integer,
    String,
    Text,
)

from database import Base


def current_utc_time():
    return datetime.now(timezone.utc)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=current_utc_time)

    # Role-based access control: student or admin
    role = Column(String(20), default="student", nullable=False)


class Flashcard(Base):
    __tablename__ = "flashcards"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )
    question = Column(Text, nullable=False)
    answer = Column(Text, nullable=False)
    category = Column(String, nullable=False, default="concept")
    created_at = Column(
        DateTime,
        default=current_utc_time,
        nullable=False,
    )


class ProcessingJob(Base):
    __tablename__ = "processing_jobs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False,
        index=True,
    )
    job_type = Column(String(50), nullable=False)
    status = Column(String(30), default="pending", nullable=False)
    stage = Column(String(50), default="queued", nullable=False)
    progress = Column(Integer, default=0, nullable=False)
    filename = Column(String(255), nullable=True)
    error_message = Column(Text, nullable=True)
    result_json = Column(Text, nullable=True)
    created_at = Column(
        DateTime,
        default=current_utc_time,
        nullable=False,
    )
    updated_at = Column(
        DateTime,
        default=current_utc_time,
        onupdate=current_utc_time,
        nullable=False,
    )
