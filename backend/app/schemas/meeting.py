"""Pydantic schemas for Meeting and related entities."""

from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict
from app.models.meeting import MeetingSource, MeetingStatus


class ParticipantResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    name: str
    email: Optional[str] = None
    is_host: bool


class MeetingBase(BaseModel):
    title: str
    date: datetime
    duration_seconds: int
    source: MeetingSource


class MeetingCreate(MeetingBase):
    host_id: int
    transcript_text: Optional[str] = None
    participants: Optional[list[str]] = None


class MeetingUpdate(BaseModel):
    title: Optional[str] = None
    date: Optional[datetime] = None
    duration_seconds: Optional[int] = None
    source: Optional[MeetingSource] = None
    status: Optional[MeetingStatus] = None
    participants: Optional[list[str]] = None


class MeetingListItem(BaseModel):
    """Lightweight schema for the meetings list view."""
    model_config = ConfigDict(from_attributes=True)

    id: int
    title: str
    date: datetime
    duration_seconds: int
    status: MeetingStatus
    source: MeetingSource
    host_name: Optional[str] = None
    participant_count: int = 0
    participants: list[ParticipantResponse] = []
    has_transcript: bool = False

    @property
    def duration_formatted(self) -> str:
        minutes, seconds = divmod(self.duration_seconds, 60)
        hours, minutes = divmod(minutes, 60)
        if hours:
            return f"{hours}h {minutes}m"
        return f"{minutes}m"


class MeetingResponse(MeetingListItem):
    """Full meeting detail schema including nested relations."""
    audio_url: Optional[str] = None
    created_at: datetime
