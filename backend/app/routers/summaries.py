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
