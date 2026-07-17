"""
Database configuration — SQLAlchemy engine and session management.
Uses SQLite for local development with connection pooling settings
appropriate for SQLite's single-writer model.
"""

from sqlalchemy import create_engine
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
from app.config import settings

# SQLite-specific: check_same_thread=False allows multiple threads
# (required for FastAPI's async request handling)
engine = create_engine(
    settings.database_url,
    connect_args={"check_same_thread": False},
    echo=settings.app_env == "development",  # SQL logging in dev
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    """FastAPI dependency that yields a DB session and ensures cleanup."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def create_tables():
    """Create all tables defined in models. Called on app startup."""
    # Import all models so SQLAlchemy discovers them before create_all
    from app.models import user, meeting, transcript, summary  # noqa: F401
    Base.metadata.create_all(bind=engine)
