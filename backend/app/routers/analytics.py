from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from app.database import get_db
from app.models.meeting import Meeting, MeetingParticipant
from app.models.summary import ActionItem

router = APIRouter(prefix="/analytics", tags=["analytics"])

@router.get("/global")
def get_global_analytics(db: Session = Depends(get_db)):
    """Return aggregated stats for all meetings."""
    total_meetings = db.query(Meeting).count()
    total_duration = db.query(func.sum(Meeting.duration_seconds)).scalar() or 0
    total_participants = db.query(MeetingParticipant).count()
    
    avg_duration = total_duration / total_meetings if total_meetings > 0 else 0

    total_action_items = db.query(ActionItem).count()
    completed_action_items = db.query(ActionItem).filter(ActionItem.is_completed == True).count()
    completion_rate = (completed_action_items / total_action_items * 100) if total_action_items > 0 else 0

    return {
        "total_meetings": total_meetings,
        "total_duration_seconds": total_duration,
        "average_duration_seconds": avg_duration,
        "total_participants": total_participants,
        "action_items": {
            "total": total_action_items,
            "completed": completed_action_items,
            "completion_rate": completion_rate
        }
    }
