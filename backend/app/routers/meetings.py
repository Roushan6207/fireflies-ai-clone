"""
Meetings router — CRUD endpoints for the meetings library.
Business logic will be implemented in Phase 2.
"""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session, joinedload
from sqlalchemy import or_, desc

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
        search_term = f"%{q}%"
        query = query.join(Meeting.participants, isouter=True).filter(
            or_(
                Meeting.title.ilike(search_term),
                MeetingParticipant.name.ilike(search_term),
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
    return get_meeting(meeting.id, db)


@router.put("/{meeting_id}", response_model=MeetingResponse)
def update_meeting(meeting_id: int, payload: MeetingUpdate, db: Session = Depends(get_db)):
    """Update a meeting's metadata."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    update_data = payload.model_dump(exclude_unset=True)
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
