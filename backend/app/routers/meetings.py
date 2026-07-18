"""
Meetings router — CRUD endpoints for the meetings library.
Business logic will be implemented in Phase 2.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, desc, cast, String

from app.database import get_db
from app.models.meeting import Meeting, MeetingParticipant, MeetingStatus
from app.schemas.meeting import MeetingResponse, MeetingListItem, ParticipantResponse, MeetingCreate, MeetingUpdate

router = APIRouter(prefix="/meetings", tags=["meetings"])


@router.get("", response_model=list[MeetingListItem])
def list_meetings(
    q: Optional[str] = Query(None, description="Search by title or participant"),
    sort: str = Query("recency", enum=["recency", "date", "duration", "title"]),
    source: Optional[str] = Query(None),
    limit: int = Query(20, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    """
    Return a paginated, filterable list of meetings.
    Supports search by title/participant and sort by multiple fields.
    """
    query = db.query(Meeting).options(
        joinedload(Meeting.participants),
        joinedload(Meeting.host),
    )

    if q:
        import re
        from datetime import datetime
        
        search_term = f"%{q}%"
        date_search_term = search_term
        
        # Try to parse "17 jul" or "jul 17"
        match = re.search(r"(\d{1,2})\s*(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)", q.lower())
        if not match:
            match = re.search(r"(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\s*(\d{1,2})", q.lower())
            
        if match:
            try:
                date_str = match.group(0)
                if match.group(1).isdigit():
                    d = datetime.strptime(date_str, "%d %b")
                else:
                    d = datetime.strptime(date_str, "%b %d")
                date_search_term = f"%{d.month:02d}-{d.day:02d}%"
            except Exception:
                pass

        query = query.join(Meeting.participants, isouter=True).filter(
            or_(
                Meeting.title.ilike(search_term),
                MeetingParticipant.name.ilike(search_term),
                cast(Meeting.date, String).ilike(date_search_term),
                cast(Meeting.date, String).ilike(search_term),
            )
        ).distinct()

    if source:
        query = query.filter(Meeting.source == source)

    if sort == "recency" or sort == "date":
        query = query.order_by(desc(Meeting.date))
    elif sort == "duration":
        query = query.order_by(desc(Meeting.duration_seconds))
    elif sort == "title":
        query = query.order_by(Meeting.title)

    meetings = query.offset(offset).limit(limit).all()

    result = []
    for m in meetings:
        item = MeetingListItem(
            id=m.id,
            title=m.title,
            date=m.date,
            duration_seconds=m.duration_seconds,
            status=m.status.value,
            source=m.source.value,
            host_name=m.host.name if m.host else None,
            participant_count=len(m.participants),
            participants=[
                ParticipantResponse(
                    id=p.id,
                    name=p.name,
                    email=p.email,
                    is_host=p.is_host,
                )
                for p in m.participants
            ],
            has_transcript=m.has_transcript,
        )
        result.append(item)
    return result


@router.get("/{meeting_id}", response_model=MeetingResponse)
def get_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Return full meeting detail including participants."""
    meeting = (
        db.query(Meeting)
        .options(
            joinedload(Meeting.participants),
            joinedload(Meeting.host),
        )
        .filter(Meeting.id == meeting_id)
        .first()
    )
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    return MeetingResponse(
        id=meeting.id,
        title=meeting.title,
        date=meeting.date,
        duration_seconds=meeting.duration_seconds,
        status=meeting.status.value,
        source=meeting.source.value,
        host_name=meeting.host.name if meeting.host else None,
        participant_count=len(meeting.participants),
        participants=[
            ParticipantResponse(
                id=p.id,
                name=p.name,
                email=p.email,
                is_host=p.is_host,
            )
            for p in meeting.participants
        ],
        has_transcript=meeting.has_transcript,
        audio_url=meeting.audio_url,
        created_at=meeting.created_at,
    )


@router.post("", response_model=MeetingResponse)
def create_meeting(payload: MeetingCreate, db: Session = Depends(get_db)):
    """Create a new meeting."""
    meeting = Meeting(
        title=payload.title,
        date=payload.date,
        duration_seconds=payload.duration_seconds,
        source=payload.source,
        host_id=payload.host_id,
        status=MeetingStatus.READY
    )
    db.add(meeting)
    db.commit()
    db.refresh(meeting)

    if payload.participants:
        for p_name in payload.participants:
            db.add(MeetingParticipant(meeting_id=meeting.id, name=p_name.strip(), is_host=False))
        db.commit()
        
    if payload.transcript_text:
        from app.models.transcript import TranscriptEntry
        db.add(TranscriptEntry(
            meeting_id=meeting.id,
            speaker_name="Speaker",
            start_time=0.0,
            end_time=payload.duration_seconds,
            text=payload.transcript_text,
            sequence=1
        ))
        db.commit()
        
    return get_meeting(meeting.id, db)


@router.put("/{meeting_id}", response_model=MeetingResponse)
def update_meeting(meeting_id: int, payload: MeetingUpdate, db: Session = Depends(get_db)):
    """Update a meeting's metadata."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    update_data = payload.model_dump(exclude_unset=True)
    if "participants" in update_data:
        participants = update_data.pop("participants")
        db.query(MeetingParticipant).filter(MeetingParticipant.meeting_id == meeting.id).delete()
        if participants:
            for p_name in participants:
                db.add(MeetingParticipant(meeting_id=meeting.id, name=p_name.strip(), is_host=False))

    for key, value in update_data.items():
        setattr(meeting, key, value)
    
    db.commit()
    return get_meeting(meeting.id, db)


@router.delete("/{meeting_id}")
def delete_meeting(meeting_id: int, db: Session = Depends(get_db)):
    """Delete a meeting and all its cascaded data."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    db.delete(meeting)
    db.commit()
    return {"status": "success"}


from pydantic import BaseModel
class ChatRequest(BaseModel):
    query: str

class ChatResponse(BaseModel):
    answer: str

@router.post("/{meeting_id}/chat", response_model=ChatResponse)
def ask_ai(meeting_id: int, payload: ChatRequest, db: Session = Depends(get_db)):
    """Ask AI a question about the meeting."""
    from app.ai.groq_service import groq_service
    from app.models.transcript import TranscriptEntry

    entries = db.query(TranscriptEntry).filter(TranscriptEntry.meeting_id == meeting_id).order_by(TranscriptEntry.sequence).all()
    if not entries:
        raise HTTPException(status_code=400, detail="No transcript available for chat")

    transcript_text = "\n".join([f"{e.speaker_name}: {e.text}" for e in entries])
    
    answer = groq_service.chat(transcript_text, payload.query)
    return ChatResponse(answer=answer)


@router.get("/{meeting_id}/export")
def export_meeting(meeting_id: int, format: str = Query("txt", enum=["txt", "md"]), db: Session = Depends(get_db)):
    """Export meeting data in requested format."""
    from fastapi.responses import PlainTextResponse
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    from app.models.summary import Summary, ActionItem
    from app.models.transcript import TranscriptEntry

    summary = db.query(Summary).filter(Summary.meeting_id == meeting_id).first()
    action_items = db.query(ActionItem).filter(ActionItem.meeting_id == meeting_id).all()
    entries = db.query(TranscriptEntry).filter(TranscriptEntry.meeting_id == meeting_id).order_by(TranscriptEntry.sequence).all()

    content = []
    if format == "md":
        content.append(f"# {meeting.title}")
        content.append(f"**Date:** {meeting.date}")
        content.append(f"**Duration:** {meeting.duration_formatted}\n")
        
        if summary:
            content.append("## Executive Summary")
            content.append(summary.overview + "\n")
            content.append("### Key Points")
            for kp in summary.key_points:
                content.append(f"- {kp}")
            content.append("\n### Decisions")
            for d in summary.decisions:
                content.append(f"- {d}")
            content.append("\n")
            
        if action_items:
            content.append("## Action Items")
            for item in action_items:
                status = "[x]" if item.is_completed else "[ ]"
                content.append(f"- {status} {item.text} (@{item.assignee_name})")
            content.append("\n")
            
        if entries:
            content.append("## Transcript")
            for e in entries:
                content.append(f"**{e.speaker_name}** [{e.start_time}]: {e.text}")
                
    else: # txt
        content.append(f"TITLE: {meeting.title}")
        content.append(f"DATE: {meeting.date}")
        content.append(f"DURATION: {meeting.duration_formatted}\n")
        
        if summary:
            content.append("--- SUMMARY ---")
            content.append(summary.overview + "\n")
            content.append("KEY POINTS:")
            for kp in summary.key_points:
                content.append(f"* {kp}")
            content.append("\nDECISIONS:")
            for d in summary.decisions:
                content.append(f"* {d}")
            content.append("\n")
            
        if action_items:
            content.append("--- ACTION ITEMS ---")
            for item in action_items:
                status = "DONE" if item.is_completed else "TODO"
                content.append(f"[{status}] {item.text} (Assignee: {item.assignee_name})")
            content.append("\n")
            
        if entries:
            content.append("--- TRANSCRIPT ---")
            for e in entries:
                content.append(f"{e.speaker_name} [{e.start_time}]: {e.text}")

    filename = f"meeting_{meeting_id}.{format}"
    return PlainTextResponse(
        "\n".join(content),
        headers={"Content-Disposition": f'attachment; filename="{filename}"'}
    )
