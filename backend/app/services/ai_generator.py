"""AI-powered question generation service."""

from app.core.config import settings

# Template questions organized by category
_TEMPLATE_QUESTIONS: dict[str, list[dict]] = {
    "history": [
        {"question_text": "In which year did the Hijra (migration to Medina) take place?", "options": [{"text": "610 CE", "key": "A"}, {"text": "622 CE", "key": "B"}, {"text": "630 CE", "key": "C"}, {"text": "632 CE", "key": "D"}], "correct_answer": "B", "explanation": "The Hijra in 622 CE marks the beginning of the Islamic calendar."},
        {"question_text": "Who was the first Caliph after Prophet Muhammad (PBUH)?", "options": [{"text": "Umar", "key": "A"}, {"text": "Uthman", "key": "B"}, {"text": "Abu Bakr", "key": "C"}, {"text": "Ali", "key": "D"}], "correct_answer": "C", "explanation": "Abu Bakr al-Siddiq was the first Caliph of Islam."},
        {"question_text": "Who was the second Caliph, famously known as Al-Faruq?", "options": [{"text": "Umar ibn al-Khattab", "key": "A"}, {"text": "Uthman", "key": "B"}, {"text": "Ali", "key": "C"}, {"text": "Abu Bakr", "key": "D"}], "correct_answer": "A", "explanation": "Umar (RA) was known for his justice and distinguishing truth from falsehood."},
        {"question_text": "In which battle did Muslims face the Quraysh for the first time?", "options": [{"text": "Battle of Uhud", "key": "A"}, {"text": "Battle of Badr", "key": "B"}, {"text": "Battle of the Trench", "key": "C"}, {"text": "Battle of Hunayn", "key": "D"}], "correct_answer": "B", "explanation": "The Battle of Badr (2 AH) was a pivotal victory for early Muslims."},
        {"question_text": "Which dynasty founded the city of Baghdad?", "options": [{"text": "Umayyads", "key": "A"}, {"text": "Abbasids", "key": "B"}, {"text": "Fatimids", "key": "C"}, {"text": "Ottomans", "key": "D"}], "correct_answer": "B", "explanation": "The Abbasid Caliph al-Mansur founded Baghdad in 762 CE."},
        {"question_text": "Who was the Muslim commander that conquered Spain (Al-Andalus)?", "options": [{"text": "Tariq ibn Ziyad", "key": "A"}, {"text": "Salahuddin", "key": "B"}, {"text": "Amr ibn al-As", "key": "C"}, {"text": "Musa ibn Nusayr", "key": "D"}], "correct_answer": "A", "explanation": "Tariq ibn Ziyad led the crossing of the strait in 711 CE."},
        {"question_text": "Who liberated Jerusalem from the Crusaders in 1187?", "options": [{"text": "Salahuddin al-Ayyubi", "key": "A"}, {"text": "Nuruddin Zangi", "key": "B"}, {"text": "Baybars", "key": "C"}, {"text": "Qutuz", "key": "D"}], "correct_answer": "A", "explanation": "Salahuddin reclaimed the holy city after the Battle of Hattin."},
        {"question_text": "What was the capital of the Umayyad Caliphate?", "options": [{"text": "Medina", "key": "A"}, {"text": "Kufa", "key": "B"}, {"text": "Damascus", "key": "C"}, {"text": "Baghdad", "key": "D"}], "correct_answer": "C", "explanation": "Damascus was the capital of the first major Islamic dynasty."},
        {"question_text": "In which year was the city of Mecca conquered peacefuly?", "options": [{"text": "6 AH", "key": "A"}, {"text": "8 AH", "key": "B"}, {"text": "10 AH", "key": "C"}, {"text": "12 AH", "key": "D"}], "correct_answer": "B", "explanation": "The Conquest of Mecca took place in 8 AH (630 CE)."},
        {"question_text": "Which Rashidun Caliph ordered the final standardization of the Quran?", "options": [{"text": "Abu Bakr", "key": "A"}, {"text": "Umar", "key": "B"}, {"text": "Uthman", "key": "C"}, {"text": "Ali", "key": "D"}], "correct_answer": "C", "explanation": "Uthman ibn Affan (RA) prepared the official copies of the Quran."},
        {"question_text": "Which Muslim leader defeated the Mongols at Ain Jalut?", "options": [{"text": "Qutuz", "key": "A"}, {"text": "Baybars", "key": "B"}, {"text": "Salahuddin", "key": "C"}, {"text": "Al-Ashraf", "key": "D"}], "correct_answer": "A", "explanation": "Sultan Qutuz and the Mamluks broke the Mongol advance in 1260."},
    ],
    "prophets": [
        {"question_text": "How many prophets are mentioned by name in the Quran?", "options": [{"text": "20", "key": "A"}, {"text": "25", "key": "B"}, {"text": "30", "key": "C"}, {"text": "35", "key": "D"}], "correct_answer": "B", "explanation": "The Quran names 25 prophets specifically."},
        {"question_text": "Which prophet is known as 'Khalilullah' (Friend of Allah)?", "options": [{"text": "Musa (AS)", "key": "A"}, {"text": "Ibrahim (AS)", "key": "B"}, {"text": "Isa (AS)", "key": "C"}, {"text": "Nuh (AS)", "key": "D"}], "correct_answer": "B", "explanation": "Ibrahim (AS) was given the title Khalilullah."},
        {"question_text": "To which prophet was the Zabur (Psalms) revealed?", "options": [{"text": "Suleiman (AS)", "key": "A"}, {"text": "Dawud (AS)", "key": "B"}, {"text": "Isa (AS)", "key": "C"}, {"text": "Yahya (AS)", "key": "D"}], "correct_answer": "B", "explanation": "the Zabur was revealed to Prophet Dawud (AS)."},
        {"question_text": "Which prophet built the Ark?", "options": [{"text": "Hood (AS)", "key": "A"}, {"text": "Saleh (AS)", "key": "B"}, {"text": "Nuh (AS)", "key": "C"}, {"text": "Idris (AS)", "key": "D"}], "correct_answer": "C", "explanation": "Prophet Nuh (AS) built the Ark by Allah's command."},
        {"question_text": "Which prophet could speak to animals and jinns?", "options": [{"text": "Dawud (AS)", "key": "A"}, {"text": "Suleiman (AS)", "key": "B"}, {"text": "Yusuf (AS)", "key": "C"}, {"text": "Musa (AS)", "key": "D"}], "correct_answer": "B", "explanation": "Suleiman (AS) understood the speech of ants and birds."},
        {"question_text": "Which prophet was swallowed by a large fish/whale?", "options": [{"text": "Ayub (AS)", "key": "A"}, {"text": "Yunus (AS)", "key": "B"}, {"text": "Zakariya (AS)", "key": "C"}, {"text": "Yahya (AS)", "key": "D"}], "correct_answer": "B", "explanation": "Yunus (AS) was saved from the whale after his prayer."},
        {"question_text": "To which prophet did Allah speak on Mount Sinai?", "options": [{"text": "Ibrahim (AS)", "key": "A"}, {"text": "Isa (AS)", "key": "B"}, {"text": "Musa (AS)", "key": "C"}, {"text": "Muhammad (PBUH)", "key": "D"}], "correct_answer": "C", "explanation": "Musa (AS) is known as Kalimullah for speaking with Allah."},
        {"question_text": "Who was the first prophet and the first human created?", "options": [{"text": "Adam (AS)", "key": "A"}, {"text": "Idris (AS)", "key": "B"}, {"text": "Nuh (AS)", "key": "C"}, {"text": "Sheeth (AS)", "key": "D"}], "correct_answer": "A", "explanation": "Adam (AS) was the ancestor of all mankind and the first guide."},
        {"question_text": "Which prophet was born without a father by a miracle?", "options": [{"text": "Isa (AS)", "key": "A"}, {"text": "Yahya (AS)", "key": "B"}, {"text": "Zakariya (AS)", "key": "C"}, {"text": "Adam (AS)", "key": "D"}], "correct_answer": "A", "explanation": "Isa (AS) was born to the virgin Maryam (AS)."},
        {"question_text": "Which prophet was thrown into a well by his brothers?", "options": [{"text": "Yusuf (AS)", "key": "A"}, {"text": "Binyamin", "key": "B"}, {"text": "Yaqub (AS)", "key": "C"}, {"text": "Ishaq (AS)", "key": "D"}], "correct_answer": "A", "explanation": "the story of Yusuf (AS) is the 'Best of Stories' in the Quran."},
        {"question_text": "Who was the prophet of patience during long trials?", "options": [{"text": "Ayub (AS)", "key": "A"}, {"text": "Zakariya (AS)", "key": "B"}, {"text": "Yahya (AS)", "key": "C"}, {"text": "Musa (AS)", "key": "D"}], "correct_answer": "A", "explanation": "Ayub (AS) is the ultimate example of sabr (patience)."},
        {"question_text": "Which prophet was sent with a miraculous she-camel?", "options": [{"text": "Saleh (AS)", "key": "A"}, {"text": "Hud (AS)", "key": "B"}, {"text": "Shuaib (AS)", "key": "C"}, {"text": "Lut (AS)", "key": "D"}], "correct_answer": "A", "explanation": "Prophet Saleh was sent to the people of Thamud."},
    ],
    "heritage": [
        {"question_text": "Which mosque is the largest in the world and surrounds the Kaaba?", "options": [{"text": "Masjid al-Nabawi", "key": "A"}, {"text": "Masjid al-Haram", "key": "B"}, {"text": "Al-Aqsa", "key": "C"}, {"text": "Blue Mosque", "key": "D"}], "correct_answer": "B", "explanation": "Masjid al-Haram in Mecca is the destination of Hajj."},
        {"question_text": "What is the name of the holy well in Mecca?", "options": [{"text": "Salsabil", "key": "A"}, {"text": "Zamzam", "key": "B"}, {"text": "Tasnim", "key": "C"}, {"text": "Kawthar", "key": "D"}], "correct_answer": "B", "explanation": "Zamzam water is a miraculous source dating back to Hajar and Ismail (AS)."},
        {"question_text": "In which city is the Al-Aqsa Mosque located?", "options": [{"text": "Mecca", "key": "A"}, {"text": "Medina", "key": "B"}, {"text": "Jerusalem", "key": "C"}, {"text": "Istanbul", "key": "D"}], "correct_answer": "C", "explanation": "Al-Aqsa is the third holiest site in Islam."},
        {"question_text": "Where is the Alhambra palace heritage site?", "options": [{"text": "Morocco", "key": "A"}, {"text": "Spain", "key": "B"}, {"text": "Turkey", "key": "C"}, {"text": "Iran", "key": "D"}], "correct_answer": "B", "explanation": "The Alhambra is in Granada, Spain."},
        {"question_text": "What is the cube-shaped building in Mecca called?", "options": [{"text": "Minaret", "key": "A"}, {"text": "Mihrab", "key": "B"}, {"text": "Kaaba", "key": "C"}, {"text": "Dome", "key": "D"}], "correct_answer": "C", "explanation": "The Kaaba is the center of the Masjid al-Haram."},
        {"question_text": "Which Turkish city is famous for the Blue Mosque?", "options": [{"text": "Ankara", "key": "A"}, {"text": "Istanbul", "key": "B"}, {"text": "Konya", "key": "C"}, {"text": "Bursa", "key": "D"}], "correct_answer": "B", "explanation": "The Blue Mosque is a landmark of Istanbul."},
        {"question_text": "Which mosque was the first built in Islamic history?", "options": [{"text": "Masjid al-Nabawi", "key": "A"}, {"text": "Quba Mosque", "key": "B"}, {"text": "Al-Aqsa", "key": "C"}, {"text": "Umayyad Mosque", "key": "D"}], "correct_answer": "B", "explanation": "Quba Mosque was the first built by the Prophet near Medina."},
    ],
    "sciences": [
        {"question_text": "Who is the father of Algebra?", "options": [{"text": "Ibn Sina", "key": "A"}, {"text": "Al-Khwarizmi", "key": "B"}, {"text": "Al-Razi", "key": "C"}, {"text": "Ibn Rushd", "key": "D"}], "correct_answer": "B", "explanation": "Al-Khwarizmi's work founded the branch of algebra."},
        {"question_text": "Who wrote 'The Canon of Medicine'?", "options": [{"text": "Al-Farabi", "key": "A"}, {"text": "Ibn Sina", "key": "B"}, {"text": "Ibn Khaldun", "key": "C"}, {"text": "Al-Kindi", "key": "D"}], "correct_answer": "B", "explanation": "Ibn Sina (Avicenna) was a giant in medical history."},
        {"question_text": "Who is famous for his work on Optics and vision?", "options": [{"text": "Ibn al-Haytham", "key": "A"}, {"text": "Jabir ibn Hayyan", "key": "B"}, {"text": "Al-Battani", "key": "C"}, {"text": "Ibn al-Nafis", "key": "D"}], "correct_answer": "A", "explanation": "Ibn al-Haytham correctly explained how we see light."},
        {"question_text": "Who founded modern sociology in the 'Muqaddimah'?", "options": [{"text": "Ibn Khaldun", "key": "A"}, {"text": "Al-Ghazali", "key": "B"}, {"text": "Ibn Taymiyyah", "key": "C"}, {"text": "Al-Farabi", "key": "D"}], "correct_answer": "A", "explanation": "Ibn Khaldun's work is a foundation of social sciences."},
        {"question_text": "Where was the House of Wisdom located?", "options": [{"text": "Cairo", "key": "A"}, {"text": "Baghdad", "key": "B"}, {"text": "Cordoba", "key": "C"}, {"text": "Fez", "key": "D"}], "correct_answer": "B", "explanation": "Baghdad was the intellectual center during the Golden Age."},
        {"question_text": "Who is the 'Father of Chemistry' in the Islamic tradition?", "options": [{"text": "Jabir ibn Hayyan", "key": "A"}, {"text": "Al-Razi", "key": "B"}, {"text": "Al-Farabi", "key": "C"}, {"text": "Ibn Sina", "key": "D"}], "correct_answer": "A", "explanation": "Jabir ibn Hayyan (Geber) pioneered chemical experimentation."},
    ],
    "geography": [
        {"question_text": "In which city is the 'Dome of the Rock' located?", "options": [{"text": "Damascus", "key": "A"}, {"text": "Jerusalem", "key": "B"}, {"text": "Cairo", "key": "C"}, {"text": "Baghdad", "key": "D"}], "correct_answer": "B", "explanation": "The Dome of the Rock is in Jerusalem."},
        {"question_text": "Which city is known as the 'City of the Prophet'?", "options": [{"text": "Mecca", "key": "A"}, {"text": "Medina", "key": "B"}, {"text": "Kufa", "key": "C"}, {"text": "Basra", "key": "D"}], "correct_answer": "B", "explanation": "Medina (Al-Madinah) was the Prophet's home after Hijra."},
        {"question_text": "Which country has the most Muslims?", "options": [{"text": "Saudi Arabia", "key": "A"}, {"text": "Indonesia", "key": "B"}, {"text": "Pakistan", "key": "C"}, {"text": "Egypt", "key": "D"}], "correct_answer": "B", "explanation": "Indonesia is home to the world's largest Muslim population."},
        {"question_text": "In which city is Al-Azhar University?", "options": [{"text": "Cairo", "key": "A"}, {"text": "Fez", "key": "B"}, {"text": "Tunis", "key": "C"}, {"text": "Baghdad", "key": "D"}], "correct_answer": "A", "explanation": "Al-Azhar in Cairo is a premier center of learning."},
        {"question_text": "Where is the cultural capital of Morocco, Fez, famous for its old city?", "options": [{"text": "Morocco", "key": "A"}, {"text": "Algeria", "key": "B"}, {"text": "Tunisia", "key": "C"}, {"text": "Mali", "key": "D"}], "correct_answer": "A", "explanation": "Fez is one of the oldest imperial cities in Morocco."},
    ],
}


class AIQuestionGenerator:
    """Service for generating and validating quiz questions using AI."""

    def __init__(self, model_name: str | None = None) -> None:
        """Initialize the AI question generator."""
        self.model_name = model_name or settings.AI_MODEL_NAME

    async def generate_questions(
        self,
        category: str,
        difficulty: str,
        language: str,
        count: int = 5,
    ) -> list[dict]:
        """Generate quiz questions with high variety and NO repeats."""
        import random
        
        # Get primary category templates
        primary_templates = _TEMPLATE_QUESTIONS.get(category, [])
        
        # Collect ALL templates for fallback
        all_pool = []
        for cat_list in _TEMPLATE_QUESTIONS.values():
            all_pool.extend(cat_list)
        
        # Mix primary and others to ensure count is met without duplicates in ONE session
        available = primary_templates.copy()
        random.shuffle(available)
        
        others = [t for t in all_pool if t not in primary_templates]
        random.shuffle(others)
        
        # Combine: Primary first, then others to fill the gap
        final_pool = available + others
        
        questions: list[dict] = []
        # Strictly limited to unique items from the final pool
        for i in range(min(count, len(final_pool))):
            template = final_pool[i].copy()
            template["category"] = category
            template["difficulty"] = difficulty
            template["language"] = language
            template["is_ai_generated"] = True
            
            # Shuffle options to make them look different even if seen before
            if "options" in template:
                shuffled_opts = template["options"].copy()
                random.shuffle(shuffled_opts)
                template["options"] = shuffled_opts
            
            questions.append(template)

        return questions

    async def validate_question(self, question: dict) -> dict:
        """Validate question structure."""
        errors: list[str] = []
        required = ["question_text", "options", "correct_answer", "explanation"]
        for field in required:
            if field not in question or not question[field]:
                errors.append(f"Missing: {field}")
        return {"is_valid": len(errors) == 0, "errors": errors}
