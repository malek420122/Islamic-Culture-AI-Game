import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, FlatList, Animated, TouchableOpacity, Platform } from 'react-native';
import { Text, Avatar } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { theme } from '../theme';
import api from '../services/api';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { MainTabParamList, UserProfile } from '../types';

type LeaderboardScreenNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Leaderboard'>;

interface Props {
  navigation: LeaderboardScreenNavigationProp;
}

// Leaderboard Item Component (Extracted for performance and to fix Hook violation)
const LeaderboardItem = React.memo(({ item, index, isCurrentUser }: { item: UserProfile; index: number; isCurrentUser: boolean }): React.JSX.Element => {
  const itemAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(itemAnim, {
      toValue: 1,
      duration: 500,
      delay: index * 80,
      useNativeDriver: Platform.OS !== 'web',
    }).start();
  }, []);

  const getRankEmoji = (rank: number): string => {
    switch (rank) {
      case 1: return '🥇';
      case 2: return '🥈';
      case 3: return '🥉';
      default: return '🏅';
    }
  };

  const getRankGradient = (rank: number = item.rank || 0): [string, string, ...string[]] => {
    switch (rank) {
      case 1: return [...theme.gradients.gold];
      case 2: return ['#94A3B8', '#64748B', '#475569']; // Silver
      case 3: return ['#92400E', '#B45309', '#D97706']; // Bronze
      default: return [...theme.gradients.card];
    }
  };

  return (
    <Animated.View
      style={[
        styles.cardContainer,
        {
          opacity: itemAnim,
          transform: [
            {
              translateX: itemAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [30, 0],
              }),
            },
          ],
        },
      ]}
    >
      <TouchableOpacity activeOpacity={0.8}>
        <BlurView intensity={25} tint="dark" style={[styles.card, isCurrentUser && styles.currentUserCard]}>
          <LinearGradient
            colors={getRankGradient(item.rank || 0)}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.cardGradient}
          >
            <View style={styles.rankBadge}>
              <Text style={styles.rankEmoji}>{getRankEmoji(item.rank || 0)}</Text>
              <Text style={styles.rankNumber}>{item.rank}</Text>
            </View>

            <Avatar.Text
              size={40}
              label={(item.display_name || item.username).substring(0, 2).toUpperCase()}
              style={styles.avatar}
              labelStyle={{ fontWeight: '800' }}
            />

            <View style={styles.userInfo}>
              <Text style={styles.displayName} numberOfLines={1}>
                {item.display_name || item.username} {isCurrentUser && '(You)'}
              </Text>
              <Text style={styles.username}>@{item.username}</Text>
            </View>

            <View style={styles.pointsContainer}>
              <Text style={styles.xpPoints}>{item.xp_points.toLocaleString()}</Text>
              <View style={styles.levelBadge}>
                <Text style={styles.levelText}>Lvl {item.level}</Text>
              </View>
            </View>
          </LinearGradient>
        </BlurView>
      </TouchableOpacity>
    </Animated.View>
  );
});

export default function LeaderboardScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const currentUser = useSelector((state: RootState) => state.auth.user);
  const [leaderboard, setLeaderboard] = React.useState<UserProfile[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(20)).current;

  useEffect(() => {
    fetchLeaderboard();
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: Platform.OS !== 'web',
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 40,
        friction: 8,
        useNativeDriver: Platform.OS !== 'web',
      }),
    ]).start();
  }, []);

  const getMockLeaderboard = (): UserProfile[] => {
    const bots: UserProfile[] = [
      { id: '1', username: 'ahmad_scholar', email: '', display_name: 'Ahmad Al-Farid', preferred_language: 'ar', xp_points: 4850, level: '5', elo_rating: 1820 },
      { id: '2', username: 'fatima_nour', email: '', display_name: 'Fatima Nour', preferred_language: 'fr', xp_points: 4200, level: '4', elo_rating: 1750 },
      { id: '3', username: 'youssef_k', email: '', display_name: 'Youssef Karim', preferred_language: 'ar', xp_points: 3900, level: '4', elo_rating: 1680 },
      { id: '4', username: 'amina_star', email: '', display_name: 'Amina Benali', preferred_language: 'fr', xp_points: 3450, level: '3', elo_rating: 1620 },
      { id: '5', username: 'omar_wise', email: '', display_name: 'Omar Hassani', preferred_language: 'fr', xp_points: 3100, level: '3', elo_rating: 1580 },
      { id: '6', username: 'khadija_m', email: '', display_name: 'Khadija Mansouri', preferred_language: 'ar', xp_points: 2800, level: '3', elo_rating: 1520 },
      { id: '7', username: 'ibrahim_h', email: '', display_name: 'Ibrahim Hadid', preferred_language: 'en', xp_points: 2500, level: '2', elo_rating: 1480 },
      { id: '8', username: 'layla_s', email: '', display_name: 'Layla Saadi', preferred_language: 'fr', xp_points: 2200, level: '2', elo_rating: 1430 },
      { id: '9', username: 'hassan_r', email: '', display_name: 'Hassan Rami', preferred_language: 'ar', xp_points: 1900, level: '2', elo_rating: 1380 },
      { id: '10', username: 'nadia_b', email: '', display_name: 'Nadia Boucher', preferred_language: 'fr', xp_points: 1600, level: '2', elo_rating: 1340 },
    ];
    // Insert real player into leaderboard
    if (currentUser) {
      const allPlayers = [...bots, { ...currentUser }];
      allPlayers.sort((a, b) => b.xp_points - a.xp_points);
      return allPlayers.map((p, i) => ({ ...p, rank: i + 1 }));
    }
    return bots.map((p, i) => ({ ...p, rank: i + 1 }));
  };

  const fetchLeaderboard = async () => {
    try {
      setLoading(true);
      const data = await api.getLeaderboard();
      setLeaderboard(data);
      setError(null);
    } catch (err: any) {
      // Fallback to mock leaderboard
      setLeaderboard(getMockLeaderboard());
      setError(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.mainContainer}>
      <LinearGradient
        colors={[theme.colors.background, '#132D46']}
        style={StyleSheet.absoluteFill}
      />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <View style={styles.header}>
          <Animated.View style={{
            opacity: fadeAnim,
            transform: [{ translateY: slideAnim }],
          }}>
            <Text style={styles.headerTitle}>� {t('leaderboard.title') || 'Classement'}</Text>
            <View style={styles.headerUnderline} />
            <Text style={styles.headerSubtitle}>✦  Meilleurs Savants  ✦</Text>
          </Animated.View>
        </View>

        {loading ? (
          <View style={styles.centerContainer}>
            <Text style={styles.infoText}>Chargement des savants...</Text>
          </View>
        ) : error ? (
          <View style={styles.centerContainer}>
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity onPress={fetchLeaderboard} style={styles.retryBtn}>
              <Text style={styles.retryText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={leaderboard}
            renderItem={({ item, index }) => (
              <LeaderboardItem
                item={{ ...item, rank: index + 1 } as any}
                index={index}
                isCurrentUser={currentUser?.username === item.username}
              />
            )}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ListHeaderComponent={<View style={{ height: 10 }} />}
            refreshing={loading}
            onRefresh={fetchLeaderboard}
          />
        )}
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
  header: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 16,
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: theme.colors.gold,
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  headerUnderline: {
    width: 48,
    height: 3,
    backgroundColor: theme.colors.gold,
    borderRadius: 2,
    marginTop: 6,
    alignSelf: 'center',
  },
  headerSubtitle: {
    fontSize: 11,
    color: theme.colors.text.secondary,
    textAlign: 'center',
    marginTop: 8,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingBottom: 32,
  },
  cardContainer: {
    marginBottom: 12,
  },
  card: {
    borderRadius: theme.borderRadius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  currentUserCard: {
    borderColor: theme.colors.primary,
    borderWidth: 2,
  },
  cardGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
  },
  rankBadge: {
    alignItems: 'center',
    width: 36,
    marginRight: 10,
  },
  rankEmoji: {
    fontSize: 20,
  },
  rankNumber: {
    fontSize: 12,
    fontWeight: '900',
    color: '#fff',
    marginTop: -4,
  },
  avatar: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  userInfo: {
    flex: 1,
    marginLeft: 12,
  },
  displayName: {
    fontSize: 14,
    fontWeight: '800',
    color: '#fff',
  },
  username: {
    fontSize: 11,
    color: theme.colors.text.secondary,
    marginTop: 2,
  },
  pointsContainer: {
    alignItems: 'flex-end',
  },
  xpPoints: {
    fontSize: 16,
    fontWeight: '900',
    color: theme.colors.primary,
  },
  levelBadge: {
    backgroundColor: 'rgba(0,0,0,0.3)',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 8,
    marginTop: 4,
  },
  levelText: {
    fontSize: 11,
    fontWeight: '800',
    color: '#fff',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  infoText: {
    color: theme.colors.gold,
    fontSize: 14,
    fontWeight: '600',
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    textAlign: 'center',
    marginBottom: 12,
  },
  retryBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 10,
  },
  retryText: {
    color: '#fff',
    fontWeight: '700',
  },
});
