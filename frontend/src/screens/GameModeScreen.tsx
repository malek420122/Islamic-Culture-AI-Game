import React, { useState, useRef, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Animated, TouchableOpacity, Platform } from 'react-native';
import { Text, Button, Chip } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { setSession, setStatus } from '../store/slices/gameSlice';
import { AppDispatch } from '../store';
import CategoryCard from '../components/CategoryCard';
import { theme } from '../theme';
import { BismillahHeader, IslamicBorder, GoldDivider } from '../components/IslamicPatterns';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { GameStackParamList } from '../types';

type GameModeScreenNavigationProp = NativeStackNavigationProp<GameStackParamList, 'GameMode'>;

interface Props {
  navigation: GameModeScreenNavigationProp;
}

const categories = [
  { key: 'history', color: '#14919B', icon: '📜' },
  { key: 'prophets', color: '#C9A84C', icon: '🕌' },
  { key: 'heritage', color: '#2C6E9F', icon: '🏛️' },
  { key: 'sciences', color: '#6C3483', icon: '🔬' },
  { key: 'geography', color: '#0D8B7D', icon: '🌍' },
] as const;

const difficulties = ['easy', 'medium', 'hard', 'expert'] as const;
const questionCounts = [5, 10, 15, 20];

export default function GameModeScreen({ navigation }: Props): React.JSX.Element {
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();

  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedDifficulty, setSelectedDifficulty] = useState<string>('medium');
  const [numQuestions, setNumQuestions] = useState<number>(10);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 600,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const handleStartGame = (): void => {
    dispatch(
      setSession({
        id: Date.now().toString(),
        mode: 'solo',
        category: selectedCategory,
        difficulty: selectedDifficulty,
        totalQuestions: numQuestions,
        currentQuestionIndex: 0,
      })
    );
    dispatch(setStatus('playing'));
    navigation.navigate('Quiz', { sessionId: Date.now().toString() });
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <LinearGradient
        colors={['#0C1B2A', '#14919B'] as [string, string]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <Text style={styles.title}>✦  {t('game.solo')}  ✦</Text>
      </LinearGradient>

      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <BismillahHeader size="small" />
        <Animated.View
          style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}
        >
          <Text style={styles.sectionTitle}>
            ✦  {t('categories.history').split(' ')[0] === 'Islamic' ? 'Categories' : 'Catégories'}  ✦
          </Text>
          <View style={styles.categoriesContainer}>
            {categories.map((cat) => (
              <CategoryCard
                key={cat.key}
                name={t(`categories.${cat.key}`)}
                icon={cat.icon}
                color={cat.color}
                isSelected={selectedCategory === cat.key}
                onPress={() => setSelectedCategory(cat.key)}
              />
            ))}
          </View>

          <Text style={styles.sectionTitle}>
            ✦  {t('difficulty.easy') === 'Easy' ? 'Difficulty' : 'Difficulté'}  ✦
          </Text>
          <View style={styles.chipContainer}>
            {difficulties.map((diff) => (
              <TouchableOpacity
                key={diff}
                onPress={() => setSelectedDifficulty(diff)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={(selectedDifficulty === diff
                    ? ['#14919B', '#0D7377']
                    : [theme.colors.surface, '#1A3550']) as [string, string]
                  }
                  style={[
                    styles.chip,
                    selectedDifficulty === diff && styles.chipSelected,
                  ]}
                >
                  <Text style={[
                    styles.chipText,
                    selectedDifficulty === diff && styles.chipTextSelected
                  ]}>
                    {t(`difficulty.${diff}`)}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>

          <GoldDivider />

          <Text style={styles.sectionTitle}>✦  Questions  ✦</Text>
          <View style={styles.chipContainer}>
            {questionCounts.map((count) => (
              <TouchableOpacity
                key={count}
                onPress={() => setNumQuestions(count)}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={(numQuestions === count
                    ? ['#C9A84C', '#926F34']
                    : [theme.colors.surface, '#1A3550']) as [string, string]
                  }
                  style={[
                    styles.chip,
                    numQuestions === count && styles.chipSelected,
                  ]}
                >
                  <Text style={[
                    styles.chipText,
                    numQuestions === count && styles.chipTextSelected
                  ]}>
                    {count.toString()}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity
            onPress={handleStartGame}
            disabled={!selectedCategory}
            activeOpacity={0.9}
          >
            <LinearGradient
              colors={(selectedCategory ? ['#C9A84C', '#14919B'] : ['#3A3A3A', '#2A2A2A']) as [string, string]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[
                styles.startButton,
                !selectedCategory && styles.startButtonDisabled,
              ]}
            >
              <Text style={styles.startButtonText}>✦  {t('common.play')}  ✦</Text>
            </LinearGradient>
          </TouchableOpacity>
        </Animated.View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  container: {
    flex: 1,
  },
  header: {
    padding: 16,
    paddingTop: 14,
    paddingBottom: 18,
    ...theme.shadows.lg,
  },
  title: {
    fontSize: 22,
    fontWeight: '800',
    color: '#fff',
    letterSpacing: 0.5,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    marginHorizontal: 14,
    marginTop: 16,
    marginBottom: 10,
    color: theme.colors.gold,
    letterSpacing: 0.5,
    textAlign: 'center',
  },
  categoriesContainer: {
    paddingHorizontal: 14,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 14,
    gap: 8,
  },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: theme.borderRadius.sm,
    ...theme.shadows.sm,
    minWidth: 64,
    alignItems: 'center',
  },
  chipSelected: {
    ...theme.shadows.md,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.colors.text.secondary,
  },
  chipTextSelected: {
    color: '#fff',
    fontWeight: '700',
  },
  startButton: {
    margin: 14,
    marginTop: 20,
    marginBottom: 24,
    borderRadius: theme.borderRadius.md,
    paddingVertical: 14,
    alignItems: 'center',
    ...theme.shadows.lg,
  },
  startButtonDisabled: {
    opacity: 0.5,
  },
  startButtonText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#fff',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
});
