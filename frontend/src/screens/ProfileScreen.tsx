import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Animated, TouchableOpacity, Platform } from 'react-native';
import { Text, Avatar, ProgressBar, Button } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useSelector, useDispatch } from 'react-redux';
import { RootState, AppDispatch } from '../store';
import { logout } from '../store/slices/authSlice';
import { theme } from '../theme';
import { MeshGradient } from '../components/MeshGradient';
import { BismillahHeader, GoldDivider, IslamicBadge } from '../components/IslamicPatterns';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from '../types';

type ProfileScreenNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Profile'>;

interface Props {
  navigation: ProfileScreenNavigationProp;
}

const levelTitles = ['Talib (Student)', 'Alim (Scholar)', 'Muallim (Teacher)', 'Sheikh (Master)'] as const;

export default function ProfileScreen({ navigation }: Props): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();
  const user = useSelector((state: RootState) => state.auth.user);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const pulseAnim = useRef(new Animated.Value(1)).current;

  useEffect(() => {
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

    // Pulse effect for level
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 1.05, duration: 1500, useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: Platform.OS !== 'web' }),
      ])
    ).start();
  }, []);

  const handleLanguageChange = (lang: string): void => {
    i18n.changeLanguage(lang);
  };

  const handleLogout = (): void => {
    dispatch(logout());
  };

  const xpPoints = Number(user?.xp_points || 0);
  const xpProgress = (xpPoints % 1000) / 1000;
  const currentTitle = user ? (levelTitles[Math.min(parseInt(String(user.level)) - 1, levelTitles.length - 1)]) : 'Voyageur';

  if (!user) return <View style={styles.outerContainer}><MeshGradient variant="midnight" /></View>;

  return (
    <View style={styles.outerContainer}>
      <MeshGradient variant="midnight" />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>

          <BismillahHeader size="small" />

          {/* Header Profile Section */}
          <Animated.View style={[
            styles.header,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}>
            <View style={styles.avatarGlow}>
              <Avatar.Text
                size={72}
                label={user.display_name?.substring(0, 2).toUpperCase() || 'U'}
                style={styles.avatar}
                labelStyle={{ fontWeight: '900' }}
              />
              <View style={styles.levelBadge}>
                <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                  <Text style={styles.levelBadgeText}>NV {user.level}</Text>
                </Animated.View>
              </View>
            </View>
            <Text style={styles.displayName}>{user.display_name || user.username}</Text>
            <View style={styles.titleTag}>
              <Text style={styles.titleTagText}>{currentTitle}</Text>
            </View>
            <Text style={styles.emailText}>{user.email}</Text>
          </Animated.View>

          {/* Stats Grid */}
          <Animated.View style={[
            styles.statsWrapper,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}>
            <BlurView intensity={25} tint="dark" style={styles.statsGlass}>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>{user.xp_points}</Text>
                <Text style={styles.statLab}>XP TOTAL</Text>
              </View>
              <View style={[styles.statBox, styles.statDivider]}>
                <Text style={styles.statVal}>{user.elo_rating}</Text>
                <Text style={styles.statLab}>ELO</Text>
              </View>
              <View style={styles.statBox}>
                <Text style={styles.statVal}>#{user.rank || '12'}</Text>
                <Text style={styles.statLab}>RANG</Text>
              </View>
            </BlurView>
          </Animated.View>

          {/* Progression Card */}
          <Animated.View style={[
            styles.cardWrapper,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}>
            <BlurView intensity={20} tint="light" style={styles.glassCard}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardTitle}>PROGRESSION</Text>
                <Text style={styles.xpText}>{user.xp_points % 1000} / 1000 XP</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${xpProgress * 100}%` }]}>
                  <LinearGradient
                    colors={[...theme.gradients.primary] as [string, string, ...string[]]}
                    start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                    style={StyleSheet.absoluteFill}
                  />
                </View>
              </View>
              <Text style={styles.nextLevelMsg}>Plus que {1000 - (user.xp_points % 1000)} XP avant le prochain niveau !</Text>
            </BlurView>
          </Animated.View>

          {/* Badges Section */}
          <Animated.View style={[
            styles.cardWrapper,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}>
            <BlurView intensity={20} tint="dark" style={styles.glassCard}>
              <Text style={styles.cardTitle}>✦  BADGES RÉCENTS  ✦</Text>
              <View style={styles.badgeRow}>
                {['🌙', '📚', '🕌', '✦'].map((emoji, i) => (
                  <View key={i} style={styles.badgeContainer}>
                    <LinearGradient
                      colors={['rgba(255,255,255,0.1)', 'rgba(255,255,255,0.05)']}
                      style={styles.badgeCircle}
                    >
                      <Text style={styles.badgeEmoji}>{emoji}</Text>
                    </LinearGradient>
                  </View>
                ))}
              </View>
            </BlurView>
          </Animated.View>

          {/* Settings Section */}
          <Animated.View style={[
            styles.cardWrapper,
            { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
          ]}>
            <BlurView intensity={20} tint="light" style={styles.glassCard}>
              <Text style={styles.cardTitle}>LANGUES</Text>
              <View style={styles.langRow}>
                {['ar', 'fr', 'en'].map((lang) => (
                  <TouchableOpacity
                    key={lang}
                    onPress={() => handleLanguageChange(lang)}
                    style={[
                      styles.langBtn,
                      i18n.language === lang && styles.langBtnActive
                    ]}
                  >
                    <Text style={[
                      styles.langBtnText,
                      i18n.language === lang && styles.langBtnTextActive
                    ]}>
                      {lang === 'ar' ? 'العربية' : lang.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </BlurView>
          </Animated.View>

          <TouchableOpacity
            style={styles.logoutBtn}
            onPress={handleLogout}
            activeOpacity={0.8}
          >
            <BlurView intensity={30} tint="dark" style={styles.logoutBlur}>
              <Text style={styles.logoutText}>✦  DÉCONNEXION</Text>
            </BlurView>
          </TouchableOpacity>

          <View style={{ height: 100 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  outerContainer: {
    flex: 1,
    backgroundColor: theme.colors.background,
  },
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  header: {
    alignItems: 'center',
    paddingTop: 24,
    marginBottom: 20,
  },
  avatarGlow: {
    position: 'relative',
    ...Platform.select({
      ios: { shadowColor: theme.colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 12 },
      android: { elevation: 12 }
    })
  },
  avatar: {
    backgroundColor: 'rgba(20,145,155,0.15)',
    borderWidth: 3,
    borderColor: theme.colors.gold,
  },
  levelBadge: {
    position: 'absolute',
    bottom: -8,
    alignSelf: 'center',
    backgroundColor: theme.colors.gold,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: theme.colors.background,
  },
  levelBadgeText: {
    color: theme.colors.background,
    fontSize: 10,
    fontWeight: '900',
  },
  displayName: {
    fontSize: 22,
    fontWeight: '900',
    color: theme.colors.text.primary,
    marginTop: 18,
    textShadowColor: 'rgba(0,0,0,0.5)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 6,
  },
  titleTag: {
    backgroundColor: 'rgba(201,168,76,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 14,
    marginTop: 8,
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
  },
  titleTagText: {
    color: theme.colors.gold,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  emailText: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: 12,
    marginTop: 6,
    fontWeight: '500',
  },
  statsWrapper: {
    marginHorizontal: 16,
    marginBottom: 16,
  },
  statsGlass: {
    flexDirection: 'row',
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
    backgroundColor: 'rgba(20,145,155,0.06)',
  },
  statBox: {
    flex: 1,
    alignItems: 'center',
  },
  statDivider: {
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.colors.border,
  },
  statVal: {
    fontSize: 18,
    fontWeight: '900',
    color: theme.colors.text.primary,
  },
  statLab: {
    fontSize: 9,
    color: theme.colors.gold,
    fontWeight: '800',
    marginTop: 2,
    letterSpacing: 1,
  },
  cardWrapper: {
    marginHorizontal: 16,
    marginBottom: 12,
  },
  glassCard: {
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: theme.colors.gold,
    letterSpacing: 1,
    textAlign: 'center',
  },
  xpText: {
    fontSize: 11,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  progressTrack: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.05)',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 4,
  },
  nextLevelMsg: {
    fontSize: 11,
    color: 'rgba(255,255,255,0.5)',
    textAlign: 'center',
    fontWeight: '600',
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginTop: 10,
  },
  badgeContainer: {
    alignItems: 'center',
  },
  badgeCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(201,168,76,0.3)',
  },
  badgeEmoji: {
    fontSize: 24,
  },
  langRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 8,
  },
  langBtn: {
    flex: 1,
    backgroundColor: 'rgba(20,145,155,0.06)',
    paddingVertical: 10,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: theme.colors.border,
  },
  langBtnActive: {
    backgroundColor: theme.colors.gold,
    borderColor: theme.colors.gold,
  },
  langBtnText: {
    color: theme.colors.text.secondary,
    fontWeight: '800',
    fontSize: 12,
  },
  langBtnTextActive: {
    color: theme.colors.background,
  },
  logoutBtn: {
    marginHorizontal: 16,
    marginTop: 12,
    borderRadius: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(239, 68, 68, 0.3)',
  },
  logoutBlur: {
    paddingVertical: 12,
    alignItems: 'center',
  },
  logoutText: {
    color: '#EF4444',
    fontSize: 13,
    fontWeight: '900',
    letterSpacing: 1,
  },
});
