import React, { useRef, useEffect } from 'react';
import { View, TouchableOpacity, StyleSheet, Animated, Dimensions, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { theme } from '../theme';

interface QuestionOption {
  id: string;
  text: string;
  isCorrect: boolean;
}

interface Props {
  question: string;
  options: QuestionOption[];
  selectedAnswer: string | null;
  onSelectAnswer: (optionId: string) => void;
  showFeedback: boolean;
}

const { width } = Dimensions.get('window');

export default function QuestionCard({
  question,
  options,
  selectedAnswer,
  onSelectAnswer,
  showFeedback,
}: Props): React.JSX.Element {
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const opacityAnim = useRef(new Animated.Value(0)).current;
  const optionAnims = useRef(options.map(() => new Animated.Value(0))).current;
  const shakeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Card Entrance
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: Platform.OS !== 'web',
        tension: 40,
        friction: 8,
      }),
      Animated.timing(opacityAnim, {
        toValue: 1,
        duration: 500,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();

    // Staggered Options Entrance
    Animated.stagger(100, optionAnims.map((anim) =>
      Animated.spring(anim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: Platform.OS !== 'web',
      })
    )).start();
  }, [question]);

  const triggerShake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 8, duration: 40, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(shakeAnim, { toValue: -8, duration: 40, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(shakeAnim, { toValue: 8, duration: 40, useNativeDriver: Platform.OS !== 'web' }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 40, useNativeDriver: Platform.OS !== 'web' }),
    ]).start();
  };

  const getOptionStyles = (option: QuestionOption) => {
    const isSelected = selectedAnswer === option.id;
    const isCorrect = option.isCorrect;

    if (!showFeedback) {
      return {
        colors: isSelected ? theme.gradients.primary : ['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.03)'] as const,
        borderColor: isSelected ? theme.colors.primary : 'rgba(255,255,255,0.1)',
        textColor: '#fff',
        glow: isSelected ? theme.colors.primary : 'transparent',
      };
    }

    if (isCorrect) {
      return {
        colors: theme.gradients.emerald,
        borderColor: '#10B981',
        textColor: '#fff',
        glow: '#10B981',
      };
    }

    if (isSelected && !isCorrect) {
      return {
        colors: theme.gradients.sunset,
        borderColor: '#EF4444',
        textColor: '#fff',
        glow: '#EF4444',
      };
    }

    return {
      colors: ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)'] as const,
      borderColor: 'rgba(255,255,255,0.05)',
      textColor: 'rgba(255,255,255,0.4)',
      glow: 'transparent',
    };
  };

  const handlePress = (optionId: string, index: number) => {
    if (showFeedback) return;

    // Check if correct (for shaking if wrong)
    const opt = options.find(o => o.id === optionId);
    if (opt && !opt.isCorrect && showFeedback) {
      // Shaking is triggered by QuizScreen, but we can have sub-shake here too
    }

    onSelectAnswer(optionId);
  };

  return (
    <Animated.View style={[
      styles.mainContainer,
      {
        opacity: opacityAnim,
        transform: [
          { scale: scaleAnim },
          { translateX: shakeAnim }
        ]
      }
    ]}>
      {/* Question Glass Card */}
      <BlurView intensity={30} tint="dark" style={styles.questionCard}>
        <LinearGradient
          colors={['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
          style={styles.questionGradient}
        >
          <Text style={styles.questionText}>{question}</Text>
          <View style={styles.questionAccent} />
        </LinearGradient>
      </BlurView>

      {/* Options List */}
      <View style={styles.optionsContainer}>
        {options.map((option, index) => {
          const optStyles = getOptionStyles(option);
          const isSelected = selectedAnswer === option.id;
          return (
            <Animated.View
              key={option.id}
              style={{
                transform: [{ scale: optionAnims[index] }],
                opacity: optionAnims[index],
                marginBottom: 12,
              }}
            >
              <TouchableOpacity
                onPress={() => handlePress(option.id, index)}
                disabled={showFeedback}
                activeOpacity={0.8}
              >
                <BlurView intensity={isSelected ? 40 : 20} tint="dark" style={[
                  styles.optionGlass,
                  { borderColor: optStyles.borderColor }
                ]}>
                  <LinearGradient
                    colors={[...optStyles.colors] as [string, string, ...string[]]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 0 }}
                    style={styles.optionGradient}
                  >
                    <View style={[styles.letterBadge, { backgroundColor: optStyles.borderColor }]}>
                      <Text style={styles.letterText}>
                        {String.fromCharCode(65 + index)}
                      </Text>
                    </View>
                    <Text style={[styles.optionText, { color: optStyles.textColor }]}>
                      {option.text}
                    </Text>
                    {showFeedback && option.isCorrect && (
                      <Text style={styles.checkIcon}>✅</Text>
                    )}
                  </LinearGradient>
                </BlurView>
              </TouchableOpacity>
            </Animated.View>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    paddingVertical: 6,
  },
  questionCard: {
    borderRadius: 18,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.2)',
    marginBottom: 14,
    ...Platform.select({
      android: { elevation: 6 },
      ios: { shadowColor: '#0B3D3E', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 12 }
    })
  },
  questionGradient: {
    padding: 18,
    alignItems: 'center',
  },
  questionText: {
    fontSize: 16,
    fontWeight: '800',
    color: theme.colors.text.primary,
    textAlign: 'center',
    lineHeight: 24,
  },
  questionAccent: {
    width: 30,
    height: 3,
    backgroundColor: theme.colors.gold,
    borderRadius: 2,
    marginTop: 12,
  },
  optionsContainer: {
    width: '100%',
  },
  optionGlass: {
    borderRadius: 14,
    overflow: 'hidden',
    borderWidth: 1.5,
  },
  optionGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  letterBadge: {
    width: 28,
    height: 28,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  letterText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
  },
  optionText: {
    fontSize: 14,
    fontWeight: '700',
    flex: 1,
  },
  checkIcon: {
    fontSize: 14,
    marginLeft: 8,
  }
});
