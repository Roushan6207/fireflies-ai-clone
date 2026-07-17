"""
TranscriptEntry model — individual spoken utterances within a meeting.
Each row is one speaker's uninterrupted segment with start/end timestamps.
"""

from sqlalchemy import Column, Integer, String, Float, ForeignKey, Text
from sqlalchemy.orm import relationship
from app.database import Base


class TranscriptEntry(Base):
    __tablename__ = "transcript_entries"

    id = Column(Integer, primary_key=True, index=True)
    meeting_id = Column(Integer, ForeignKey("meetings.id"), nullable=False, index=True)
    speaker_name = Column(String(255), nullable=False)
    speaker_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    text = Column(Text, nullable=False)
    start_time = Column(Float, nullable=False)   # seconds from recording start
    end_time = Column(Float, nullable=False)
    sequence = Column(Integer, nullable=False)    # ordering index

    # Relationships
    meeting = relationship("Meeting", back_populates="transcript_entries")

    def __repr__(self) -> str:
        return (
            f"<TranscriptEntry id={self.id} "
            f"speaker={self.speaker_name!r} start={self.start_time}>"
        )
