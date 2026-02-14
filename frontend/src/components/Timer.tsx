import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, Animated, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { theme } from '../theme';

interface Props {
  timeLeft: number;
  totalTime: number;
  onTimeUp: () => void;
}

export default function Timer({ timeLeft, totalTime, onTimeUp }: Props): React.JSX.Element {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(opacityAnim, {
      toValue: 1,
      duration: 500,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, []);

  useEffect(() => {
    if (timeLeft <= 5 && timeLeft > 0) {
      Animated.loop(
        Animated.sequence([
          Animated.spring(scaleAnim, {
            toValue: 1.15,
            useNativeDriver: Platform.OS !== 'web',
            tension: 100,
            friction: 5,
          }),
          Animated.spring(scaleAnim, {
            toValue: 1,
            useNativeDriver: Platform.OS !== 'web',
            tension: 100,
            friction: 5,
          }),
        ])
      ).start();
    } else {
      scaleAnim.setValue(1);
    }
  }, [timeLeft, scaleAnim]);

  useEffect(() => {
    if (timeLeft === 0) {
      onTimeUp();
    }
  }, [timeLeft, onTimeUp]);

  const getGradientColors = (): readonly [string, string, string] => {
    const percentage = timeLeft / totalTime;
    if (percentage > 0.5) return theme.gradients.emerald;
    if (percentage > 0.25) return theme.gradients.accent;
    return theme.gradients.sunset;
  };

  const ringGlowColor = () => {
    const percentage = timeLeft / totalTime;
    if (percentage > 0.5) return '#14919B';
    if (percentage > 0.25) return '#C9A84C';
    return '#EF4444';
  };

  return (
    <Animated.View style={[
      styles.container,
      {
        transform: [{ scale: scaleAnim }],
        opacity: opacityAnim,
      },
    ]}>
      {/* Outer Glow Ring */}
      <View style={[styles.glowRing, { shadowColor: ringGlowColor() }]} />

      <LinearGradient
        colors={getGradientColors()}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.borderCircle}
      >
        <BlurView intensity={30} tint="dark" style={styles.innerGlass}>
          <Text style={[styles.timeText, { color: timeLeft <= 5 ? '#EF4444' : '#fff' }]}>
            {timeLeft}
          </Text>
          <Text style={styles.label}>SEC</Text>
        </BlurView>
      </LinearGradient>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 56,
    height: 56,
  },
  glowRing: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 28,
    ...Platform.select({
      ios: { shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.6, shadowRadius: 8 },
      android: { elevation: 8 }
    })
  },
  borderCircle: {
    width: 50,
    height: 50,
    borderRadius: 25,
    padding: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  innerGlass: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  timeText: {
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 0.5,
  },
  label: {
    fontSize: 8,
    color: 'rgba(255,255,255,0.5)',
    fontWeight: '900',
    letterSpacing: 1,
    marginTop: -2,
  },
});
