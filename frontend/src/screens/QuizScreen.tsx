import React, { useState, useEffect, useCallback, useRef } from 'react';
import { View, StyleSheet, Animated, TouchableOpacity, Easing, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import {
  incrementScore,
  incrementStreak,
  resetStreak,
  setStatus,
} from '../store/slices/gameSlice';
import { AppDispatch, RootState } from '../store';
import QuestionCard from '../components/QuestionCard';
import ScoreDisplay from '../components/ScoreDisplay';
import Timer from '../components/Timer';
import { theme } from '../theme';
import { MeshGradient } from '../components/MeshGradient';
import api from '../services/api';
import { triggerHaptic } from '../utils/haptics';
import { getMockQuestions } from '../services/mockQuestions';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { GameStackParamList } from '../types';

type QuizScreenNavigationProp = NativeStackNavigationProp<GameStackParamList, 'Quiz'>;
type QuizScreenRouteProp = RouteProp<GameStackParamList, 'Quiz'>;

interface Props {
  navigation: QuizScreenNavigationProp;
  route: QuizScreenRouteProp;
}

/* Bot simulation helper */
function useBotOpponent(isDuel: boolean, totalQ: number, difficulty: string) {
  const [botScore, setBotScore] = React.useState(0);
  const [botProgress, setBotProgress] = React.useState(0);
  const [botCorrect, setBotCorrect] = React.useState(0);
  const botTimers = React.useRef<ReturnType<typeof setTimeout>[]>([]);

  React.useEffect(() => {
    if (!isDuel) return;
    // accuracy varies by difficulty
    const acc = { easy: 0.45, medium: 0.6, hard: 0.75, expert: 0.9 }[difficulty] || 0.6;
    // simulate bot answering each question
    for (let i = 0; i < totalQ; i++) {
      const delay = (i + 1) * (3000 + Math.random() * 5000); // 3-8s per question
      const timer = setTimeout(() => {
        setBotProgress(i + 1);
        if (Math.random() < acc) {
          const pts = 80 + Math.floor(Math.random() * 40);
          setBotScore(prev => prev + pts);
          setBotCorrect(prev => prev + 1);
        }
      }, delay);
      botTimers.current.push(timer);
    }
    return () => botTimers.current.forEach(clearTimeout);
  }, [isDuel, totalQ, difficulty]);

  return { botScore, botProgress, botCorrect };
}

export default function QuizScreen({ navigation, route }: Props): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const { score, streak, currentSession } = useSelector(
    (state: RootState) => state.game
  );

  const [questions, setQuestions] = useState<any[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [showFeedback, setShowFeedback] = useState(false);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isAnswered, setIsAnswered] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFeedback, setLastFeedback] = useState<any>(null);

  // Duel mode
  const isDuel = currentSession?.mode === 'duel';
  const opponentName = (route.params as any)?.opponentName || 'Opponent 🤖';
  const { botScore, botProgress, botCorrect } = useBotOpponent(
    isDuel,
    currentSession?.totalQuestions || 10,
    currentSession?.difficulty || 'medium',
  );

  // Animations
  const feedbackScaleAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;
  const floatAnim = useRef(new Animated.Value(0)).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const fetchQuestions = async () => {
      try {
        setLoading(true);
        const category = currentSession?.category || 'history';
        const difficulty = currentSession?.difficulty || 'medium';
        const count = currentSession?.totalQuestions || 5;
        const language = i18n.language || 'en';

        try {
          const data = await api.generateQuestions(category, difficulty, language, count);
          setQuestions(data);
        } catch (apiErr) {
          // Backend unavailable — use local mock questions as fallback
          console.log('API unavailable, using mock questions');
          const langKey = language === 'ar' ? 'ar' : language === 'fr' ? 'fr' : 'en';
          const mocks = getMockQuestions(category, difficulty, count, langKey).map((q) => ({
            id: q.id,
            question_text_en: q.question_text_en,
            question_text_fr: q.question_text_fr,
            question_text_ar: q.question_text_ar,
            options: q.options,
            correct_answer: q.correct_answer,
            explanation_en: q.explanation_en,
            explanation_fr: q.explanation_fr,
            explanation_ar: q.explanation_ar,
          }));
          setQuestions(mocks);
        }
        setError(null);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch questions');
      } finally {
        setLoading(false);
      }
    };

    fetchQuestions();
  }, [currentSession, i18n.language]);

  // Floating Loop
  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatAnim, {
          toValue: -5,
          duration: 2000,
          useNativeDriver: Platform.OS !== 'web',
          easing: Easing.inOut(Easing.sin),
        }),
        Animated.timing(floatAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: Platform.OS !== 'web',
          easing: Easing.inOut(Easing.sin),
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    if (showFeedback) {
      Animated.spring(feedbackScaleAnim, {
        toValue: 1,
        useNativeDriver: Platform.OS !== 'web',
        tension: 60,
        friction: 5,
      }).start();
    } else {
      feedbackScaleAnim.setValue(0);
    }
  }, [showFeedback]);

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(shakeAnim, { toValue: 10, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 50, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  };

  const lang = i18n.language?.startsWith('ar') ? 'ar' : i18n.language?.startsWith('fr') ? 'fr' : 'en';

  const totalQuestions = questions.length || currentSession?.totalQuestions || 5;
  const currentQuestionRaw = questions[currentIndex];

  const currentQuestion = currentQuestionRaw ? {
    id: currentQuestionRaw.id,
    text: currentQuestionRaw[`question_text_${lang}`] || currentQuestionRaw.question_text_en || currentQuestionRaw.question_text_fr || currentQuestionRaw.question_text_ar,
    options: currentQuestionRaw.options.map((opt: any) => ({
      id: opt.key,
      text: opt.text,
      isCorrect: opt.key === currentQuestionRaw.correct_answer
    })),
    timeLimit: 15,
    explanation: currentQuestionRaw[`explanation_${lang}`] || currentQuestionRaw.explanation_en || currentQuestionRaw.explanation_fr || currentQuestionRaw.explanation_ar
  } : null;

  useEffect(() => {
    Animated.timing(progressAnim, {
      toValue: ((currentIndex + 1) / totalQuestions) * 100,
      duration: 800,
      useNativeDriver: false,
      easing: Easing.bezier(0.4, 0, 0.2, 1),
    }).start();
  }, [currentIndex, totalQuestions]);

  const handleNextQuestion = useCallback((): void => {
    if (currentIndex + 1 >= totalQuestions) {
      dispatch(setStatus('finished'));
      navigation.navigate('Results', {
        scoreResult: {
          basePoints: score,
          speedBonus: 0,
          streakMultiplier: streak,
          difficultyMultiplier: 1,
          totalPoints: score,
          xpEarned: Math.round(score * 0.1),
        },
        ...(isDuel ? { opponentScore: botScore, opponentName } : {}),
      });
    } else {
      setCurrentIndex((prev) => prev + 1);
      setSelectedAnswer(null);
      setShowFeedback(false);
      setIsAnswered(false);
      setLastFeedback(null);
      setTimeLeft(15);
    }
  }, [currentIndex, totalQuestions, dispatch, score, streak, navigation]);

  const handleTimeUp = useCallback((): void => {
    if (!isAnswered) {
      setIsAnswered(true);
      dispatch(resetStreak());
      triggerShake();
      triggerHaptic('warning');
      setShowFeedback(true);
      setTimeout(handleNextQuestion, 2500);
    }
  }, [isAnswered, dispatch, handleNextQuestion]);

  useEffect(() => {
    if (loading || error || !questions.length || isAnswered) return;

    if (timeLeft <= 0) {
      handleTimeUp();
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isAnswered, handleTimeUp, loading, error, questions.length]);

  const handleAnswer = async (optionId: string) => {
    if (isAnswered || !currentQuestion) return;

    setSelectedAnswer(optionId);
    setIsAnswered(true);

    try {
      const timeTaken = 15 - timeLeft;
      const result = await api.submitAnswer(currentQuestion.id, optionId, timeTaken);

      setLastFeedback(result);
      setShowFeedback(true);

      if (result.correct) {
        dispatch(incrementScore(result.points_earned));
        dispatch(incrementStreak());
        triggerHaptic('success');
      } else {
        dispatch(resetStreak());
        triggerShake();
        triggerHaptic('error');
      }
    } catch (err) {
      // Silently handle - local scoring fallback
      const opt = currentQuestion.options.find((o: any) => o.id === optionId);
      if (opt?.isCorrect) {
        dispatch(incrementScore(100));
        dispatch(incrementStreak());
        triggerHaptic('success');
      } else {
        dispatch(resetStreak());
        triggerShake();
        triggerHaptic('error');
      }
      setShowFeedback(true);
    }

    setTimeout(handleNextQuestion, 3000);
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <MeshGradient variant="midnight" />
        <Text style={styles.loadingText}>{t('quiz.loading')}</Text>
      </View>
    );
  }

  if (error || !currentQuestion) {
    return (
      <View style={styles.loadingContainer}>
        <MeshGradient variant="midnight" />
        <Text style={styles.errorText}>{t('quiz.error')}</Text>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Text style={styles.backBtnText}>{t('quiz.back')}</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      <LinearGradient colors={[theme.colors.background, '#020617']} style={StyleSheet.absoluteFill} />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <ScoreDisplay score={score} streak={streak} />
          <Timer
            timeLeft={timeLeft}
            totalTime={15}
            onTimeUp={handleTimeUp}
          />
        </View>

        {/* Duel Opponent Bar */}
        {isDuel && (
          <View style={styles.duelBar}>
            <View style={styles.duelPlayer}>
              <Text style={styles.duelPlayerIcon}>👤</Text>
              <View>
                <Text style={styles.duelYouLabel}>{t('duel.you')}</Text>
                <Text style={styles.duelScoreText}>{score} pts</Text>
              </View>
            </View>
            <View style={styles.duelVs}>
              <Text style={styles.duelVsText}>VS</Text>
            </View>
            <View style={[styles.duelPlayer, { justifyContent: 'flex-end' }]}>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={styles.duelBotLabel}>{opponentName.replace(' 🤖', '')}</Text>
                <Text style={styles.duelScoreBot}>{botScore} pts</Text>
              </View>
              <Text style={styles.duelPlayerIcon}>🤖</Text>
            </View>
          </View>
        )}

        {/* Dynamic Progress Bar */}
        <View style={styles.progressWrapper}>
          <View style={styles.progressTrack}>
            <Animated.View
              style={[
                styles.progressFill,
                {
                  width: progressAnim.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            >
              <LinearGradient
                colors={['#C9A84C', '#14919B']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={StyleSheet.absoluteFill}
              />
            </Animated.View>
          </View>
          <Text style={styles.progressLabel}>
            {t('quiz.progress', { current: currentIndex + 1, total: totalQuestions })}
          </Text>
        </View>

        {/* Feedback Pop */}
        {showFeedback && (
          <Animated.View
            style={[
              styles.feedbackWrapper,
              { transform: [{ scale: feedbackScaleAnim }] }
            ]}
          >
            <BlurView intensity={30} tint="dark" style={[
              styles.feedbackGlass,
              { borderColor: lastFeedback?.correct || (selectedAnswer && currentQuestion.options.find((o: any) => o.id === selectedAnswer)?.isCorrect) ? '#10B981' : '#EF4444' }
            ]}>
              <View style={styles.feedbackContent}>
                <Text style={styles.feedbackTitle}>
                  {lastFeedback?.correct || (selectedAnswer && currentQuestion.options.find((o: any) => o.id === selectedAnswer)?.isCorrect) ? t('quiz.correctAnswer') : t('quiz.tryAgain')}
                </Text>
                <Text style={styles.explanationText}>
                  {lastFeedback?.explanation || currentQuestion.explanation}
                </Text>
              </View>
            </BlurView>
          </Animated.View>
        )}

        {/* Floating Question Card */}
        <Animated.View style={[
          styles.cardWrapper,
          { transform: [{ translateY: floatAnim }, { translateX: shakeAnim }] }
        ]}>
          <QuestionCard
            question={currentQuestion.text}
            options={currentQuestion.options}
            selectedAnswer={selectedAnswer}
            onSelectAnswer={handleAnswer}
            showFeedback={showFeedback}
          />
        </Animated.View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  safeArea: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: theme.colors.background,
  },
  loadingText: {
    color: theme.colors.gold,
    fontSize: 14,
    fontWeight: '800',
    letterSpacing: 2,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  backBtn: {
    marginTop: 20,
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: theme.borderRadius.md,
  },
  backBtnText: {
    color: '#fff',
    fontWeight: '800',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 10,
    marginBottom: 12,
  },
  progressWrapper: {
    marginHorizontal: 14,
    marginBottom: 16,
  },
  progressTrack: {
    height: 10,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderRadius: 5,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  progressFill: {
    height: '100%',
    borderRadius: 5,
  },
  progressLabel: {
    fontSize: 12,
    color: theme.colors.gold,
    fontWeight: '700',
    textAlign: 'center',
    marginTop: 8,
    letterSpacing: 1,
  },
  feedbackWrapper: {
    paddingHorizontal: 14,
    marginBottom: 10,
    zIndex: 10,
  },
  feedbackGlass: {
    borderRadius: 14,
    padding: 12,
    borderWidth: 2,
    overflow: 'hidden',
  },
  feedbackContent: {
    alignItems: 'center',
  },
  feedbackTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 4,
  },
  explanationText: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    textAlign: 'center',
    lineHeight: 16,
    fontWeight: '500',
  },
  cardWrapper: {
    flex: 1,
    paddingHorizontal: 12,
  },
  /* ── Duel Bar ── */
  duelBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 14,
    marginBottom: 10,
    backgroundColor: 'rgba(201,168,76,0.08)',
    borderRadius: 14,
    padding: 10,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
  },
  duelPlayer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  duelPlayerIcon: {
    fontSize: 24,
  },
  duelYouLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#14919B',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  duelScoreText: {
    fontSize: 16,
    fontWeight: '900',
    color: '#fff',
  },
  duelVs: {
    marginHorizontal: 8,
  },
  duelVsText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#C9A84C',
  },
  duelBotLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#C9A84C',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  duelScoreBot: {
    fontSize: 16,
    fontWeight: '900',
    color: '#E8D282',
  },
});
