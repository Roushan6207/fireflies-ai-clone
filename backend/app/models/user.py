"""
User model — represents a participant/host in the system.
In Phase 1, authentication is mocked with a default user.
"""

from datetime import datetime
from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.orm import relationship
from app.database import Base


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    email = Column(String(255), unique=True, index=True, nullable=False)
    avatar_url = Column(String(500), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)

    # Relationships
    hosted_meetings = relationship(
        "Meeting", back_populates="host", foreign_keys="Meeting.host_id"
    )
    participations = relationship("MeetingParticipant", back_populates="user")
    action_items = relationship("ActionItem", back_populates="assignee")

    def __repr__(self) -> str:
        return f"<User id={self.id} email={self.email!r}>"
