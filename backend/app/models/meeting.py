"""
Meeting models — Meeting, MeetingParticipant, and MeetingTopic junction table.
"""

from datetime import datetime
import enum
from sqlalchemy import (
    Column, Integer, String, DateTime, Boolean,
    ForeignKey, Enum, Text, Table
)
from sqlalchemy.orm import relationship
from app.database import Base


class MeetingStatus(str, enum.Enum):
    PROCESSING = "processing"
    READY = "ready"
    FAILED = "failed"


class MeetingSource(str, enum.Enum):
    ZOOM = "zoom"
    GOOGLE_MEET = "google_meet"
    TEAMS = "teams"
    UPLOAD = "upload"
    OTHER = "other"


# Many-to-many junction table between meetings and topics
MeetingTopic = Table(
    "meeting_topics",
    Base.metadata,
    Column("meeting_id", Integer, ForeignKey("meetings.id"), primary_key=True),
    Column("topic_id", Integer, ForeignKey("topics.id"), primary_key=True),
)


class Meeting(Base):
    __tablename__ = "meetings"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False, index=True)
    date = Column(DateTime, nullable=False, index=True)
    duration_seconds = Column(Integer, nullable=False, default=0)
    host_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(
        Enum(MeetingStatus),
        default=MeetingStatus.READY,
        nullable=False,
    )
    audio_url = Column(Text, nullable=True)
    source = Column(
        Enum(MeetingSource),
        default=MeetingSource.OTHER,
        nullable=False,
    )
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    host = relationship("User", back_populates="hosted_meetings", foreign_keys=[host_id])
    participants = relationship(
        "MeetingParticipant", back_populates="meeting", cascade="all, delete-orphan"
    )
    transcript_entries = relationship(
        "TranscriptEntry", back_populates="meeting",
        cascade="all, delete-orphan", order_by="TranscriptEntry.sequence"
    )
    summary = relationship(
        "Summary", back_populates="meeting",
        uselist=False, cascade="all, delete-orphan"
    )
    action_items = relationship(
        "ActionItem", back_populates="meeting", cascade="all, delete-orphan"
    )
    topics = relationship("Topic", secondary=MeetingTopic, back_populates="meetings")

    @property
    def has_transcript(self) -> bool:
        """Check if meeting has a transcript."""
        return len(self.transcript_entries) > 0

    @property
    def duration_formatted(self) -> str:
        """Return human-readable duration e.g. '45m 32s'."""
        minutes, seconds = divmod(self.duration_seconds, 60)
        hours, minutes = divmod(minutes, 60)
        if hours:
            return f"{hours}h {minutes}m"
        return f"{minutes}m {seconds}s"

    def __repr__(self) -> str:
        return f"<Meeting id={self.id} title={self.title!r}>"


class MeetingParticipant(Base):
    __tablename__ = "meeting_participants"

    id = Column(Integer, primary_key=True, index=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id"), nullable=False, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), nullable=True)
    is_host = Column(Boolean, default=False, nullable=False)

    # Relationships
    meeting = relationship("Meeting", back_populates="participants")
    user = relationship("User", back_populates="participations")

    def __repr__(self) -> str:
        return f"<MeetingParticipant name={self.name!r} meeting_id={self.meeting_id}>"
