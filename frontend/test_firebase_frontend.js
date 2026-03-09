// Test Firebase configuration in frontend
console.log('Testing Firebase frontend configuration...');

// Check if Firebase config is available
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "your-api-key",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "islamic-culture-game.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "islamic-culture-game",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "islamic-culture-game.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "your-sender-id",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "your-app-id"
};

console.log('Firebase Config:', firebaseConfig);

// Check environment variables
console.log('Environment Variables:');
console.log('REACT_APP_FIREBASE_API_KEY:', process.env.REACT_APP_FIREBASE_API_KEY ? 'SET' : 'NOT SET');
console.log('REACT_APP_FIREBASE_AUTH_DOMAIN:', process.env.REACT_APP_FIREBASE_AUTH_DOMAIN ? 'SET' : 'NOT SET');
console.log('REACT_APP_FIREBASE_PROJECT_ID:', process.env.REACT_APP_FIREBASE_PROJECT_ID ? 'SET' : 'NOT SET');
console.log('REACT_APP_API_URL:', process.env.REACT_APP_API_URL ? 'SET' : 'NOT SET');

// Test API URL
const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000/api/v1';
console.log('API Base URL:', API_BASE_URL);

console.log('Firebase frontend test completed!');
