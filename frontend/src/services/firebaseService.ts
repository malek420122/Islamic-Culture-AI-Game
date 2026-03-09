import { initializeApp } from 'firebase/app';
import { 
  getAuth, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  User,
  updateProfile,
  sendPasswordResetEmail,
  GoogleAuthProvider,
  signInWithCredential,
  UserCredential
} from 'firebase/auth';
import { getFirestore, doc, setDoc, getDoc, updateDoc } from 'firebase/firestore';

// Firebase configuration - replace with your config
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "your-api-key",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "islamic-culture-game.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "islamic-culture-game",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "islamic-culture-game.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "your-sender-id",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "your-app-id"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  photoURL?: string;
  emailVerified: boolean;
  createdAt: string;
  lastLoginAt: string;
  preferredLanguage: 'ar' | 'fr' | 'en';
  xpPoints: number;
  level: string;
  eloRating: number;
  achievements: string[];
  stats: {
    gamesPlayed: number;
    gamesWon: number;
    totalScore: number;
    averageScore: number;
    bestStreak: number;
  };
}

class FirebaseService {
  private currentUser: User | null = null;
  private authStateListeners: Array<(user: User | null) => void> = [];

  constructor() {
    this.setupAuthListener();
  }

  private setupAuthListener() {
    onAuthStateChanged(auth, (user) => {
      this.currentUser = user;
      this.notifyAuthStateChange(user);
      
      if (user) {
        this.updateUserLastLogin(user.uid);
      }
    });
  }

  private notifyAuthStateChange(user: User | null) {
    this.authStateListeners.forEach(listener => listener(user));
  }

  // Authentication methods
  async signIn(email: string, password: string): Promise<UserCredential> {
    try {
      const result = await signInWithEmailAndPassword(auth, email, password);
      
      // Update user profile in Firestore
      if (result.user) {
        await this.createUserProfile(result.user);
      }
      
      return result;
    } catch (error: any) {
      console.error('Sign in error:', error);
      throw this.handleAuthError(error);
    }
  }

  async signUp(email: string, password: string, displayName?: string): Promise<UserCredential> {
    try {
      const result = await createUserWithEmailAndPassword(auth, email, password);
      
      // Update display name if provided
      if (result.user && displayName) {
        await updateProfile(result.user, { displayName });
      }
      
      // Create user profile in Firestore
      if (result.user) {
        await this.createUserProfile(result.user, displayName);
      }
      
      return result;
    } catch (error: any) {
      console.error('Sign up error:', error);
      throw this.handleAuthError(error);
    }
  }

  async signOut(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error: any) {
      console.error('Sign out error:', error);
      throw error;
    }
  }

  async resetPassword(email: string): Promise<void> {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error: any) {
      console.error('Reset password error:', error);
      throw this.handleAuthError(error);
    }
  }

  // Google Sign-In (optional)
  async signInWithGoogle(idToken: string): Promise<UserCredential> {
    try {
      const credential = GoogleAuthProvider.credential(idToken);
      return await signInWithCredential(auth, credential);
    } catch (error: any) {
      console.error('Google sign in error:', error);
      throw this.handleAuthError(error);
    }
  }

  // User profile management
  private async createUserProfile(user: User, displayName?: string): Promise<void> {
    const userRef = doc(db, 'users', user.uid);
    const userProfile: UserProfile = {
      uid: user.uid,
      email: user.email || '',
      displayName: displayName || user.displayName || '',
      photoURL: user.photoURL || '',
      emailVerified: user.emailVerified,
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString(),
      preferredLanguage: 'fr', // Default language
      xpPoints: 0,
      level: 'student',
      eloRating: 1000,
      achievements: [],
      stats: {
        gamesPlayed: 0,
        gamesWon: 0,
        totalScore: 0,
        averageScore: 0,
        bestStreak: 0,
      },
    };

    await setDoc(userRef, userProfile);
  }

  private async updateUserLastLogin(uid: string): Promise<void> {
    const userRef = doc(db, 'users', uid);
    await updateDoc(userRef, {
      lastLoginAt: new Date().toISOString(),
    });
  }

  async updateUserProfile(updates: Partial<UserProfile>): Promise<void> {
    if (!this.currentUser) {
      throw new Error('No authenticated user');
    }

    const userRef = doc(db, 'users', this.currentUser.uid);
    await updateDoc(userRef, updates);

    // Update Firebase Auth profile if needed
    if (updates.displayName) {
      await updateProfile(this.currentUser, { displayName: updates.displayName });
    }
  }

  async getUserProfile(uid?: string): Promise<UserProfile | null> {
    const userId = uid || this.currentUser?.uid;
    if (!userId) {
      throw new Error('No user ID provided');
    }

    const userRef = doc(db, 'users', userId);
    const userDoc = await getDoc(userRef);

    if (userDoc.exists()) {
      return userDoc.data() as UserProfile;
    }

    return null;
  }

  // Get auth token for API calls
  async getIdToken(): Promise<string> {
    if (!this.currentUser) {
      throw new Error('No authenticated user');
    }
    return await this.currentUser.getIdToken();
  }

  // Event listeners
  onAuthStateChanged(callback: (user: User | null) => void) {
    this.authStateListeners.push(callback);
    
    // Call immediately with current state
    callback(this.currentUser);
    
    // Return unsubscribe function
    return () => {
      const index = this.authStateListeners.indexOf(callback);
      if (index > -1) {
        this.authStateListeners.splice(index, 1);
      }
    };
  }

  // Utility methods
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }

  private handleAuthError(error: any): Error {
    let message = 'An error occurred during authentication';
    
    switch (error.code) {
      case 'auth/user-not-found':
        message = 'Aucun utilisateur trouvé avec cet email';
        break;
      case 'auth/wrong-password':
        message = 'Mot de passe incorrect';
        break;
      case 'auth/email-already-in-use':
        message = 'Cet email est déjà utilisé';
        break;
      case 'auth/weak-password':
        message = 'Le mot de passe est trop faible';
        break;
      case 'auth/invalid-email':
        message = 'Email invalide';
        break;
      case 'auth/user-disabled':
        message = 'Ce compte a été désactivé';
        break;
      case 'auth/too-many-requests':
        message = 'Trop de tentatives de connexion. Veuillez réessayer plus tard';
        break;
      case 'auth/network-request-failed':
        message = 'Erreur réseau. Vérifiez votre connexion';
        break;
      default:
        message = error.message || message;
    }
    
    return new Error(message);
  }

  // Language management
  async updatePreferredLanguage(language: 'ar' | 'fr' | 'en'): Promise<void> {
    await this.updateUserProfile({ preferredLanguage: language });
  }

  // Achievement tracking
  async unlockAchievement(achievementId: string): Promise<void> {
    if (!this.currentUser) return;

    const profile = await this.getUserProfile();
    if (!profile) return;

    if (!profile.achievements.includes(achievementId)) {
      const updatedAchievements = [...profile.achievements, achievementId];
      await this.updateUserProfile({ achievements: updatedAchievements });
    }
  }

  // Stats management
  async updateGameStats(gameResult: {
    score: number;
    won: boolean;
    streak: number;
  }): Promise<void> {
    if (!this.currentUser) return;

    const profile = await this.getUserProfile();
    if (!profile) return;

    const newStats = {
      gamesPlayed: profile.stats.gamesPlayed + 1,
      gamesWon: profile.stats.gamesWon + (gameResult.won ? 1 : 0),
      totalScore: profile.stats.totalScore + gameResult.score,
      averageScore: (profile.stats.totalScore + gameResult.score) / (profile.stats.gamesPlayed + 1),
      bestStreak: Math.max(profile.stats.bestStreak, gameResult.streak),
    };

    await this.updateUserProfile({ stats: newStats });
  }
}

export const firebaseService = new FirebaseService();
export { auth, db };
export default firebaseService;
