"""Pydantic schemas for Summary and ActionItem."""

from datetime import datetime, date
from typing import Optional
from pydantic import BaseModel, ConfigDict


class SummaryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    meeting_id: int
    overview: str
    key_points: list[str]
    decisions: list[str]
    risks: list[str] = []
    next_steps: list[str] = []
    follow_up_questions: list[str] = []
    created_at: datetime


class ActionItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    meeting_id: int
    text: str
    assignee_name: str
    assignee_id: Optional[int] = None
    priority: Optional[str] = "Medium"
    confidence: Optional[int] = 100
    due_date: Optional[date] = None
    is_completed: bool
    created_at: datetime


class ActionItemUpdate(BaseModel):
    """Payload for toggling action item completion state."""
    is_completed: bool


class ActionItemUpdateText(BaseModel):
    text: Optional[str] = None
    assignee_name: Optional[str] = None
    priority: Optional[str] = None
    confidence: Optional[int] = None
    due_date: Optional[date] = None
    is_completed: Optional[bool] = None


class ActionItemCreate(BaseModel):
    text: str
    assignee_name: str
    priority: Optional[str] = "Medium"
    confidence: Optional[int] = 100
    due_date: Optional[date] = None
    is_completed: bool = False
