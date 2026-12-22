
import os

from dotenv import load_dotenv
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker

# Load environment variables from backend/.env if not already loaded.
load_dotenv()

# Use DATABASE_URL when configured; otherwise use local SQLite.
DATABASE_URL = os.getenv(
    "DATABASE_URL",
    "sqlite:///./audio_flash.db",
)

# PostgreSQL hosting providers may supply a URL beginning with
# postgres:// or postgresql://. Normalize it for SQLAlchemy.
if DATABASE_URL.startswith("postgres://"):
    DATABASE_URL = DATABASE_URL.replace(
        "postgres://", "postgresql://", 1
    )

# Configure SQLite differently from PostgreSQL.
if DATABASE_URL.startswith("sqlite"):
    engine = create_engine(
        DATABASE_URL,
        connect_args={"check_same_thread": False},
    )
else:
    engine = create_engine(DATABASE_URL, pool_pre_ping=True)


SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine,
)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
