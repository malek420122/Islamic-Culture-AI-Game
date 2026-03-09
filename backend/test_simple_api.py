import requests

def test_api():
    """Test the API endpoints"""
    
    base_url = "http://localhost:8000"
    
    try:
        # Test health endpoint
        response = requests.get(f"{base_url}/health")
        print(f"Health endpoint: {response.status_code} - {response.text}")
        
        # Test API docs
        response = requests.get(f"{base_url}/docs")
        print(f"API docs: {response.status_code}")
        
        # Test categories endpoint
        response = requests.get(f"{base_url}/api/v1/ai/questions/categories")
        print(f"Categories: {response.status_code} - {response.text}")
        
        # Test difficulties endpoint
        response = requests.get(f"{base_url}/api/v1/ai/questions/difficulties")
        print(f"Difficulties: {response.status_code} - {response.text}")
        
        # Test question generation (without auth - should fail gracefully)
        response = requests.post(
            f"{base_url}/api/v1/ai/questions/generate",
            json={"category": "history", "difficulty": "medium", "count": 1}
        )
        print(f"Question generation: {response.status_code} - {response.text}")
        
    except Exception as e:
        print(f"Error testing API: {e}")

if __name__ == "__main__":
    test_api()
