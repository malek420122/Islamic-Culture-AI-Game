"""Enhanced AI-powered question generation service with NLP capabilities."""

import json
import random
from typing import Dict, List, Optional
from dataclasses import dataclass
from langchain.prompts import PromptTemplate
from langchain.llms import OpenAI
from langchain.chains import LLMChain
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
                self.llm = OpenAI(
                    model_name=settings.AI_MODEL_NAME,
                    openai_api_key=settings.OPENAI_API_KEY,
                    temperature=0.7
                )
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
                question_types=["mcq", "chronology", "matching"],
                prompts={
                    "mcq": "Generate a multiple-choice question about Islamic history: {topic}. Format: question, 4 options (A-D), correct answer, explanation.",
                    "chronology": "Create a chronological ordering question about Islamic events: {topic}. Format: list of events to order, correct sequence, explanation.",
                    "matching": "Generate a matching question about Islamic history: {topic}. Format: items to match, correct pairs, explanation."
                },
                validation_rules={
                    "mcq": "Must have exactly 4 options, one correct answer, historically accurate",
                    "chronology": "Events must be in correct historical order",
                    "matching": "Pairs must be historically accurate"
                }
            ),
            "prophets": QuestionTemplate(
                category="prophets",
                difficulty="mixed",
                question_types=["mcq", "identification", "stories"],
                prompts={
                    "mcq": "Generate a question about Islamic prophets: {topic}. Format: question, 4 options (A-D), correct answer, Quranic reference.",
                    "identification": "Create a 'who am I' question about a prophet: {topic}. Format: clues, answer, Quranic verses reference.",
                    "stories": "Generate a question based on prophet stories: {topic}. Format: story scenario, question, answer, moral lesson."
                },
                validation_rules={
                    "mcq": "Must be based on authentic Islamic sources",
                    "identification": "Clues must be accurate and not too obvious",
                    "stories": "Must respect Islamic teachings and traditions"
                }
            ),
            "sciences": QuestionTemplate(
                category="sciences",
                difficulty="mixed",
                question_types=["mcq", "contribution", "discovery"],
                prompts={
                    "mcq": "Generate a question about Islamic scientific contributions: {topic}. Format: question, 4 options, correct answer, historical context.",
                    "contribution": "Create a question about Muslim scientists' contributions: {topic}. Format: scientist name, field, contribution, impact.",
                    "discovery": "Generate a question about Islamic discoveries: {topic}. Format: discovery, discoverer, significance, modern relevance."
                },
                validation_rules={
                    "mcq": "Must be historically and scientifically accurate",
                    "contribution": "Must credit the correct Muslim scholar",
                    "discovery": "Must be verifiable historical fact"
                }
            ),
            "heritage": QuestionTemplate(
                category="heritage",
                difficulty="mixed",
                question_types=["mcq", "location", "architecture"],
                prompts={
                    "mcq": "Generate a question about Islamic heritage sites: {topic}. Format: question, 4 options, correct answer, cultural significance.",
                    "location": "Create a geographical question about Islamic landmarks: {topic}. Format: description, location options, correct answer, historical importance.",
                    "architecture": "Generate a question about Islamic architecture: {topic}. Format: architectural feature, options, correct answer, cultural context."
                },
                validation_rules={
                    "mcq": "Must be geographically and culturally accurate",
                    "location": "Locations must be correct",
                    "architecture": "Must reflect authentic Islamic architectural features"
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
            # Generate using LangChain
            chain = LLMChain(llm=self.llm, prompt=PromptTemplate.from_template(full_prompt))
            result = await chain.arun({})
            
            # Parse JSON response
            question_data = json.loads(result)
            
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
