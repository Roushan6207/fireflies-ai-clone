"""
Summary, ActionItem, and Topic models.

Summary   — AI-generated meeting overview, key points, decisions.
ActionItem — Tasks derived from the meeting with assignees/due dates.
Topic      — Categorical labels that can tag multiple meetings.
"""

import json
from datetime import datetime, date
from sqlalchemy import (
    Column, Integer, String, Text, DateTime, Date,
    Boolean, ForeignKey
)
from sqlalchemy.orm import relationship
from app.database import Base


class Summary(Base):
    __tablename__ = "summaries"

    id = Column(Integer, primary_key=True, index=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id"), unique=True, nullable=False)
    overview = Column(Text, nullable=False)
    # Stored as JSON array string, exposed as list via property
    _key_points = Column("key_points", Text, nullable=False, default="[]")
    _decisions = Column("decisions", Text, nullable=False, default="[]")
    _risks = Column("risks", Text, nullable=False, default="[]")
    _next_steps = Column("next_steps", Text, nullable=False, default="[]")
    _follow_up_questions = Column("follow_up_questions", Text, nullable=False, default="[]")
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    meeting = relationship("Meeting", back_populates="summary")

    @property
    def key_points(self) -> list[str]:
        return json.loads(self._key_points)

    @key_points.setter
    def key_points(self, value: list[str]) -> None:
        self._key_points = json.dumps(value)

    @property
    def decisions(self) -> list[str]:
        return json.loads(self._decisions)

    @decisions.setter
    def decisions(self, value: list[str]) -> None:
        self._decisions = json.dumps(value)

    @property
    def risks(self) -> list[str]:
        return json.loads(self._risks)

    @risks.setter
    def risks(self, value: list[str]) -> None:
        self._risks = json.dumps(value)

    @property
    def next_steps(self) -> list[str]:
        return json.loads(self._next_steps)

    @next_steps.setter
    def next_steps(self, value: list[str]) -> None:
        self._next_steps = json.dumps(value)

    @property
    def follow_up_questions(self) -> list[str]:
        return json.loads(self._follow_up_questions)

    @follow_up_questions.setter
    def follow_up_questions(self, value: list[str]) -> None:
        self._follow_up_questions = json.dumps(value)

    def __repr__(self) -> str:
        return f"<Summary meeting_id={self.meeting_id}>"


class ActionItem(Base):
    __tablename__ = "action_items"

    id = Column(Integer, primary_key=True, index=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id"), nullable=False, index=True)
    text = Column(Text, nullable=False)
    assignee_name = Column(String(255), nullable=False)
    assignee_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    priority = Column(String(50), nullable=True, default="Medium")
    confidence = Column(Integer, nullable=True, default=100)
    due_date = Column(Date, nullable=True)
    is_completed = Column(Boolean, default=False, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    meeting = relationship("Meeting", back_populates="action_items")
    assignee = relationship("User", back_populates="action_items")

    def __repr__(self) -> str:
        return f"<ActionItem id={self.id} assignee={self.assignee_name!r}>"


class Topic(Base):
    __tablename__ = "topics"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), unique=True, nullable=False)
    color = Column(String(7), nullable=False, default="#7C3AED")  # hex color

    # Many-to-many back-reference
    meetings = relationship(
        "Meeting",
        secondary="meeting_topics",
        back_populates="topics",
    )

    def __repr__(self) -> str:
        return f"<Topic name={self.name!r}>"
