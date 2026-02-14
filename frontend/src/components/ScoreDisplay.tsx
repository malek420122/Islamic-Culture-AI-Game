import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { theme } from '../theme';

interface Props {
  score: number;
  streak: number;
}

export default function ScoreDisplay({ score, streak }: Props): React.JSX.Element {
  const prevScore = useRef(score);
  const scoreAnim = useRef(new Animated.Value(1)).current;
  const streakAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (score > prevScore.current) {
      Animated.sequence([
        Animated.spring(scoreAnim, {
          toValue: 1.25,
          useNativeDriver: Platform.OS !== 'web',
          tension: 100,
          friction: 6,
        }),
        Animated.spring(scoreAnim, {
          toValue: 1,
          useNativeDriver: Platform.OS !== 'web',
          tension: 100,
          friction: 6,
        }),
      ]).start();
    }
    prevScore.current = score;
  }, [score, scoreAnim]);

  useEffect(() => {
    if (streak > 0) {
      Animated.sequence([
        Animated.spring(streakAnim, {
          toValue: 1.3,
          useNativeDriver: Platform.OS !== 'web',
          tension: 80,
          friction: 4,
        }),
        Animated.spring(streakAnim, {
          toValue: 1,
          useNativeDriver: Platform.OS !== 'web',
          tension: 80,
          friction: 4,
        }),
      ]).start();
    }
  }, [streak, streakAnim]);

  return (
    <View style={styles.container}>
      <BlurView intensity={25} tint="dark" style={styles.glassWrapper}>
        <View style={styles.content}>
          {/* Score Section */}
          <Animated.View style={[
            styles.scoreSection,
            { transform: [{ scale: scoreAnim }] }
          ]}>
            <Text style={styles.label}>POINTS</Text>
            <Text style={styles.value}>{score.toLocaleString()}</Text>
          </Animated.View>

          {/* Vertical Divider */}
          {streak > 0 && <View style={styles.divider} />}

          {/* Streak Section */}
          {streak > 0 && (
            <Animated.View style={[
              styles.streakSection,
              { transform: [{ scale: streakAnim }] }
            ]}>
              <LinearGradient
                colors={[...theme.gradients.accent] as [string, string, ...string[]]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.streakBadge}
              >
                <Text style={styles.streakIcon}>🔥</Text>
                <Text style={styles.streakValue}>{streak}</Text>
              </LinearGradient>
              <View style={styles.streakGlow} />
            </Animated.View>
          )}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 8 },
      android: { elevation: 6 }
    })
  },
  glassWrapper: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    overflow: 'hidden',
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  scoreSection: {
    alignItems: 'flex-start',
    marginRight: 10,
  },
  label: {
    fontSize: 8,
    color: '#C9A84C',
    fontWeight: '900',
    letterSpacing: 1,
  },
  value: {
    fontSize: 18,
    fontWeight: '900',
    color: '#F4F1EB',
    marginTop: -2,
  },
  divider: {
    width: 1,
    height: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    marginHorizontal: 10,
  },
  streakSection: {
    position: 'relative',
  },
  streakBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 10,
    zIndex: 2,
  },
  streakIcon: {
    fontSize: 13,
    marginRight: 4,
  },
  streakValue: {
    fontSize: 13,
    fontWeight: '900',
    color: '#fff',
  },
  streakGlow: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: theme.colors.accent,
    borderRadius: 10,
    opacity: 0.2,
    ...Platform.select({
      ios: { shadowColor: theme.colors.accent, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 10 },
      android: { elevation: 4 }
    })
  }
});
