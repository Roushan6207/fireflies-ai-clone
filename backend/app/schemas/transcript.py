"""Pydantic schemas for TranscriptEntry."""

from pydantic import BaseModel, ConfigDict


class TranscriptEntryResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    meeting_id: int
    speaker_name: str
    speaker_id: int | None = None
    text: str
    start_time: float
    end_time: float
    sequence: int
