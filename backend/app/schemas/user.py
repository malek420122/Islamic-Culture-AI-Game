"""Pydantic schemas for user-related requests and responses."""

from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr


class UserCreate(BaseModel):
    """Schema for user registration."""

    username: str
    email: EmailStr
    password: str
    display_name: str | None = None
    preferred_language: str | None = "fr"


class UserResponse(BaseModel):
    """Schema for user data in API responses."""

    model_config = ConfigDict(from_attributes=True)

    id: str
    username: str
    email: str
    display_name: str | None = None
    preferred_language: str
    xp_points: int
    level: str
    elo_rating: int
    created_at: datetime


class UserLogin(BaseModel):
    """Schema for user login."""

    email: EmailStr
    password: str


class Token(BaseModel):
    """Schema for JWT token response."""

    access_token: str
    token_type: str = "bearer"


class TokenWithUser(BaseModel):
    """Schema for JWT token response with user data."""

    token: str
    user: UserResponse
