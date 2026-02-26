"""AI-powered question generation API endpoints."""

from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel

from app.services.enhanced_ai_generator import ai_generator
from app.services.firebase_auth import firebase_auth

router = APIRouter()


class GenerateQuestionRequest(BaseModel):
    """Request model for generating a question."""
    category: str
    difficulty: str = "medium"
    question_type: Optional[str] = None
    topic: Optional[str] = None
    language: str = "fr"
    count: int = 1


class ValidateQuestionRequest(BaseModel):
    """Request model for validating a question."""
    question_data: Dict


@router.post("/generate")
async def generate_questions(
    request: GenerateQuestionRequest,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Generate AI-powered questions."""
    
    try:
        # Validate request
        if request.category not in ai_generator.get_available_categories():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid category: {request.category}"
            )
        
        if request.difficulty not in ai_generator.get_difficulty_levels():
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid difficulty: {request.difficulty}"
            )
        
        if request.count < 1 or request.count > 50:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Count must be between 1 and 50"
            )
        
        # Generate questions
        if request.count == 1:
            question = await ai_generator.generate_question(
                category=request.category,
                difficulty=request.difficulty,
                question_type=request.question_type,
                topic=request.topic,
                language=request.language
            )
            
            return {
                "success": True,
                "questions": [question]
            }
        else:
            questions = await ai_generator.generate_question_batch(
                count=request.count,
                category=request.category,
                difficulty=request.difficulty,
                language=request.language
            )
            
            return {
                "success": True,
                "questions": questions,
                "generated_count": len(questions),
                "requested_count": request.count
            }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate questions: {str(e)}"
        )


@router.post("/validate")
async def validate_question(
    request: ValidateQuestionRequest,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Validate a generated question."""
    
    try:
        is_valid = await ai_generator.validate_question(request.question_data)
        
        return {
            "success": True,
            "is_valid": is_valid,
            "validation_details": {
                "has_required_fields": all(field in request.question_data for field in [
                    "question_text", "options", "correct_answer", "explanation"
                ]),
                "has_correct_options": len(request.question_data.get("options", [])) == 4,
                "has_valid_answer": request.question_data.get("correct_answer") in [
                    opt.get("key") for opt in request.question_data.get("options", [])
                ]
            }
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to validate question: {str(e)}"
        )


@router.get("/categories")
async def get_categories() -> Dict:
    """Get available question categories."""
    
    try:
        categories = ai_generator.get_available_categories()
        
        return {
            "success": True,
            "categories": categories
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get categories: {str(e)}"
        )


@router.get("/difficulties")
async def get_difficulties() -> Dict:
    """Get available difficulty levels."""
    
    try:
        difficulties = ai_generator.get_difficulty_levels()
        
        return {
            "success": True,
            "difficulties": difficulties
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get difficulties: {str(e)}"
        )


@router.get("/question-types")
async def get_question_types() -> Dict:
    """Get available question types."""
    
    try:
        question_types = {
            "mcq": "Multiple Choice Questions",
            "true_false": "True/False Questions",
            "completion": "Fill in the Blank",
            "matching": "Matching Questions",
            "chronology": "Chronological Ordering",
            "identification": "Who Am I Questions",
            "stories": "Story-based Questions",
            "contribution": "Scientific Contributions",
            "discovery": "Historical Discoveries",
            "location": "Geographical Questions",
            "architecture": "Architectural Features"
        }
        
        return {
            "success": True,
            "question_types": question_types
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get question types: {str(e)}"
        )


@router.get("/templates/{category}")
async def get_category_templates(
    category: str,
    user_id: str = Depends(firebase_auth.verify_token)
) -> Dict:
    """Get template information for a category."""
    
    try:
        if category not in ai_generator.get_available_categories():
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Category not found: {category}"
            )
        
        template = ai_generator.templates.get(category)
        
        if not template:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Template not found for category: {category}"
            )
        
        return {
            "success": True,
            "template": {
                "category": template.category,
                "difficulty": template.difficulty,
                "question_types": template.question_types,
                "validation_rules": template.validation_rules
            }
        }
    
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to get templates: {str(e)}"
        )
