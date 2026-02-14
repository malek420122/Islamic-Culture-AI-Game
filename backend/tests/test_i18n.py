"""Tests for the i18n translation utility."""

from app.core.config import settings
from app.utils.i18n import TRANSLATIONS, get_translation


class TestTranslations:
    """Tests for the TRANSLATIONS dictionary."""

    def test_all_supported_languages_present(self) -> None:
        """Every translation key should have entries for all supported languages."""
        for key, messages in TRANSLATIONS.items():
            for lang in settings.SUPPORTED_LANGUAGES:
                assert lang in messages, (
                    f"Missing '{lang}' translation for key '{key}'"
                )


class TestGetTranslation:
    """Tests for the get_translation function."""

    def test_returns_correct_language(self) -> None:
        """get_translation returns the message in the requested language."""
        assert get_translation("welcome", "fr") == TRANSLATIONS["welcome"]["fr"]
        assert get_translation("welcome", "ar") == TRANSLATIONS["welcome"]["ar"]
        assert get_translation("welcome", "en") == TRANSLATIONS["welcome"]["en"]

    def test_fallback_to_english(self) -> None:
        """get_translation falls back to English for unsupported languages."""
        result = get_translation("welcome", "de")
        assert result == TRANSLATIONS["welcome"]["en"]

    def test_missing_key_returns_key(self) -> None:
        """get_translation returns the key itself if the key is not found."""
        result = get_translation("nonexistent_key", "en")
        assert result == "nonexistent_key"
