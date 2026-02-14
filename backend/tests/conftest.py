"""Shared pytest fixtures for the Islamic Culture AI Game test suite."""

import uuid
from datetime import datetime, timezone

import pytest


@pytest.fixture
def sample_user() -> dict:
    """Provide a sample user dictionary for testing."""
    return {
        "id": uuid.uuid4(),
        "username": "test_player",
        "email": "player@example.com",
        "hashed_password": "$2b$12$examplehashedpassword",
        "display_name": "Test Player",
        "preferred_language": "fr",
        "xp_points": 0,
        "level": "student",
        "elo_rating": 1000,
        "is_active": True,
        "created_at": datetime.now(timezone.utc),
    }


@pytest.fixture
def sample_question() -> dict:
    """Provide a sample question dictionary for testing."""
    return {
        "id": uuid.uuid4(),
        "category": "history",
        "difficulty": "medium",
        "question_type": "mcq",
        "question_text_ar": "في أي سنة كانت الهجرة؟",
        "question_text_fr": "En quelle année a eu lieu l'Hégire ?",
        "question_text_en": "In which year did the Hijra take place?",
        "options": [
            {"text_ar": "610", "text_fr": "610", "text_en": "610", "key": "A"},
            {"text_ar": "622", "text_fr": "622", "text_en": "622", "key": "B"},
            {"text_ar": "630", "text_fr": "630", "text_en": "630", "key": "C"},
            {"text_ar": "632", "text_fr": "632", "text_en": "632", "key": "D"},
        ],
        "correct_answer": "B",
        "explanation_ar": "وقعت الهجرة في عام 622 م",
        "explanation_fr": "L'Hégire a eu lieu en 622 après J.-C.",
        "explanation_en": "The Hijra took place in 622 CE.",
        "source_reference": "Ibn Hisham, Sirat Rasul Allah",
        "is_ai_generated": False,
        "is_validated": True,
        "created_at": datetime.now(timezone.utc),
    }
