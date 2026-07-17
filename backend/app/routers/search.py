"""
Search router — global full-text search across meetings and transcripts.
"""

from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import or_

from app.database import get_db
from app.models.meeting import Meeting, MeetingParticipant
from app.models.transcript import TranscriptEntry
from app.schemas.meeting import MeetingListItem, ParticipantResponse

router = APIRouter(prefix="/search", tags=["search"])


@router.get("")
def global_search(
    q: str = Query(..., min_length=1, description="Search query"),
    db: Session = Depends(get_db),
):
    """
    Search across meeting titles, participant names, and transcript content.
    Returns matching meetings with relevance context.
    """
    if not q.strip():
        return {"meetings": [], "transcript_hits": [], "semantic_hits": []}

    search_term = f"%{q}%"

    # Search meetings by title (keyword)
    meetings = (
        db.query(Meeting)
        .filter(Meeting.title.ilike(search_term))
        .limit(10)
        .all()
    )

    # Search transcript entries (keyword)
    transcript_hits = (
        db.query(TranscriptEntry)
        .filter(TranscriptEntry.text.ilike(search_term))
        .limit(20)
        .all()
    )

    meeting_results = []
    for m in meetings:
        meeting_results.append({
            "id": m.id,
            "title": m.title,
            "date": m.date.isoformat(),
            "match_type": "title",
        })

    transcript_results = []
    for t in transcript_hits:
        transcript_results.append({
            "meeting_id": t.meeting_id,
            "speaker_name": t.speaker_name,
            "text_snippet": t.text[:200],
            "start_time": t.start_time,
            "match_type": "transcript",
        })

    # Semantic Search
    semantic_results = []
    try:
        from app.ai.search_service import search_service
        semantic_hits = search_service.semantic_search(q, limit=10)
        semantic_results = semantic_hits
    except ImportError:
        pass # If chroma fails to load, gracefully degrade to keyword search

    return {
        "query": q,
        "meetings": meeting_results,
        "transcript_hits": transcript_results,
        "semantic_hits": semantic_results,
        "total": len(meeting_results) + len(transcript_results) + len(semantic_results),
    }
