// Mock Firebase service for testing without Firebase dependencies
import { User } from '../types';

export interface UserProfile {
  uid: string;
  email: string;
  displayName?: string;
  xp_points: number;
  level: string;
  elo_rating: number;
  preferred_language: string;
  achievements: string[];
  stats: {
    games_played: number;
    games_won: number;
    total_score: number;
    average_score: number;
    best_streak: number;
  };
  created_at: string;
  last_active: string;
}

class MockFirebaseService {
  private currentUser: UserProfile | null = null;
  private mockUsers: UserProfile[] = [
    {
      uid: 'mock-user-1',
      email: 'test@example.com',
      displayName: 'Test User',
      xp_points: 1500,
      level: 'connoisseur',
      elo_rating: 1200,
      preferred_language: 'fr',
      achievements: ['first_win', 'streak_master'],
      stats: {
        games_played: 25,
        games_won: 15,
        total_score: 12500,
        average_score: 500,
        best_streak: 8
      },
      created_at: new Date().toISOString(),
      last_active: new Date().toISOString()
    }
  ];

  // Initialize Firebase (mock)
  async initializeApp() {
    console.log('Mock Firebase initialized');
    return Promise.resolve();
  }

  // Authentication methods
  async signIn(email: string, password: string) {
    console.log('Mock sign in:', email);
    const user = this.mockUsers.find(u => u.email === email);
    if (user) {
      this.currentUser = user;
      return { user: { uid: user.uid, email: user.email } };
    }
    throw new Error('User not found');
  }

  async signUp(email: string, password: string, displayName?: string) {
    console.log('Mock sign up:', email, displayName);
    const newUser: UserProfile = {
      uid: `mock-user-${Date.now()}`,
      email,
      displayName: displayName || email.split('@')[0],
      xp_points: 0,
      level: 'student',
      elo_rating: 1000,
      preferred_language: 'fr',
      achievements: [],
      stats: {
        games_played: 0,
        games_won: 0,
        total_score: 0,
        average_score: 0,
        best_streak: 0
      },
      created_at: new Date().toISOString(),
      last_active: new Date().toISOString()
    };
    this.mockUsers.push(newUser);
    this.currentUser = newUser;
    return { user: { uid: newUser.uid, email: newUser.email } };
  }

  async signOut() {
    console.log('Mock sign out');
    this.currentUser = null;
    return Promise.resolve();
  }

  async resetPassword(email: string) {
    console.log('Mock reset password:', email);
    return Promise.resolve();
  }

  // User profile methods
  async getUserProfile(): Promise<UserProfile | null> {
    return this.currentUser;
  }

  async updateUserProfile(updates: Partial<UserProfile>) {
    if (this.currentUser) {
      this.currentUser = { ...this.currentUser, ...updates, last_active: new Date().toISOString() };
    }
    return Promise.resolve();
  }

  // Token methods
  async getIdToken(): Promise<string> {
    if (this.currentUser) {
      return `mock-token-${this.currentUser.uid}`;
    }
    throw new Error('No user logged in');
  }

  // Auth state observer
  onAuthStateChanged(callback: (user: User | null) => void) {
    // Simulate auth state change
    setTimeout(() => {
      if (this.currentUser) {
        callback({
          uid: this.currentUser.uid,
          email: this.currentUser.email,
          displayName: this.currentUser.displayName
        });
      } else {
        callback(null);
      }
    }, 100);
  }

  // Firestore methods (mock)
  async saveUserProfile(profile: UserProfile) {
    console.log('Mock save profile:', profile.uid);
    return Promise.resolve();
  }

  async getUserStats(userId: string) {
    const user = this.mockUsers.find(u => u.uid === userId);
    return user?.stats || null;
  }

  async updateUserStats(userId: string, stats: any) {
    const user = this.mockUsers.find(u => u.uid === userId);
    if (user) {
      user.stats = { ...user.stats, ...stats };
    }
    return Promise.resolve();
  }

  // Achievement methods
  async unlockAchievement(userId: string, achievementId: string) {
    const user = this.mockUsers.find(u => u.uid === userId);
    if (user && !user.achievements.includes(achievementId)) {
      user.achievements.push(achievementId);
      user.xp_points += 100; // Mock XP reward
    }
    return Promise.resolve();
  }

  // Utility methods
  getCurrentUser() {
    return this.currentUser;
  }

  isAuthenticated(): boolean {
    return this.currentUser !== null;
  }
}

export const firebaseService = new MockFirebaseService();
export default firebaseService;
