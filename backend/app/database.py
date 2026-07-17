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

    # Automatic startup repair for legacy/invalid enum data and migrations
    from sqlalchemy import text
    with engine.begin() as conn:
        conn.execute(text("UPDATE meetings SET source = 'OTHER' WHERE source NOT IN ('ZOOM', 'GOOGLE_MEET', 'TEAMS', 'UPLOAD', 'OTHER') OR source IS NULL;"))
        conn.execute(text("UPDATE meetings SET status = 'READY' WHERE status NOT IN ('PROCESSING', 'READY', 'FAILED') OR status IS NULL;"))
        
        # Action Items migration
        action_items_info = conn.execute(text("PRAGMA table_info(action_items);")).fetchall()
        columns = [row[1] for row in action_items_info]
        
        if "priority" not in columns:
            conn.execute(text("ALTER TABLE action_items ADD COLUMN priority VARCHAR(50) DEFAULT 'Medium';"))
        
        if "confidence" not in columns:
            conn.execute(text("ALTER TABLE action_items ADD COLUMN confidence INTEGER DEFAULT 100;"))

        # Summaries migration
        summaries_info = conn.execute(text("PRAGMA table_info(summaries);")).fetchall()
        summary_columns = [row[1] for row in summaries_info]

        if "risks" not in summary_columns:
            conn.execute(text("ALTER TABLE summaries ADD COLUMN risks TEXT NOT NULL DEFAULT '[]';"))
        
        if "next_steps" not in summary_columns:
            conn.execute(text("ALTER TABLE summaries ADD COLUMN next_steps TEXT NOT NULL DEFAULT '[]';"))
            
        if "follow_up_questions" not in summary_columns:
            conn.execute(text("ALTER TABLE summaries ADD COLUMN follow_up_questions TEXT NOT NULL DEFAULT '[]';"))
