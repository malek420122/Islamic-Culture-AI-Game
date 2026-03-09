"""Enhanced AI-powered question generation service with NLP capabilities."""

import json
import random
from typing import Dict, List, Optional
from dataclasses import dataclass
import httpx
import asyncio

from app.core.config import settings


@dataclass
class QuestionTemplate:
    """Template for generating questions."""
    category: str
    difficulty: str
    question_types: List[str]
    prompts: Dict[str, str]
    validation_rules: Dict[str, str]


class EnhancedAIGenerator:
    """Enhanced AI question generator with NLP capabilities."""
    
    def __init__(self):
        self.templates = self._load_templates()
        self.llm = None
        self._init_llm()
        
    def _init_llm(self):
        """Initialize the language model based on configuration."""
        try:
            if hasattr(settings, 'OPENAI_API_KEY') and settings.OPENAI_API_KEY:
                # Use HTTP client for OpenAI API directly
                self.llm = {
                    'api_key': settings.OPENAI_API_KEY,
                    'model': settings.AI_MODEL_NAME,
                    'base_url': 'https://api.openai.com/v1/chat/completions'
                }
            else:
                # Fallback to template-based generation
                self.llm = None
        except Exception as e:
            print(f"Failed to initialize LLM: {e}")
            self.llm = None
    
    def _load_templates(self) -> Dict[str, QuestionTemplate]:
        """Load question templates for different categories and difficulties."""
        return {
            "history": QuestionTemplate(
                category="history",
                difficulty="mixed",
                question_types=["mcq", "chronology", "matching", "timeline", "events"],
                prompts={
                    "mcq": """Génère une question à choix multiples sur l'histoire islamique : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question claire et précise",
  "options": [
    {{"key": "A", "text": "Option A"}},
    {{"key": "B", "text": "Option B"}},
    {{"key": "C", "text": "Option C"}},
    {{"key": "D", "text": "Option D"}}
  ],
  "correct_answer": "A",
  "explanation": "Explication détaillée avec contexte historique",
  "source_reference": "Source historique ou référence"
}}

La question doit être :
- Historiquement accurate selon les sources islamiques authentiques
- Appropriée pour le niveau {difficulty}
- Éducative et culturellement respectueuse
- Basée sur des faits vérifiables""",
                    
                    "chronology": """Crée une question de chronologie sur les événements islamiques : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur l'ordre chronologique",
  "events": [
    {{"id": 1, "text": "Événement 1", "date": "approximative"}},
    {{"id": 2, "text": "Événement 2", "date": "approximative"}},
    {{"id": 3, "text": "Événement 3", "date": "approximative"}},
    {{"id": 4, "text": "Événement 4", "date": "approximative"}}
  ],
  "correct_order": [1, 3, 2, 4],
  "explanation": "Explication de l'ordre chronologique avec dates",
  "source_reference": "Source historique"
}}""",
                    
                    "timeline": """Génère une question timeline sur la période islamique : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur une période ou un siècle spécifique",
  "period": "Nom de la période",
  "time_range": "début - fin",
  "key_events": ["Événement 1", "Événement 2", "Événement 3"],
  "question": "Question spécifique sur la période",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Contexte détaillé de la période"
}}""",
                    
                    "events": """Crée une question sur un événement historique majeur : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur un événement spécifique",
  "event_name": "Nom de l'événement",
  "date": "Date de l'événement",
  "location": "Lieu de l'événement",
  "key_figures": ["Personnage 1", "Personnage 2"],
  "significance": "Importance historique",
  "question": "Question sur cet événement",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Détails sur l'événement et son impact"
}}"""
                },
                validation_rules={
                    "mcq": "Doit avoir 4 options, une seule correcte, source historique vérifiable",
                    "chronology": "Les événements doivent être dans un ordre chronologique correct",
                    "timeline": "Les dates et périodes doivent être historiquement accurate",
                    "events": "Les événements et personnages doivent être authentiques"
                }
            ),
            "prophets": QuestionTemplate(
                category="prophets",
                difficulty="mixed",
                question_types=["mcq", "identification", "stories", "miracles", "teachings"],
                prompts={
                    "mcq": """Génère une question sur les prophètes de l'islam : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur un prophète ou prophète spécifique",
  "options": [
    {{"key": "A", "text": "Option A"}},
    {{"key": "B", "text": "Option B"}},
    {{"key": "C", "text": "Option C"}},
    {{"key": "D", "text": "Option D"}}
  ],
  "correct_answer": "A",
  "explanation": "Explication avec référence coranique ou hadith",
  "quranic_reference": "Référence coranique (ex: 2:255)",
  "source_reference": "Source islamique authentique"
}}""",
                    
                    "identification": """Crée une question "Qui suis-je ?" sur un prophète : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Qui suis-je ?",
  "clues": [
    "Indice 1 sur le prophète",
    "Indice 2 sur sa mission",
    "Indice 3 sur un événement majeur",
    "Indice 4 sur une caractéristique unique"
  ],
  "answer": "Nom du prophète",
  "explanation": "Explication détaillée du prophète",
  "quranic_reference": "Référence coranique",
  "source_reference": "Source islamique"
}}""",
                    
                    "stories": """Génère une question basée sur une histoire de prophète : {topic}.
                    
Format JSON requis:
{{
  "story_scenario": "Court récit d'un événement de la vie du prophète",
  "question": "Question basée sur cette histoire",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "moral_lesson": "Leçon morale ou spirituelle de l'histoire",
  "explanation": "Explication complète du contexte",
  "quranic_reference": "Référence coranique si applicable"
}}""",
                    
                    "miracles": """Question sur les miracles des prophètes : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur un miracle spécifique",
  "prophet": "Nom du prophète",
  "miracle": "Description du miracle",
  "context": "Contexte du miracle",
  "significance": "Importance du miracle",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Explication du miracle et son importance"
}}""",
                    
                    "teachings": """Question sur les enseignements des prophètes : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur un enseignement prophétique",
  "teaching": "L'enseignement ou message",
  "prophet": "Prophète concerné",
  "context": "Contexte de l'enseignement",
  "relevance": "Pertinence aujourd'hui",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Explication de l'enseignement et son application"
}}"""
                },
                validation_rules={
                    "mcq": "Basé sur les sources islamiques authentiques",
                    "identification": "Indices authentiques et non trop évidents",
                    "stories": "Respect des traditions et enseignements islamiques",
                    "miracles": "Miracles décrits dans le Coran ou hadiths authentiques",
                    "teachings": "Enseignements vérifiables et contextuellement appropriés"
                }
            ),
            "sciences": QuestionTemplate(
                category="sciences",
                difficulty="mixed",
                question_types=["mcq", "contribution", "discovery", "innovation", "scholar"],
                prompts={
                    "mcq": """Génère une question sur les contributions scientifiques islamiques : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur une contribution scientifique",
  "options": [
    {{"key": "A", "text": "Option A"}},
    {{"key": "B", "text": "Option B"}},
    {{"key": "C", "text": "Option C"}},
    {{"key": "D", "text": "Option D"}}
  ],
  "correct_answer": "A",
  "explanation": "Explication avec contexte historique",
  "scientific_field": "Domaine scientifique",
  "time_period": "Période historique",
  "impact": "Impact sur la science moderne",
  "source_reference": "Source historique ou académique"
}}""",
                    
                    "contribution": """Question sur les contributions de savants musulmans : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur la contribution d'un savant",
  "scholar_name": "Nom du savant musulman",
  "field": "Domaine d'expertise",
  "contribution": "Description de la contribution",
  "time_period": "Période d'activité",
  "legacy": "Héritage scientifique",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Détails sur la contribution et son importance"
}}""",
                    
                    "discovery": """Question sur les découvertes scientifiques islamiques : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur une découverte spécifique",
  "discovery": "Description de la découverte",
  "discoverer": "Découvreur ou inventeur",
  "field": "Domaine scientifique",
  "date": "Période de la découverte",
  "significance": "Importance historique et moderne",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Contexte et impact de la découverte"
}}""",
                    
                    "innovation": """Question sur les innovations scientifiques islamiques : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur une innovation spécifique",
  "innovation": "Description de l'innovation",
  "innovator": "Innovateur ou institution",
  "field": "Domaine d'application",
  "time_period": "Période de l'innovation",
  "influence": "Influence sur les développements ultérieurs",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Détails sur l'innovation et son impact"
}}""",
                    
                    "scholar": """Question sur les savants et institutions scientifiques : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur un savant ou une institution",
  "entity": "Nom du savant ou de l'institution",
  "type": "savant/institution/école",
  "specialization": "Spécialisation principale",
  "achievements": ["Réussite 1", "Réussite 2"],
  "time_period": "Période d'activité",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Biographie ou histoire de l'institution"
}}"""
                },
                validation_rules={
                    "mcq": "Historiquement et scientifiquement accurate",
                    "contribution": "Crédit correct au savant musulman",
                    "discovery": "Fait historique vérifiable",
                    "innovation": "Innovation documentée dans les sources",
                    "scholar": "Information biographique authentique"
                }
            ),
            "heritage": QuestionTemplate(
                category="heritage",
                difficulty="mixed",
                question_types=["mcq", "location", "architecture", "cultural", "monument"],
                prompts={
                    "mcq": """Génère une question sur le patrimoine culturel islamique : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur un site ou élément du patrimoine",
  "options": [
    {{"key": "A", "text": "Option A"}},
    {{"key": "B", "text": "Option B"}},
    {{"key": "C", "text": "Option C"}},
    {{"key": "D", "text": "Option D"}}
  ],
  "correct_answer": "A",
  "explanation": "Explication avec importance culturelle",
  "heritage_type": "type de patrimoine",
  "location": "Localisation géographique",
  "historical_period": "Période historique",
  "cultural_significance": "Importance culturelle",
  "source_reference": "Source historique ou culturelle"
}}""",
                    
                    "location": """Question géographique sur les sites islamiques : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur la localisation d'un site",
  "site_description": "Description du site",
  "historical_context": "Contexte historique",
  "geographical_region": "Région géographique",
  "options": ["Pays A", "Pays B", "Pays C", "Pays D"],
  "correct_answer": "Pays A",
  "explanation": "Localisation exacte et importance",
  "coordinates": "Coordonnées approximatives si pertinent"
}}""",
                    
                    "architecture": """Question sur l'architecture islamique : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur un élément architectural",
  "architectural_feature": "Description de l'élément",
  "building_type": "Type de bâtiment",
  "historical_period": "Période de construction",
  "architectural_style": "Style architectural",
  "cultural_context": "Contexte culturel et religieux",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Explication de l'élément et sa signification"
}}""",
                    
                    "cultural": """Question sur les aspects culturels islamiques : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur un aspect culturel",
  "cultural_element": "Élément culturel",
  "region": "Région ou communauté",
  "historical_context": "Contexte historique",
  "modern_relevance": "Pertinence moderne",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Explication culturelle et historique"
}}""",
                    
                    "monument": """Question sur les monuments historiques islamiques : {topic}.
                    
Format JSON requis:
{{
  "question_text": "Question sur un monument spécifique",
  "monument_name": "Nom du monument",
  "location": "Localisation",
  "construction_date": "Période de construction",
  "builder": "Constructeur ou commanditaire",
  "purpose": "Fonction originale",
  "current_status": "État actuel",
  "options": ["Option A", "Option B", "Option C", "Option D"],
  "correct_answer": "A",
  "explanation": "Histoire détaillée du monument"
}}"""
                },
                validation_rules={
                    "mcq": "Géographiquement et culturellement accurate",
                    "location": "Localisations correctes et vérifiables",
                    "architecture": "Caractéristiques architecturales authentiques",
                    "cultural": "Pratiques culturelles respectueuses et accurate",
                    "monument": "Informations historiques vérifiables"
                }
            )
        }
    
    async def generate_question(
        self,
        category: str,
        difficulty: str = "medium",
        question_type: Optional[str] = None,
        topic: Optional[str] = None,
        language: str = "fr"
    ) -> Dict:
        """Generate a question using AI or templates."""
        
        if self.llm and random.random() < 0.7:  # 70% chance to use AI if available
            return await self._generate_with_ai(category, difficulty, question_type, topic, language)
        else:
            return self._generate_with_template(category, difficulty, question_type, language)
    
    async def _generate_with_ai(
        self,
        category: str,
        difficulty: str,
        question_type: Optional[str],
        topic: Optional[str],
        language: str
    ) -> Dict:
        """Generate question using AI model."""
        
        template = self.templates.get(category)
        if not template:
            raise ValueError(f"Unknown category: {category}")
        
        # Select question type
        if not question_type:
            question_type = random.choice(template.question_types)
        
        # Create prompt
        base_prompt = template.prompts.get(question_type, template.prompts["mcq"])
        
        # Add difficulty and language context
        difficulty_context = {
            "easy": "suitable for beginners, simple vocabulary",
            "medium": "moderate difficulty, some specialized knowledge",
            "hard": "advanced knowledge required, detailed understanding",
            "expert": "scholarly level, deep expertise needed"
        }
        
        language_context = {
            "fr": "Generate in French",
            "en": "Generate in English", 
            "ar": "Generate in Arabic"
        }
        
        full_prompt = f"""
        {base_prompt.format(topic=topic or f"{category} - {difficulty}")}
        
        Difficulty level: {difficulty_context.get(difficulty, difficulty_context["medium"])}
        Language: {language_context.get(language, language_context["fr"])}
        
        Ensure the question is:
        1. {template.validation_rules.get(question_type, "accurate and educational")}
        2. Culturally sensitive and respectful
        3. Age-appropriate for educational purposes
        4. Factually correct according to Islamic sources
        
        Format the response as JSON with keys: question_text, options (list), correct_answer, explanation, source_reference
        """
        
        try:
            # Generate using HTTP client
            headers = {
                'Authorization': f'Bearer {self.llm["api_key"]}',
                'Content-Type': 'application/json'
            }
            
            data = {
                'model': self.llm["model"],
                'messages': [
                    {'role': 'system', 'content': 'You are an expert in Islamic culture and education. Generate educational questions in JSON format.'},
                    {'role': 'user', 'content': full_prompt}
                ],
                'temperature': 0.7
            }
            
            async with httpx.AsyncClient() as client:
                response = await client.post(self.llm["base_url"], headers=headers, json=data)
                if response.status_code == 200:
                    result = response.json()
                    content = result['choices'][0]['message']['content']
                    
                    # Parse JSON response
                    question_data = json.loads(content)
                    
                    # Add metadata
                    question_data.update({
                        "category": category,
                        "difficulty": difficulty,
                        "question_type": question_type,
                        "is_ai_generated": True,
                        "is_validated": False,
                        "language": language
                    })
                    
                    return question_data
                else:
                    raise Exception(f"API error: {response.status_code}")
            
        except Exception as e:
            print(f"AI generation failed: {e}")
            # Fallback to template generation
            return self._generate_with_template(category, difficulty, question_type, language)
    
    def _generate_with_template(
        self,
        category: str,
        difficulty: str,
        question_type: Optional[str],
        language: str
    ) -> Dict:
        """Generate question using predefined templates."""
        
        # Load template questions (fallback mechanism)
        from app.services.ai_generator import _TEMPLATE_QUESTIONS
        
        if category not in _TEMPLATE_QUESTIONS:
            raise ValueError(f"No templates available for category: {category}")
        
        templates = _TEMPLATE_QUESTIONS[category]
        if not templates:
            raise ValueError(f"No template questions available for category: {category}")
        
        # Select random template
        template = random.choice(templates)
        
        # Create question data
        question_data = {
            "question_text": template["question_text"],
            "options": template["options"],
            "correct_answer": template["correct_answer"],
            "explanation": template["explanation"],
            "category": category,
            "difficulty": difficulty,
            "question_type": question_type or "mcq",
            "is_ai_generated": False,
            "is_validated": True,
            "language": language,
            "source_reference": "Template database"
        }
        
        return question_data
    
    async def validate_question(self, question_data: Dict) -> bool:
        """Validate generated question for accuracy and appropriateness."""
        
        # Basic validation
        required_fields = ["question_text", "options", "correct_answer", "explanation"]
        if not all(field in question_data for field in required_fields):
            return False
        
        # Check if we have exactly 4 options for MCQ
        if question_data.get("question_type") == "mcq" and len(question_data["options"]) != 4:
            return False
        
        # Check if correct answer exists in options
        if question_data.get("question_type") == "mcq":
            correct_key = question_data["correct_answer"]
            valid_options = [opt["key"] for opt in question_data["options"]]
            if correct_key not in valid_options:
                return False
        
        # Additional validation can be added here
        # For now, we'll mark as validated
        question_data["is_validated"] = True
        
        return True
    
    async def generate_question_batch(
        self,
        count: int,
        category: str,
        difficulty: str = "medium",
        language: str = "fr"
    ) -> List[Dict]:
        """Generate multiple questions."""
        
        questions = []
        
        for _ in range(count):
            try:
                question = await self.generate_question(category, difficulty, language=language)
                if await self.validate_question(question):
                    questions.append(question)
            except Exception as e:
                print(f"Failed to generate question: {e}")
                continue
        
        return questions
    
    def get_available_categories(self) -> List[str]:
        """Get list of available question categories."""
        return list(self.templates.keys())
    
    def get_difficulty_levels(self) -> List[str]:
        """Get available difficulty levels."""
        return ["easy", "medium", "hard", "expert"]


# Global instance
ai_generator = EnhancedAIGenerator()
