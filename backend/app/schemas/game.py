"""Pydantic schemas for game session requests and responses."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict


class GameSessionCreate(BaseModel):
    """Schema for creating a new game session."""

    mode: str
    settings: dict


class GameParticipantResponse(BaseModel):
    """Schema for participant data in game session responses."""

    model_config = ConfigDict(from_attributes=True)

    user_id: str
    score: int
    correct_answers: int
    total_answers: int
    streak: int


class GameSessionResponse(BaseModel):
    """Schema for game session data in API responses."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    mode: str
    status: str
    created_by: str
    settings: dict | None = None
    created_at: datetime
    started_at: datetime | None = None
    ended_at: datetime | None = None
    participants: list[GameParticipantResponse] = []
