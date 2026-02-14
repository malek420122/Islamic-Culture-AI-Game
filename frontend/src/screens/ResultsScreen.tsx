import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated, TouchableOpacity, ScrollView, Dimensions, Platform } from 'react-native';
import { Text, Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../store';
import { addXP } from '../store/slices/authSlice';
import { theme } from '../theme';
import { BismillahHeader, GoldDivider } from '../components/IslamicPatterns';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { GameStackParamList } from '../types';

type ResultsScreenNavigationProp = NativeStackNavigationProp<GameStackParamList, 'Results'>;
type ResultsScreenRouteProp = RouteProp<GameStackParamList, 'Results'>;

interface Props {
  navigation: ResultsScreenNavigationProp;
  route: ResultsScreenRouteProp;
}

const { width } = Dimensions.get('window');

export default function ResultsScreen({ navigation, route }: Props): React.JSX.Element {
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const { scoreResult } = route.params || { scoreResult: { totalPoints: 0, basePoints: 0, speedBonus: 0, streakMultiplier: 1, xpEarned: 0 } };
  const opponentScore = (route.params as any)?.opponentScore as number | undefined;
  const opponentName = (route.params as any)?.opponentName as string | undefined;
  const isDuel = opponentScore !== undefined && opponentName !== undefined;
  const playerWon = isDuel && scoreResult.totalPoints > (opponentScore || 0);
  const isDraw = isDuel && scoreResult.totalPoints === (opponentScore || 0);

  const scaleAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const confettiAnims = useRef([...Array(12)].map(() => new Animated.Value(0))).current;

  useEffect(() => {
    // Add XP to user profile
    const xp = scoreResult.xpEarned || Math.round(scoreResult.totalPoints * 0.1);
    if (xp > 0) dispatch(addXP(xp));

    Animated.sequence([
      Animated.parallel([
        Animated.spring(scaleAnim, {
          toValue: 1,
          tension: 40,
          friction: 6,
          useNativeDriver: Platform.OS !== 'web',
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 800,
          useNativeDriver: Platform.OS !== 'web',
        }),
      ]),
      Animated.stagger(
        60,
        confettiAnims.map((anim) =>
          Animated.timing(anim, {
            toValue: 1,
            duration: 1500,
            useNativeDriver: Platform.OS !== 'web',
          })
        )
      ),
    ]).start();
  }, []);

  const handlePlayAgain = (): void => {
    navigation.navigate('GameMode');
  };

  const handleHome = (): void => {
    navigation.reset({
      index: 0,
      routes: [{ name: 'GameMode' }],
    });
  };

  const totalScore = scoreResult.totalPoints;
  const percentage = Math.min(100, Math.round((totalScore / 1000) * 100));

  return (
    <View style={styles.mainContainer}>
      <LinearGradient colors={[theme.colors.background, '#132D46', '#020617']} style={StyleSheet.absoluteFill} />

      <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>

          {/* Confetti Animation Layer */}
          <View style={styles.confettiOverlay}>
            {confettiAnims.map((anim, index) => (
              <Animated.Text
                key={index}
                style={[
                  styles.confetti,
                  {
                    left: `${(index * 9) % 100}%`,
                    opacity: anim.interpolate({
                      inputRange: [0, 0.8, 1],
                      outputRange: [0, 1, 0]
                    }),
                    transform: [
                      {
                        translateY: anim.interpolate({
                          inputRange: [0, 1],
                          outputRange: [-50, 700],
                        }),
                      },
                      {
                        rotate: anim.interpolate({
                          inputRange: [0, 1],
                          outputRange: ['0deg', '480deg'],
                        }),
                      },
                    ],
                  },
                ]}
              >
                {['✦', '🌙', '★', '☪️', '✦', '🕌'][index % 6]}
              </Animated.Text>
            ))}
          </View>

          <Animated.View style={[styles.content, { opacity: fadeAnim }]}>

            {/* Celebration Header */}
            <Animated.View style={[styles.header, { transform: [{ scale: scaleAnim }] }]}>
              <Text style={styles.emoji}>�</Text>
              <Text style={styles.congratsText}>✦  MA SHA ALLAH  ✦</Text>
              <View style={styles.headerLine} />
              <Text style={styles.subtitle}>Vous avez terminé le voyage</Text>
            </Animated.View>

            {/* Score Glass Card */}
            <BlurView intensity={30} tint="dark" style={styles.scoreCard}>
              <LinearGradient
                colors={['rgba(201,168,76,0.08)', 'rgba(20,145,155,0.05)']}
                style={styles.cardPadding}
              >
                <Text style={styles.scoreLabel}>VOTRE SCORE</Text>
                <Text style={styles.scoreValue}>{totalScore}</Text>

                <View style={styles.statsRow}>
                  <View style={styles.statBox}>
                    <Text style={styles.statVal}>{scoreResult.basePoints}</Text>
                    <Text style={styles.statLab}>Base</Text>
                  </View>
                  <View style={[styles.statBox, styles.statDivider]}>
                    <Text style={styles.statVal}>+{scoreResult.xpEarned}</Text>
                    <Text style={styles.statLab}>XP GAGNÉ</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={styles.statVal}>x{scoreResult.streakMultiplier}</Text>
                    <Text style={styles.statLab}>STREAK</Text>
                  </View>
                </View>

                {/* Progress Bar */}
                <View style={styles.progressContainer}>
                  <View style={styles.progressHeader}>
                    <Text style={styles.progressText}>Mastery Level</Text>
                    <Text style={styles.progressPercent}>{percentage}%</Text>
                  </View>
                  <View style={styles.track}>
                    <Animated.View
                      style={[
                        styles.fill,
                        {
                          width: fadeAnim.interpolate({
                            inputRange: [0, 1],
                            outputRange: ['0%', `${percentage}%`]
                          })
                        }
                      ]}
                    />
                  </View>
                </View>
              </LinearGradient>
            </BlurView>

            {/* Duel Result Comparison */}
            {isDuel && (
              <View style={styles.duelResult}>
                <LinearGradient
                  colors={playerWon ? ['rgba(16,185,129,0.15)', 'rgba(16,185,129,0.05)'] : isDraw ? ['rgba(201,168,76,0.15)', 'rgba(201,168,76,0.05)'] : ['rgba(239,68,68,0.15)', 'rgba(239,68,68,0.05)']}
                  style={styles.duelResultCard}
                >
                  <Text style={[styles.duelResultEmoji]}>
                    {playerWon ? '🏆' : isDraw ? '🤝' : '😔'}
                  </Text>
                  <Text style={[styles.duelResultTitle, { color: playerWon ? '#10B981' : isDraw ? '#E8D282' : '#EF4444' }]}>
                    {playerWon ? t('duel.victory') : isDraw ? t('duel.draw') : t('duel.defeat')}
                  </Text>

                  <View style={styles.duelScoreRow}>
                    <View style={styles.duelScoreBox}>
                      <Text style={styles.duelScoreLabel}>{t('duel.yourScore')}</Text>
                      <Text style={[styles.duelScoreVal, { color: '#14919B' }]}>{scoreResult.totalPoints}</Text>
                    </View>
                    <Text style={styles.duelScoreVs}>VS</Text>
                    <View style={styles.duelScoreBox}>
                      <Text style={styles.duelScoreLabel}>{opponentName?.replace(' 🤖', '') || t('duel.opponentScore')}</Text>
                      <Text style={[styles.duelScoreVal, { color: '#C9A84C' }]}>{opponentScore}</Text>
                    </View>
                  </View>
                </LinearGradient>
              </View>
            )}

            {/* Buttons */}
            <View style={styles.buttonGroup}>
              <TouchableOpacity
                onPress={handlePlayAgain}
                activeOpacity={0.8}
                style={styles.mainButton}
              >
                <LinearGradient
                  colors={[...theme.gradients.primary] as [string, string, ...string[]]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={styles.btnGradient}
                >
                  <Text style={styles.btnText}>✦  REJOUER  ✦</Text>
                </LinearGradient>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={handleHome}
                activeOpacity={0.8}
                style={styles.secondaryButton}
              >
                <BlurView intensity={20} tint="light" style={styles.btnBlur}>
                  <Text style={styles.btnTextSecondary}>🕌  RETOUR À L'ACCUEIL</Text>
                </BlurView>
              </TouchableOpacity>
            </View>

          </Animated.View>
        </ScrollView>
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
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  confettiOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 10,
    pointerEvents: 'none',
  },
  confetti: {
    position: 'absolute',
    fontSize: 18,
    top: -50,
  },
  content: {
    flex: 1,
    paddingHorizontal: 16,
    justifyContent: 'center',
    paddingTop: 24,
  },
  header: {
    alignItems: 'center',
    marginBottom: 24,
  },
  emoji: {
    fontSize: 48,
    marginBottom: 8,
  },
  congratsText: {
    fontSize: 20,
    fontWeight: '900',
    color: theme.colors.gold,
    letterSpacing: 1,
  },
  headerLine: {
    width: 40,
    height: 3,
    backgroundColor: theme.colors.gold,
    borderRadius: 2,
    marginVertical: 8,
  },
  subtitle: {
    fontSize: 12,
    color: theme.colors.text.secondary,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  scoreCard: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(201,168,76,0.2)',
    marginBottom: 24,
  },
  cardPadding: {
    padding: 20,
  },
  scoreLabel: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.colors.gold,
    textAlign: 'center',
    letterSpacing: 2,
  },
  scoreValue: {
    fontSize: 40,
    fontWeight: '900',
    color: theme.colors.text.primary,
    textAlign: 'center',
    marginVertical: 6,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255,255,255,0.05)',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  statVal: {
    fontSize: 18,
    fontWeight: '900',
    color: theme.colors.primary,
  },
  statLab: {
    fontSize: 9,
    color: theme.colors.gold,
    fontWeight: '800',
    marginTop: 2,
  },
  progressContainer: {
    marginTop: 20,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  progressText: {
    fontSize: 12,
    fontWeight: '800',
    color: '#fff',
  },
  progressPercent: {
    fontSize: 12,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  track: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    backgroundColor: theme.colors.primary,
    borderRadius: 4,
  },
  buttonGroup: {
    gap: 12,
  },
  mainButton: {
    borderRadius: 14,
    overflow: 'hidden',
    elevation: 6,
  },
  btnGradient: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryButton: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  btnBlur: {
    paddingVertical: 14,
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 1,
  },
  btnTextSecondary: {
    color: theme.colors.text.secondary,
    fontSize: 13,
    fontWeight: '800',
  },
  /* ── Duel Result ── */
  duelResult: {
    marginBottom: 16,
  },
  duelResultCard: {
    borderRadius: 18,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.15)',
  },
  duelResultEmoji: {
    fontSize: 42,
    marginBottom: 8,
  },
  duelResultTitle: {
    fontSize: 24,
    fontWeight: '900',
    letterSpacing: 3,
    marginBottom: 16,
  },
  duelScoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 20,
  },
  duelScoreBox: {
    alignItems: 'center',
  },
  duelScoreLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: 1.5,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  duelScoreVal: {
    fontSize: 28,
    fontWeight: '900',
  },
  duelScoreVs: {
    fontSize: 16,
    fontWeight: '900',
    color: 'rgba(255,255,255,0.25)',
  },
});
