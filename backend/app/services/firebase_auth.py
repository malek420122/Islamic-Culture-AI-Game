"""Firebase Authentication service for user management."""

import json
import firebase_admin
from firebase_admin import credentials, auth
from typing import Dict, Optional, List
from fastapi import HTTPException, status
import logging

from app.core.config import settings

logger = logging.getLogger(__name__)

# Initialize Firebase Admin
try:
    if hasattr(settings, 'FIREBASE_CREDENTIALS') and settings.FIREBASE_CREDENTIALS:
        cred = credentials.Certificate(settings.FIREBASE_CREDENTIALS)
        firebase_admin.initialize_app(cred)
    else:
        # For development, initialize without credentials
        firebase_admin.initialize_app(options={
            'projectId': settings.FIREBASE_PROJECT_ID if hasattr(settings, 'FIREBASE_PROJECT_ID') else 'islamic-culture-game'
        })
    logger.info("Firebase Admin initialized successfully")
except Exception as e:
    logger.warning(f"Firebase initialization failed: {e}")
    firebase_admin = None


class FirebaseAuthService:
    """Service for Firebase Authentication operations."""
    
    @staticmethod
    async def verify_token(id_token: str) -> Dict:
        """Verify Firebase ID token and return user info."""
        if not firebase_admin:
            # Fallback for development
            return {"uid": "dev_user", "email": "dev@example.com"}
        
        try:
            decoded_token = auth.verify_id_token(id_token)
            return decoded_token
        except auth.ExpiredIdTokenError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Token has expired"
            )
        except auth.InvalidIdTokenError:
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Invalid token"
            )
        except Exception as e:
            logger.error(f"Token verification failed: {e}")
            raise HTTPException(
                status_code=status.HTTP_401_UNAUTHORIZED,
                detail="Authentication failed"
            )
    
    @staticmethod
    async def create_user(email: str, password: str, display_name: Optional[str] = None) -> Dict:
        """Create a new user in Firebase."""
        if not firebase_admin:
            # Fallback for development
            return {"uid": "dev_user", "email": email}
        
        try:
            user = auth.create_user(
                email=email,
                password=password,
                display_name=display_name
            )
            
            return {
                "uid": user.uid,
                "email": user.email,
                "display_name": user.display_name
            }
        except auth.EmailAlreadyExistsError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already exists"
            )
        except auth.WeakPasswordError:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Password is too weak"
            )
        except Exception as e:
            logger.error(f"User creation failed: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to create user"
            )
    
    @staticmethod
    async def update_user(uid: str, updates: Dict) -> Dict:
        """Update user information in Firebase."""
        if not firebase_admin:
            return {"uid": uid}
        
        try:
            user = auth.update_user(uid, **updates)
            return {
                "uid": user.uid,
                "email": user.email,
                "display_name": user.display_name
            }
        except auth.UserNotFoundError:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        except Exception as e:
            logger.error(f"User update failed: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to update user"
            )
    
    @staticmethod
    async def delete_user(uid: str) -> bool:
        """Delete a user from Firebase."""
        if not firebase_admin:
            return True
        
        try:
            auth.delete_user(uid)
            return True
        except auth.UserNotFoundError:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="User not found"
            )
        except Exception as e:
            logger.error(f"User deletion failed: {e}")
            raise HTTPException(
                status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
                detail="Failed to delete user"
            )
    
    @staticmethod
    async def get_user(uid: str) -> Optional[Dict]:
        """Get user information from Firebase."""
        if not firebase_admin:
            return {"uid": uid, "email": "dev@example.com"}
        
        try:
            user = auth.get_user(uid)
            return {
                "uid": user.uid,
                "email": user.email,
                "display_name": user.display_name,
                "photo_url": user.photo_url,
                "email_verified": user.email_verified,
                "disabled": user.disabled
            }
        except auth.UserNotFoundError:
            return None
        except Exception as e:
            logger.error(f"Get user failed: {e}")
            return None
    
    @staticmethod
    async def get_users_by_email(email: str) -> List[Dict]:
        """Get users by email."""
        if not firebase_admin:
            return [{"uid": "dev_user", "email": email}]
        
        try:
            users = auth.get_users_by_email(email)
            return [
                {
                    "uid": user.uid,
                    "email": user.email,
                    "display_name": user.display_name
                }
                for user in users.users
            ]
        except Exception as e:
            logger.error(f"Get users by email failed: {e}")
            return []
    
    @staticmethod
    async def set_custom_claims(uid: str, claims: Dict) -> bool:
        """Set custom claims for a user."""
        if not firebase_admin:
            return True
        
        try:
            auth.set_custom_user_claims(uid, claims)
            return True
        except Exception as e:
            logger.error(f"Set custom claims failed: {e}")
            return False
    
    @staticmethod
    async def revoke_tokens(uid: str) -> bool:
        """Revoke all refresh tokens for a user."""
        if not firebase_admin:
            return True
        
        try:
            auth.revoke_refresh_tokens(uid)
            return True
        except Exception as e:
            logger.error(f"Revoke tokens failed: {e}")
            return False


# Global instance
firebase_auth = FirebaseAuthService()
