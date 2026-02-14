/**
 * Scoring logic tests that mirror the backend scoring system.
 */

// Scoring utility functions (mirroring backend logic)
function calculateBaseScore(isCorrect: boolean): number {
  return isCorrect ? 100 : 0;
}

function calculateSpeedBonus(timeRemaining: number, totalTime: number): number {
  if (timeRemaining <= 0 || totalTime <= 0) return 0;
  const ratio = timeRemaining / totalTime;
  return Math.round(ratio * 50);
}

function calculateStreakMultiplier(streak: number): number {
  if (streak <= 1) return 1;
  if (streak <= 3) return 1.5;
  if (streak <= 5) return 2;
  return 2.5;
}

function calculateDifficultyMultiplier(difficulty: string): number {
  const multipliers: Record<string, number> = {
    easy: 1,
    medium: 1.5,
    hard: 2,
    expert: 3,
  };
  return multipliers[difficulty] || 1;
}

function calculateTotalScore(
  isCorrect: boolean,
  timeRemaining: number,
  totalTime: number,
  streak: number,
  difficulty: string
): number {
  if (!isCorrect) return 0;

  const base = calculateBaseScore(isCorrect);
  const speedBonus = calculateSpeedBonus(timeRemaining, totalTime);
  const streakMultiplier = calculateStreakMultiplier(streak);
  const difficultyMultiplier = calculateDifficultyMultiplier(difficulty);

  return Math.round((base + speedBonus) * streakMultiplier * difficultyMultiplier);
}

function determineLevelTitle(level: number): string {
  if (level <= 2) return 'student';
  if (level <= 5) return 'connoisseur';
  if (level <= 8) return 'scholar';
  return 'savant';
}

describe('Scoring System', () => {
  describe('calculateBaseScore', () => {
    it('should return 100 for correct answer', () => {
      expect(calculateBaseScore(true)).toBe(100);
    });

    it('should return 0 for incorrect answer', () => {
      expect(calculateBaseScore(false)).toBe(0);
    });
  });

  describe('calculateSpeedBonus', () => {
    it('should return max bonus for full time remaining', () => {
      expect(calculateSpeedBonus(15, 15)).toBe(50);
    });

    it('should return proportional bonus', () => {
      expect(calculateSpeedBonus(7, 15)).toBe(23);
    });

    it('should return 0 for no time remaining', () => {
      expect(calculateSpeedBonus(0, 15)).toBe(0);
    });

    it('should return 0 for negative time', () => {
      expect(calculateSpeedBonus(-1, 15)).toBe(0);
    });
  });

  describe('calculateStreakMultiplier', () => {
    it('should return 1 for no streak', () => {
      expect(calculateStreakMultiplier(0)).toBe(1);
    });

    it('should return 1 for streak of 1', () => {
      expect(calculateStreakMultiplier(1)).toBe(1);
    });

    it('should return 1.5 for streak of 2-3', () => {
      expect(calculateStreakMultiplier(2)).toBe(1.5);
      expect(calculateStreakMultiplier(3)).toBe(1.5);
    });

    it('should return 2 for streak of 4-5', () => {
      expect(calculateStreakMultiplier(4)).toBe(2);
      expect(calculateStreakMultiplier(5)).toBe(2);
    });

    it('should return 2.5 for streak above 5', () => {
      expect(calculateStreakMultiplier(6)).toBe(2.5);
      expect(calculateStreakMultiplier(10)).toBe(2.5);
    });
  });

  describe('calculateDifficultyMultiplier', () => {
    it('should return correct multipliers for each difficulty', () => {
      expect(calculateDifficultyMultiplier('easy')).toBe(1);
      expect(calculateDifficultyMultiplier('medium')).toBe(1.5);
      expect(calculateDifficultyMultiplier('hard')).toBe(2);
      expect(calculateDifficultyMultiplier('expert')).toBe(3);
    });

    it('should return 1 for unknown difficulty', () => {
      expect(calculateDifficultyMultiplier('unknown')).toBe(1);
    });
  });

  describe('calculateTotalScore', () => {
    it('should return 0 for incorrect answer', () => {
      expect(calculateTotalScore(false, 10, 15, 3, 'hard')).toBe(0);
    });

    it('should calculate correct total for easy, no streak, full time', () => {
      // base=100, speedBonus=50, streak=1, diff=1
      const result = calculateTotalScore(true, 15, 15, 1, 'easy');
      expect(result).toBe(150);
    });

    it('should apply streak multiplier', () => {
      // base=100, speedBonus=50, streak=1.5, diff=1
      const result = calculateTotalScore(true, 15, 15, 3, 'easy');
      expect(result).toBe(225);
    });

    it('should apply difficulty multiplier', () => {
      // base=100, speedBonus=50, streak=1, diff=2
      const result = calculateTotalScore(true, 15, 15, 1, 'hard');
      expect(result).toBe(300);
    });

    it('should apply both streak and difficulty multipliers', () => {
      // base=100, speedBonus=50, streak=2, diff=3
      const result = calculateTotalScore(true, 15, 15, 5, 'expert');
      expect(result).toBe(900);
    });
  });

  describe('determineLevelTitle', () => {
    it('should return student for levels 1-2', () => {
      expect(determineLevelTitle(1)).toBe('student');
      expect(determineLevelTitle(2)).toBe('student');
    });

    it('should return connoisseur for levels 3-5', () => {
      expect(determineLevelTitle(3)).toBe('connoisseur');
      expect(determineLevelTitle(5)).toBe('connoisseur');
    });

    it('should return scholar for levels 6-8', () => {
      expect(determineLevelTitle(6)).toBe('scholar');
      expect(determineLevelTitle(8)).toBe('scholar');
    });

    it('should return savant for levels above 8', () => {
      expect(determineLevelTitle(9)).toBe('savant');
      expect(determineLevelTitle(15)).toBe('savant');
    });
  });
});
