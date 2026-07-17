"""
Summaries router — serves AI summaries and action items for meetings.
"""

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.meeting import Meeting
from app.models.summary import Summary, ActionItem
from app.schemas.summary import SummaryResponse, ActionItemResponse, ActionItemUpdate, ActionItemCreate, ActionItemUpdateText

router = APIRouter(prefix="/meetings", tags=["summaries"])


@router.get("/{meeting_id}/summary", response_model=SummaryResponse)
def get_summary(meeting_id: int, db: Session = Depends(get_db)):
    """Return the AI-generated summary for a meeting."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    summary = db.query(Summary).filter(Summary.meeting_id == meeting_id).first()
    if not summary:
        raise HTTPException(status_code=404, detail="Summary not found for this meeting")

    return SummaryResponse(
        id=summary.id,
        meeting_id=summary.meeting_id,
        overview=summary.overview,
        key_points=summary.key_points,
        decisions=summary.decisions,
        risks=summary.risks,
        next_steps=summary.next_steps,
        follow_up_questions=summary.follow_up_questions,
        created_at=summary.created_at,
    )


@router.post("/{meeting_id}/generate-summary", response_model=SummaryResponse)
def generate_summary(meeting_id: int, db: Session = Depends(get_db)):
    """Generate or regenerate AI summary using Groq."""
    from app.ai.groq_service import groq_service
    from app.models.meeting import Meeting
    from app.models.transcript import TranscriptEntry

    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    # Fetch transcript
    entries = db.query(TranscriptEntry).filter(TranscriptEntry.meeting_id == meeting_id).order_by(TranscriptEntry.sequence).all()
    if not entries:
        raise HTTPException(status_code=400, detail="No transcript available to summarize")

    transcript_text = "\n".join([f"{e.speaker_name}: {e.text}" for e in entries])

    # Call AI
    ai_result = groq_service.generate_meeting_intelligence(transcript_text)
    
    # Check existing
    summary = db.query(Summary).filter(Summary.meeting_id == meeting_id).first()
    if not summary:
        summary = Summary(meeting_id=meeting_id)
        db.add(summary)

    summary.overview = ai_result.get("overview", "")
    summary.key_points = ai_result.get("key_points", [])
    summary.decisions = ai_result.get("decisions", [])
    summary.risks = ai_result.get("risks", [])
    summary.next_steps = ai_result.get("next_steps", [])
    summary.follow_up_questions = ai_result.get("follow_up_questions", [])

    db.commit()
    db.refresh(summary)
    
    # Also handle meeting tags? Yes! Let's update the meeting tags if returned.
    tags = ai_result.get("tags", [])
    if tags:
        from app.models.summary import Topic
        from app.models.meeting import MeetingTopic
        # clear existing
        meeting.topics.clear()
        db.commit()
        for tag_name in tags[:5]: # limit to 5
            topic = db.query(Topic).filter(Topic.name == tag_name).first()
            if not topic:
                topic = Topic(name=tag_name)
                db.add(topic)
                db.commit()
            meeting.topics.append(topic)
        db.commit()

    return SummaryResponse(
        id=summary.id,
        meeting_id=summary.meeting_id,
        overview=summary.overview,
        key_points=summary.key_points,
        decisions=summary.decisions,
        risks=summary.risks,
        next_steps=summary.next_steps,
        follow_up_questions=summary.follow_up_questions,
        created_at=summary.created_at,
    )



@router.get("/{meeting_id}/action-items", response_model=list[ActionItemResponse])
def get_action_items(meeting_id: int, db: Session = Depends(get_db)):
    """Return all action items for a meeting."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    items = (
        db.query(ActionItem)
        .filter(ActionItem.meeting_id == meeting_id)
        .order_by(ActionItem.created_at)
        .all()
    )
    return items


@router.post("/{meeting_id}/generate-action-items", response_model=list[ActionItemResponse])
def generate_action_items(meeting_id: int, db: Session = Depends(get_db)):
    """Extract and generate action items from transcript using Groq."""
    from app.ai.groq_service import groq_service
    from app.models.meeting import Meeting
    from app.models.transcript import TranscriptEntry

    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    entries = db.query(TranscriptEntry).filter(TranscriptEntry.meeting_id == meeting_id).order_by(TranscriptEntry.sequence).all()
    if not entries:
        raise HTTPException(status_code=400, detail="No transcript available")

    transcript_text = "\n".join([f"{e.speaker_name}: {e.text}" for e in entries])
    
    ai_items = groq_service.extract_action_items(transcript_text)
    
    # Optional: Delete old action items, or just append? 
    # Usually regenerate implies replacing AI ones. For safety, let's delete existing ones if regenerating.
    db.query(ActionItem).filter(ActionItem.meeting_id == meeting_id).delete()
    
    created_items = []
    for ai_item in ai_items:
        new_item = ActionItem(
            meeting_id=meeting_id,
            text=ai_item.get("text", "Unknown Task"),
            assignee_name=ai_item.get("assignee_name", "Unassigned"),
            priority=ai_item.get("priority", "Medium"),
            confidence=ai_item.get("confidence", 100)
        )
        db.add(new_item)
        created_items.append(new_item)
        
    db.commit()
    
    return created_items


@router.patch("/{meeting_id}/action-items/{item_id}", response_model=ActionItemResponse)
def update_action_item(
    meeting_id: int,
    item_id: int,
    payload: ActionItemUpdate,
    db: Session = Depends(get_db),
):
    """Toggle the completion state of an action item."""
    item = (
        db.query(ActionItem)
        .filter(ActionItem.id == item_id, ActionItem.meeting_id == meeting_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")

    item.is_completed = payload.is_completed
    db.commit()
    db.refresh(item)
    return item


@router.post("/{meeting_id}/action-items", response_model=ActionItemResponse)
def create_action_item(
    meeting_id: int,
    payload: ActionItemCreate,
    db: Session = Depends(get_db),
):
    """Create a new action item for a meeting."""
    meeting = db.query(Meeting).filter(Meeting.id == meeting_id).first()
    if not meeting:
        raise HTTPException(status_code=404, detail="Meeting not found")

    item = ActionItem(
        meeting_id=meeting_id,
        text=payload.text,
        assignee_name=payload.assignee_name,
        due_date=payload.due_date,
        is_completed=payload.is_completed,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put("/{meeting_id}/action-items/{item_id}", response_model=ActionItemResponse)
def edit_action_item(
    meeting_id: int,
    item_id: int,
    payload: ActionItemUpdateText,
    db: Session = Depends(get_db),
):
    """Update text, assignee, or date of an action item."""
    item = (
        db.query(ActionItem)
        .filter(ActionItem.id == item_id, ActionItem.meeting_id == meeting_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")

    update_data = payload.model_dump(exclude_unset=True)
    for key, value in update_data.items():
        setattr(item, key, value)
    
    db.commit()
    db.refresh(item)
    return item


@router.delete("/{meeting_id}/action-items/{item_id}")
def delete_action_item(
    meeting_id: int,
    item_id: int,
    db: Session = Depends(get_db),
):
    """Delete an action item."""
    item = (
        db.query(ActionItem)
        .filter(ActionItem.id == item_id, ActionItem.meeting_id == meeting_id)
        .first()
    )
    if not item:
        raise HTTPException(status_code=404, detail="Action item not found")

    db.delete(item)
    db.commit()
    return {"status": "success"}
