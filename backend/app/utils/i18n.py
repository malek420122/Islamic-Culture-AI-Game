"""Simple internationalization utility for the Islamic Culture AI Game."""

TRANSLATIONS: dict[str, dict[str, str]] = {
    "welcome": {
        "ar": "مرحبًا بك في لعبة الثقافة الإسلامية",
        "fr": "Bienvenue dans le jeu de culture islamique",
        "en": "Welcome to the Islamic Culture Game",
    },
    "correct_answer": {
        "ar": "إجابة صحيحة! أحسنت",
        "fr": "Bonne réponse ! Bien joué",
        "en": "Correct answer! Well done",
    },
    "wrong_answer": {
        "ar": "إجابة خاطئة. حاول مرة أخرى",
        "fr": "Mauvaise réponse. Essayez encore",
        "en": "Wrong answer. Try again",
    },
    "game_over": {
        "ar": "انتهت اللعبة",
        "fr": "Fin de la partie",
        "en": "Game over",
    },
    "waiting_opponent": {
        "ar": "في انتظار الخصم",
        "fr": "En attente de l'adversaire",
        "en": "Waiting for opponent",
    },
    "your_turn": {
        "ar": "دورك",
        "fr": "C'est votre tour",
        "en": "It's your turn",
    },
    "level_up": {
        "ar": "ارتقيت إلى مستوى جديد!",
        "fr": "Vous avez atteint un nouveau niveau !",
        "en": "You leveled up!",
    },
    "daily_challenge": {
        "ar": "التحدي اليومي",
        "fr": "Défi quotidien",
        "en": "Daily challenge",
    },
}


def get_translation(key: str, language: str) -> str:
    """Get a translated message for the given key and language.

    Falls back to English if the language is not available,
    then falls back to the key itself if the key is not found.

    Args:
        key: Translation key (e.g., 'welcome', 'correct_answer').
        language: Language code ('ar', 'fr', or 'en').

    Returns:
        Translated string.
    """
    messages = TRANSLATIONS.get(key)
    if messages is None:
        return key
    return messages.get(language, messages.get("en", key))
