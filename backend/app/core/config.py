"""Application configuration using pydantic-settings."""

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    PROJECT_NAME: str = "Islamic Culture AI Game"
    API_V1_PREFIX: str = "/api/v1"

    DATABASE_URL: str = (
        "sqlite+aiosqlite:///./islamic_culture_game.db"
    )
    REDIS_URL: str = "redis://localhost:6379"

    SECRET_KEY: str = "changeme-secret-key"  # Override via SECRET_KEY env var in production
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 30

    SUPPORTED_LANGUAGES: list[str] = ["ar", "fr", "en"]
    CORS_ORIGINS: list[str] = ["*"]

    AI_MODEL_NAME: str = "gpt-4"
    OPENAI_API_KEY: str = ""  # Set via environment variable

    # Firebase configuration
    FIREBASE_PROJECT_ID: str = "islamic-culture-game"
    FIREBASE_CREDENTIALS: str = ""  # Path to service account JSON file

    model_config = {"env_file": ".env"}


settings = Settings()
