"""
FastAPI application entry point.

Registers all routers, configures CORS, and sets up startup/shutdown events.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import create_tables
from app.routers import meetings, transcripts, summaries, search, analytics

app = FastAPI(
    title="Fireflies.ai Clone API",
    description="Meeting Notes & Transcription Platform — Backend API",
    version=settings.app_version,
    docs_url="/docs",
    redoc_url="/redoc",
)

# ---------------------------------------------------------------------------
# CORS Middleware — allow requests from the Next.js frontend
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Startup / Shutdown events
# ---------------------------------------------------------------------------

@app.on_event("startup")
def on_startup():
    """Create DB tables on first boot (idempotent)."""
    create_tables()


# ---------------------------------------------------------------------------
# Routers
# ---------------------------------------------------------------------------

app.include_router(meetings.router, prefix="/api")
app.include_router(transcripts.router, prefix="/api")
app.include_router(summaries.router, prefix="/api")
app.include_router(search.router, prefix="/api")
app.include_router(analytics.router, prefix="/api")


# ---------------------------------------------------------------------------
# Root / Health endpoints
# ---------------------------------------------------------------------------

@app.get("/", tags=["root"])
def root():
    return {
        "name": "Fireflies.ai Clone API",
        "version": settings.app_version,
        "docs": "/docs",
    }


@app.get("/api/health", tags=["health"])
def health_check():
    """Simple health check for deployment monitoring."""
    return {"status": "ok", "version": settings.app_version}
