import os
from app.services.firebase_auth import firebase_auth
from app.core.config import settings

def test_firebase():
    print("Testing Firebase configuration...")
    
    # Check Firebase project ID
    print(f"Firebase Project ID: {settings.FIREBASE_PROJECT_ID}")
    
    # Check Firebase credentials
    print(f"Firebase Credentials: {settings.FIREBASE_CREDENTIALS}")
    
    # Test Firebase auth service
    try:
        # This will test if Firebase Admin is initialized
        import firebase_admin
        if firebase_admin._apps:
            print("OK Firebase Admin initialized")
        else:
            print("WARNING Firebase Admin not initialized")
    except Exception as e:
        print(f"ERROR Firebase Admin issue: {e}")
    
    # Test token verification (with dummy token)
    try:
        import asyncio
        async def test_token():
            try:
                # This should fail gracefully with dummy token
                result = await firebase_auth.verify_token("dummy_token")
                print(f"Token verification result: {result}")
            except Exception as e:
                print(f"Expected error with dummy token: {type(e).__name__}")
        
        asyncio.run(test_token())
    except Exception as e:
        print(f"ERROR Token verification failed: {e}")
    
    print("Firebase test completed!")

if __name__ == "__main__":
    test_firebase()
