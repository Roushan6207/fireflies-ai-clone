"""
Transcripts router — serves transcript entries for a meeting.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.meeting import Meeting
from app.models.transcript import TranscriptEntry
from app.schemas.transcript import TranscriptEntryResponse

router = APIRouter(prefix="/meetings", tags=["transcripts"])


@router.get("/{meeting_id}/transcript", response_model=list[TranscriptEntryResponse])
def get_transcript(meeting_id: int, db: Session = Depends(get_db)):
    """Return all transcript entries for a meeting, ordered by sequence."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    entries = (
        db.query(TranscriptEntry)
        .filter(TranscriptEntry.meeting_id == meeting_id)
        .order_by(TranscriptEntry.sequence)
        .all()
    )
    return entries
