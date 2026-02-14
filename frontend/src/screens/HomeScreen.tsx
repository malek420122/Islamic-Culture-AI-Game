import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  View, StyleSheet, ScrollView, Animated, Dimensions, TouchableOpacity,
  Platform, Easing, ImageBackground,
} from 'react-native';
import { Text } from 'react-native-paper';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useSelector } from 'react-redux';
import { RootState } from '../store';
import { theme } from '../theme';
import { MeshGradient } from '../components/MeshGradient';
import { ParticleBackground } from '../components/ParticleBackground';
import type { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';
import type { MainTabParamList } from '../types';

type HomeScreenNavigationProp = BottomTabNavigationProp<MainTabParamList, 'Home'>;
interface Props { navigation: HomeScreenNavigationProp; }

/* ── Data ──────────────────────────────────────────────── */
const gameModes = [
  { key: 'solo', icon: '🕌', label: 'solo', desc: 'home.soloDesc', colors: ['#14919B', '#0AD4E6'] as const, glow: '#14919B' },
  { key: 'duel', icon: '⚔️', label: 'duel', desc: 'home.duelDesc', colors: ['#C9A84C', '#E8D282'] as const, glow: '#C9A84C' },
  { key: 'cooperative', icon: '🤝', label: 'cooperative', desc: 'home.coopDesc', colors: ['#2C6E9F', '#5DADE2'] as const, glow: '#2C6E9F' },
  { key: 'tournament', icon: '🏆', label: 'tournament', desc: 'home.tournamentDesc', colors: ['#A569BD', '#D2B4DE'] as const, glow: '#A569BD' },
] as const;

const wisdomQuotes = [
  { text: '"طلب العلم فريضة على كل مسلم"', author: '— حديث شريف', textEn: '"Seeking knowledge is an obligation upon every Muslim."', authorEn: '— Hadith', textFr: '"La recherche de la science est une obligation pour chaque musulman."', authorFr: '— Hadith' },
  { text: '"إنما الأعمال بالنيات"', author: '— البخاري', textEn: '"Actions are judged by intentions."', authorEn: '— Al-Bukhari', textFr: '"Les actes ne valent que par les intentions."', authorFr: '— Al-Bukhari' },
  { text: '"خيركم من تعلم القرآن وعلمه"', author: '— البخاري', textEn: '"The best among you are those who learn the Quran and teach it."', authorEn: '— Al-Bukhari', textFr: '"Les meilleurs d\'entre vous sont ceux qui apprennent le Coran et l\'enseignent."', authorFr: '— Al-Bukhari' },
  { text: '"من سلك طريقًا يلتمس فيه علمًا سهّل الله له طريقًا إلى الجنة"', author: '— مسلم', textEn: '"Whoever takes a path in pursuit of knowledge, Allah will ease a path to Paradise for him."', authorEn: '— Muslim', textFr: '"Celui qui emprunte un chemin à la recherche de la science, Allah lui facilite un chemin vers le Paradis."', authorFr: '— Muslim' },
];

const categories = [
  { icon: '📜', key: 'history', color: '#14919B', bgFrom: '#0D7377', bgTo: '#14919B' },
  { icon: '🕊️', key: 'prophets', color: '#C9A84C', bgFrom: '#926F34', bgTo: '#C9A84C' },
  { icon: '🏛️', key: 'heritage', color: '#A569BD', bgFrom: '#6C3483', bgTo: '#A569BD' },
  { icon: '🔬', key: 'sciences', color: '#2C6E9F', bgFrom: '#1B4F72', bgTo: '#2C6E9F' },
  { icon: '🌍', key: 'geography', color: '#1ABC9C', bgFrom: '#0B5345', bgTo: '#1ABC9C' },
];

const { width, height } = Dimensions.get('window');
const CARD_W = (width - 44) / 2;
const ND = Platform.OS !== 'web'; // useNativeDriver

/* ── Floating Lantern Component ── */
const FloatingLantern = ({ delay, x, size }: { delay: number; x: number; size: number }) => {
  const floatY = useRef(new Animated.Value(0)).current;
  const opacity = useRef(new Animated.Value(0)).current;
  const sway = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Fade in
    Animated.timing(opacity, { toValue: 1, duration: 2000, delay, useNativeDriver: ND }).start();
    // Float up-down
    Animated.loop(Animated.sequence([
      Animated.timing(floatY, { toValue: -15, duration: 3000 + delay * 0.5, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(floatY, { toValue: 15, duration: 3000 + delay * 0.5, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ])).start();
    // Sway left-right
    Animated.loop(Animated.sequence([
      Animated.timing(sway, { toValue: 8, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(sway, { toValue: -8, duration: 4000, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ])).start();
  }, []);

  return (
    <Animated.View style={{
      position: 'absolute', top: 60, left: x, opacity,
      transform: [{ translateY: floatY }, { translateX: sway }],
    }} pointerEvents="none">
      <Text style={{ fontSize: size, textShadowColor: '#C9A84C80', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12 }}>🏮</Text>
    </Animated.View>
  );
};

/* ── Shimmer Line Component ── */
const ShimmerLine = () => {
  const shimmer = useRef(new Animated.Value(-1)).current;
  useEffect(() => {
    Animated.loop(Animated.timing(shimmer, { toValue: 1, duration: 3000, easing: Easing.inOut(Easing.ease), useNativeDriver: ND })).start();
  }, []);
  const translateX = shimmer.interpolate({ inputRange: [-1, 1], outputRange: [-width, width] });
  return (
    <View style={styles.shimmerContainer}>
      <View style={styles.shimmerTrack} />
      <Animated.View style={[styles.shimmerHighlight, { transform: [{ translateX }] }]}>
        <LinearGradient
          colors={['transparent', 'rgba(201,168,76,0.5)', 'transparent']}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
          style={{ width: 80, height: 2 }}
        />
      </Animated.View>
    </View>
  );
};

/* ══════════════════════════════════════════════════════════════
   ██  HOME SCREEN
   ══════════════════════════════════════════════════════════ */
export default function HomeScreen({ navigation }: Props): React.JSX.Element {
  const { t, i18n } = useTranslation();
  const lang = i18n.language?.startsWith('ar') ? 'ar' : i18n.language?.startsWith('fr') ? 'fr' : 'en';
  const user = useSelector((state: RootState) => state.auth.user);

  const [quoteIdx] = useState(() => Math.floor(Math.random() * wisdomQuotes.length));
  const quote = wisdomQuotes[quoteIdx];
  const xpCurrent = (user?.xp_points || 0) % 1000;
  const xpPercent = Math.min(xpCurrent / 10, 100);
  const userLevel = user?.level || 1;

  /* ── Animations ── */
  const heroFade = useRef(new Animated.Value(0)).current;
  const heroSlide = useRef(new Animated.Value(60)).current;
  const heroScale = useRef(new Animated.Value(0.92)).current;
  const cardAnims = useRef(gameModes.map(() => ({ scale: new Animated.Value(0), floatY: new Animated.Value(0) }))).current;
  const glowPulse = useRef(new Animated.Value(0)).current;
  const challengeSlide = useRef(new Animated.Value(80)).current;
  const challengeFade = useRef(new Animated.Value(0)).current;
  const wisdomFade = useRef(new Animated.Value(0)).current;
  const wisdomScale = useRef(new Animated.Value(0.95)).current;
  const catFade = useRef(new Animated.Value(0)).current;
  const statAnims = useRef([0, 1, 2].map(() => new Animated.Value(0))).current;
  const crescentRotate = useRef(new Animated.Value(0)).current;
  const starPulses = useRef([0, 1, 2, 3, 4].map(() => new Animated.Value(0))).current;
  const ringPulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // ── Cinematic entrance cascade ──
    const heroEntrance = Animated.parallel([
      Animated.timing(heroFade, { toValue: 1, duration: 900, useNativeDriver: ND }),
      Animated.spring(heroSlide, { toValue: 0, tension: 40, friction: 8, useNativeDriver: ND }),
      Animated.spring(heroScale, { toValue: 1, tension: 55, friction: 6, useNativeDriver: ND }),
    ]);

    // Stats pop-in staggered
    const statsEntrance = Animated.stagger(100, statAnims.map(a =>
      Animated.spring(a, { toValue: 1, tension: 60, friction: 7, useNativeDriver: ND })
    ));

    // Game mode cards staggered bounce with bigger effect
    const cardsEntrance = Animated.stagger(100, cardAnims.map(c =>
      Animated.spring(c.scale, { toValue: 1, tension: 50, friction: 6, useNativeDriver: ND })
    ));

    // Challenge slide up
    const challengeEntrance = Animated.parallel([
      Animated.timing(challengeFade, { toValue: 1, duration: 800, delay: 200, useNativeDriver: ND }),
      Animated.spring(challengeSlide, { toValue: 0, tension: 35, friction: 8, delay: 200, useNativeDriver: ND }),
    ]);

    // Wisdom entrance
    const wisdomEntrance = Animated.parallel([
      Animated.timing(wisdomFade, { toValue: 1, duration: 1000, useNativeDriver: ND }),
      Animated.spring(wisdomScale, { toValue: 1, tension: 40, friction: 8, useNativeDriver: ND }),
    ]);

    // Categories fade in
    const catEntrance = Animated.timing(catFade, { toValue: 1, duration: 800, useNativeDriver: ND });

    // Run cascade
    Animated.sequence([
      heroEntrance,
      Animated.parallel([statsEntrance, cardsEntrance]),
      Animated.parallel([challengeEntrance, wisdomEntrance]),
      catEntrance,
    ]).start();

    // ── Perpetual animations ──
    // Card floating
    cardAnims.forEach((c, i) => {
      Animated.loop(Animated.sequence([
        Animated.timing(c.floatY, { toValue: -8, duration: 2400 + i * 350, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
        Animated.timing(c.floatY, { toValue: 8, duration: 2400 + i * 350, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      ])).start();
    });

    // Pulsing glow
    Animated.loop(Animated.sequence([
      Animated.timing(glowPulse, { toValue: 1, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(glowPulse, { toValue: 0, duration: 2200, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ])).start();

    // Crescent slow rotation
    Animated.loop(
      Animated.timing(crescentRotate, { toValue: 1, duration: 25000, easing: Easing.linear, useNativeDriver: ND }),
    ).start();

    // Decorative star pulses
    starPulses.forEach((s, i) => {
      Animated.loop(Animated.sequence([
        Animated.timing(s, { toValue: 1, duration: 1500 + i * 400, delay: i * 300, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
        Animated.timing(s, { toValue: 0, duration: 1500 + i * 400, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      ])).start();
    });

    // Avatar ring pulse
    Animated.loop(Animated.sequence([
      Animated.timing(ringPulse, { toValue: 1, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(ringPulse, { toValue: 0, duration: 2500, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ])).start();
  }, []);

  const crescentSpin = crescentRotate.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] });
  const glowOp = glowPulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.65] });
  const ringScale = ringPulse.interpolate({ inputRange: [0, 1], outputRange: [1, 1.08] });

  const handleModePress = useCallback((modeKey: string) => {
    if (modeKey === 'duel') {
      // Navigate to Game tab's DuelSetup screen
      navigation.navigate('Game' as any, { screen: 'DuelSetup' });
    } else {
      navigation.navigate('Game');
    }
  }, [navigation]);

  return (
    <View style={styles.root}>
      <MeshGradient variant="midnight" />
      <ParticleBackground />

      {/* ── Floating lanterns ── */}
      <FloatingLantern delay={0} x={width * 0.05} size={24} />
      <FloatingLantern delay={800} x={width * 0.75} size={20} />
      <FloatingLantern delay={1600} x={width * 0.42} size={16} />

      {/* ── Decorative pulsing stars ── */}
      {starPulses.map((sp, i) => {
        const positions = [
          { top: 90, left: 30 }, { top: 140, right: 45 },
          { top: 250, left: 65 }, { top: 320, right: 30 }, { top: 180, left: width / 2 - 10 },
        ];
        const pos = positions[i];
        const op = sp.interpolate({ inputRange: [0, 1], outputRange: [0.1, 0.5] });
        const sc = sp.interpolate({ inputRange: [0, 1], outputRange: [0.8, 1.3] });
        return (
          <Animated.View key={i} pointerEvents="none" style={[{ position: 'absolute', zIndex: 0 }, pos, { opacity: op, transform: [{ scale: sc }] }]}>
            <Text style={{ fontSize: 8, color: '#C9A84C' }}>✦</Text>
          </Animated.View>
        );
      })}

      {/* ── Crescent watermark ── */}
      <Animated.View style={[styles.crescentMark, { transform: [{ rotate: crescentSpin }], opacity: 0.025 }]} pointerEvents="none">
        <Text style={styles.crescentGlyph}>☪</Text>
      </Animated.View>

      <SafeAreaView style={styles.safeArea} edges={['top']}>
        <ScrollView style={{ flex: 1 }} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>

          {/* ═══════════════════════════════════════════════
              ██  HERO HEADER
              ═══════════════════════════════════════════ */}
          <Animated.View style={[styles.heroWrap, { opacity: heroFade, transform: [{ translateY: heroSlide }, { scale: heroScale }] }]}>
            {/* Bismillah */}
            <Text style={styles.bismillah}>{theme.islamic.bismillah}</Text>
            <ShimmerLine />

            {/* Greeting + Avatar */}
            <View style={styles.heroRow}>
              <View style={{ flex: 1 }}>
                <Text style={styles.salam}>ٱلسَّلَامُ عَلَيْكُمْ</Text>
                <Text style={styles.playerName}>{user?.display_name || user?.username || t('home.traveler')}</Text>
                <Text style={styles.welcomeSub}>{t('common.welcome')}</Text>
              </View>
              <TouchableOpacity activeOpacity={0.8} onPress={() => navigation.navigate('Profile')}>
                <Animated.View style={{ transform: [{ scale: ringScale }] }}>
                  <LinearGradient colors={['#C9A84C', '#14919B', '#C9A84C']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.avatarRing}>
                    <View style={styles.avatarInner}>
                      <Text style={styles.avatarText}>
                        {(user?.display_name || user?.username || 'M').substring(0, 2).toUpperCase()}
                      </Text>
                    </View>
                  </LinearGradient>
                </Animated.View>
                {/* Online indicator dot */}
                <View style={styles.onlineDot} />
              </TouchableOpacity>
            </View>

            {/* ── Level & XP Progress ── */}
            <View style={styles.xpSection}>
              <View style={styles.levelRow}>
                <LinearGradient colors={['#C9A84C', '#E8D282']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.levelPill}>
                  <Text style={styles.levelPillText}>✦ {t('common.level')} {userLevel}</Text>
                </LinearGradient>
                <Text style={styles.xpLabel}>{xpCurrent} / 1000 XP</Text>
              </View>
              <View style={styles.xpTrack}>
                <LinearGradient
                  colors={['#14919B', '#C9A84C', '#E8D282']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={[styles.xpFill, { width: `${xpPercent}%` }]}
                />
                {/* Glow dot on the end of the bar */}
                <Animated.View style={[styles.xpDot, { left: `${Math.max(xpPercent - 1, 0)}%`, opacity: glowOp }]} />
              </View>
            </View>
          </Animated.View>

          {/* ═══════════════════════════════════════════════
              ██  STATS CARDS
              ═══════════════════════════════════════════ */}
          <View style={styles.statsRow}>
            {[
              { value: user?.xp_points || 0, label: 'XP', icon: '⭐', color: '#E8D282' },
              { value: user?.elo_rating || 1200, label: 'ELO', icon: '📊', color: '#5DADE2' },
              { value: `#${user?.rank || '--'}`, label: t('home.rank'), icon: '🏅', color: '#C9A84C' },
            ].map((stat, i) => (
              <Animated.View key={i} style={{ flex: 1, transform: [{ scale: statAnims[i] }] }}>
                <TouchableOpacity activeOpacity={0.85}>
                  <LinearGradient
                    colors={['rgba(255,255,255,0.07)', 'rgba(255,255,255,0.02)']}
                    style={styles.statCard}
                  >
                    {/* Top glow accent */}
                    <View style={[styles.statAccent, { backgroundColor: stat.color + '20' }]} />
                    <Text style={styles.statEmoji}>{stat.icon}</Text>
                    <Text style={styles.statVal}>{stat.value}</Text>
                    <Text style={[styles.statLbl, { color: stat.color }]}>{stat.label}</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </Animated.View>
            ))}
          </View>

          {/* ═══════════════════════════════════════════════
              ██  DAILY CHALLENGE — Premium Featured Card
              ═══════════════════════════════════════════ */}
          <Animated.View style={{ opacity: challengeFade, transform: [{ translateY: challengeSlide }] }}>
            <View style={styles.sectionRow}>
              <View style={styles.sectionDash} />
              <Text style={styles.sectionLabel}>✦  {t('home.dailyChallenge')}  ✦</Text>
              <View style={styles.sectionDash} />
            </View>

            <TouchableOpacity activeOpacity={0.9} onPress={() => navigation.navigate('Game')} style={styles.challengeOuter}>
              <LinearGradient
                colors={['rgba(201,168,76,0.15)', 'rgba(20,145,155,0.12)', 'rgba(12,27,42,0.7)']}
                locations={[0, 0.5, 1]}
                style={styles.challengeCard}
              >
                {/* Animated glow overlay */}
                <Animated.View style={[styles.challengeGlowOverlay, { opacity: glowOp }]} />

                {/* Corner decorations */}
                <View style={styles.challengeCornerTL}><Text style={styles.cornerGlyph}>╔</Text></View>
                <View style={styles.challengeCornerBR}><Text style={styles.cornerGlyph}>╝</Text></View>

                <View style={styles.challengeTopRow}>
                  <LinearGradient colors={['#C9A84C', '#E8D282']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.challengeBadge}>
                    <Text style={styles.challengeBadgeText}>✦ {t('home.dailyChallenge')} ✦</Text>
                  </LinearGradient>
                  <View style={styles.xpBubble}>
                    <Text style={styles.xpBubbleText}>2x XP</Text>
                  </View>
                </View>

                {/* Big icon + Title */}
                <View style={styles.challengeHero}>
                  <View style={styles.challengeIconWrap}>
                    <Animated.View style={{ transform: [{ scale: ringScale }] }}>
                      <Text style={styles.challengeBigIcon}>🕌</Text>
                    </Animated.View>
                  </View>
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <Text style={styles.challengeTitle}>{t('home.goldenAge')}</Text>
                    <Text style={styles.challengeDesc}>{t('home.goldenAgeDesc')}</Text>
                  </View>
                </View>

                {/* CTA Button */}
                <LinearGradient
                  colors={['#C9A84C', '#14919B']}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                  style={styles.challengeBtn}
                >
                  <Text style={styles.challengeBtnText}>✦  {t('home.startChallenge')}  ✦</Text>
                </LinearGradient>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>

          {/* ═══════════════════════════════════════════════
              ██  GAME MODES
              ═══════════════════════════════════════════ */}
          <View style={styles.sectionRow}>
            <View style={styles.sectionDash} />
            <Text style={styles.sectionLabel}>✦  {t('home.gameModes')}  ✦</Text>
            <View style={styles.sectionDash} />
          </View>

          <View style={styles.modesGrid}>
            {gameModes.map((mode, i) => (
              <TouchableOpacity key={mode.key} activeOpacity={0.85} style={styles.modeWrapper} onPress={() => handleModePress(mode.key)}>
                <Animated.View style={{ transform: [{ translateY: cardAnims[i].floatY }, { scale: cardAnims[i].scale }] }}>
                  <LinearGradient
                    colors={['rgba(255,255,255,0.08)', 'rgba(255,255,255,0.02)']}
                    style={styles.modeCard}
                  >
                    {/* Top colored glow strip */}
                    <LinearGradient colors={[...mode.colors]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.modeTopStrip} />

                    {/* Triple ring icon */}
                    <View style={[styles.modeRing3, { borderColor: mode.glow + '12' }]}>
                      <View style={[styles.modeRing2, { borderColor: mode.glow + '25' }]}>
                        <View style={[styles.modeRing1, { backgroundColor: mode.glow + '18' }]}>
                          <Text style={styles.modeIcon}>{mode.icon}</Text>
                        </View>
                      </View>
                    </View>

                    <Text style={styles.modeTitle}>{t(`game.${mode.label}`)}</Text>
                    <Text style={styles.modeDesc}>{t(mode.desc)}</Text>

                    {/* Bottom accent bar */}
                    <LinearGradient colors={[...mode.colors]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.modeBottomBar} />
                  </LinearGradient>
                </Animated.View>
              </TouchableOpacity>
            ))}
          </View>

          {/* ═══════════════════════════════════════════════
              ██  WISDOM CARD
              ═══════════════════════════════════════════ */}
          <Animated.View style={{ opacity: wisdomFade, transform: [{ scale: wisdomScale }] }}>
            <View style={styles.wisdomOuter}>
              <LinearGradient
                colors={['rgba(201,168,76,0.08)', 'rgba(20,145,155,0.06)', 'rgba(12,27,42,0.6)']}
                locations={[0, 0.4, 1]}
                style={styles.wisdomCard}
              >
                {/* Decorative top pattern */}
                <View style={styles.wisdomTopDeco}>
                  <View style={styles.wisdomDecoLine} />
                  <Text style={styles.wisdomBismillah}>﷽</Text>
                  <View style={styles.wisdomDecoLine} />
                </View>

                <View style={styles.wisdomQuoteBox}>
                  <Text style={styles.wisdomOpenQ}>﴾</Text>
                  <Text style={styles.wisdomQuoteText}>
                    {lang === 'ar' ? quote.text : lang === 'fr' ? quote.textFr : quote.textEn}
                  </Text>
                  <Text style={styles.wisdomCloseQ}>﴿</Text>
                </View>

                <Text style={styles.wisdomAuthor}>
                  {lang === 'ar' ? quote.author : lang === 'fr' ? quote.authorFr : quote.authorEn}
                </Text>

                {/* Bottom ornament */}
                <View style={styles.wisdomBottomDeco}>
                  <View style={styles.wisdomDecoLine} />
                  <Text style={styles.wisdomStar}>◆ ✦ ◆</Text>
                  <View style={styles.wisdomDecoLine} />
                </View>
              </LinearGradient>
            </View>
          </Animated.View>

          {/* ═══════════════════════════════════════════════
              ██  CATEGORIES CAROUSEL
              ═══════════════════════════════════════════ */}
          <Animated.View style={{ opacity: catFade }}>
            <View style={styles.sectionRow}>
              <View style={styles.sectionDash} />
              <Text style={styles.sectionLabel}>✦  {t('home.categories')}  ✦</Text>
              <View style={styles.sectionDash} />
            </View>

            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
              {categories.map((cat) => (
                <TouchableOpacity key={cat.key} activeOpacity={0.8} onPress={() => navigation.navigate('Game')}>
                  <LinearGradient colors={[cat.bgFrom + '30', cat.bgTo + '15']} style={styles.catCard}>
                    <View style={[styles.catIconCircle, { backgroundColor: cat.color + '20', borderColor: cat.color + '40' }]}>
                      <Text style={styles.catIcon}>{cat.icon}</Text>
                    </View>
                    <Text style={[styles.catLabel, { color: cat.color }]}>{t(`categories.${cat.key}`)}</Text>
                    <View style={[styles.catDot, { backgroundColor: cat.color }]} />
                  </LinearGradient>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </Animated.View>

          <View style={{ height: 50 }} />
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ██  STYLES
   ═══════════════════════════════════════════════════════════ */
const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#050E1A' },
  safeArea: { flex: 1 },
  scrollContent: { paddingBottom: 20 },

  /* ── Watermark ── */
  crescentMark: { position: 'absolute', top: height * 0.12, right: -width * 0.15, zIndex: 0 },
  crescentGlyph: { fontSize: width * 0.7, color: '#fff' },

  /* ── Shimmer ── */
  shimmerContainer: { alignSelf: 'center', width: width * 0.5, height: 2, overflow: 'hidden', marginVertical: 10, borderRadius: 1 },
  shimmerTrack: { position: 'absolute', width: '100%', height: 2, backgroundColor: 'rgba(201,168,76,0.1)', borderRadius: 1 },
  shimmerHighlight: { position: 'absolute', height: 2, width: 80 },

  /* ── Hero ── */
  heroWrap: { paddingHorizontal: 20, paddingTop: 10, marginBottom: 16 },
  bismillah: { fontSize: 14, color: '#E8D28280', textAlign: 'center', marginBottom: 0, letterSpacing: 1 },
  heroRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  salam: { fontSize: 24, color: '#E8D282', fontWeight: '300', letterSpacing: 1.5, textShadowColor: 'rgba(201,168,76,0.3)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12 },
  playerName: { fontSize: 30, fontWeight: '900', color: '#fff', marginTop: 4, textShadowColor: 'rgba(0,0,0,0.6)', textShadowOffset: { width: 0, height: 3 }, textShadowRadius: 16 },
  welcomeSub: { fontSize: 11, color: 'rgba(255,255,255,0.4)', fontWeight: '700', letterSpacing: 2, textTransform: 'uppercase', marginTop: 3 },
  avatarRing: { width: 62, height: 62, borderRadius: 31, justifyContent: 'center', alignItems: 'center', padding: 3, ...Platform.select({ ios: { shadowColor: '#C9A84C', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 14 }, android: { elevation: 10 } }) },
  avatarInner: { width: 54, height: 54, borderRadius: 27, backgroundColor: '#0C1B2A', justifyContent: 'center', alignItems: 'center', borderWidth: 2, borderColor: 'rgba(201,168,76,0.25)' },
  avatarText: { fontSize: 19, fontWeight: '900', color: '#E8D282' },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: '#1ABC9C', borderWidth: 2.5, borderColor: '#0C1B2A' },

  /* ── XP / Level ── */
  xpSection: { marginTop: 18 },
  levelRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  levelPill: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 12 },
  levelPillText: { fontSize: 11, fontWeight: '900', color: '#0C1B2A', letterSpacing: 1.2 },
  xpLabel: { fontSize: 11, fontWeight: '800', color: 'rgba(255,255,255,0.35)', letterSpacing: 0.8 },
  xpTrack: { height: 8, backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 4, overflow: 'visible', position: 'relative' },
  xpFill: { height: '100%', borderRadius: 4 },
  xpDot: { position: 'absolute', top: -3, width: 14, height: 14, borderRadius: 7, backgroundColor: '#E8D282', borderWidth: 2.5, borderColor: '#0C1B2A' },

  /* ── Stats ── */
  statsRow: { flexDirection: 'row', marginHorizontal: 16, marginBottom: 22, gap: 10 },
  statCard: {
    borderRadius: 18, paddingVertical: 16, paddingHorizontal: 10, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(201,168,76,0.12)', overflow: 'hidden',
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 12 }, android: { elevation: 6 } }),
  },
  statAccent: { position: 'absolute', top: 0, left: 0, right: 0, height: 3, borderRadius: 2 },
  statEmoji: { fontSize: 22, marginBottom: 6 },
  statVal: { fontSize: 20, fontWeight: '900', color: '#fff', letterSpacing: 0.5, textShadowColor: 'rgba(0,0,0,0.4)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  statLbl: { fontSize: 10, fontWeight: '900', letterSpacing: 1.5, marginTop: 3, textTransform: 'uppercase' },

  /* ── Section Headers ── */
  sectionRow: { flexDirection: 'row', alignItems: 'center', marginHorizontal: 20, marginBottom: 16, marginTop: 6 },
  sectionDash: { flex: 1, height: 1, backgroundColor: 'rgba(201,168,76,0.18)' },
  sectionLabel: { fontSize: 11, fontWeight: '900', color: '#C9A84C', letterSpacing: 3, marginHorizontal: 14 },

  /* ── Daily Challenge ── */
  challengeOuter: { marginHorizontal: 16, marginBottom: 24 },
  challengeCard: {
    borderRadius: 24, padding: 22, borderWidth: 1.5, borderColor: 'rgba(201,168,76,0.25)', overflow: 'hidden',
    ...Platform.select({ ios: { shadowColor: '#C9A84C', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.2, shadowRadius: 20 }, android: { elevation: 10 } }),
  },
  challengeGlowOverlay: { ...StyleSheet.absoluteFillObject, backgroundColor: 'rgba(201,168,76,0.04)', borderRadius: 24 },
  challengeCornerTL: { position: 'absolute', top: 8, left: 10 },
  challengeCornerBR: { position: 'absolute', bottom: 8, right: 10 },
  cornerGlyph: { fontSize: 16, color: 'rgba(201,168,76,0.2)' },
  challengeTopRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 },
  challengeBadge: { paddingHorizontal: 14, paddingVertical: 6, borderRadius: 12 },
  challengeBadgeText: { color: '#0C1B2A', fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
  xpBubble: { backgroundColor: '#14919B', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 10, ...Platform.select({ ios: { shadowColor: '#14919B', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.5, shadowRadius: 8 }, android: { elevation: 5 } }) },
  xpBubbleText: { color: '#fff', fontSize: 12, fontWeight: '900', letterSpacing: 0.5 },
  challengeHero: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  challengeIconWrap: { width: 60, height: 60, borderRadius: 30, backgroundColor: 'rgba(201,168,76,0.1)', borderWidth: 1.5, borderColor: 'rgba(201,168,76,0.2)', justifyContent: 'center', alignItems: 'center' },
  challengeBigIcon: { fontSize: 30 },
  challengeTitle: { fontSize: 20, fontWeight: '900', color: '#E8D282', marginBottom: 4, textShadowColor: 'rgba(201,168,76,0.3)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 10 },
  challengeDesc: { fontSize: 13, color: 'rgba(255,255,255,0.55)', lineHeight: 20 },
  challengeBtn: { paddingVertical: 15, borderRadius: 16, alignItems: 'center', ...Platform.select({ ios: { shadowColor: '#C9A84C', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 12 }, android: { elevation: 8 } }) },
  challengeBtnText: { color: '#0C1B2A', fontSize: 14, fontWeight: '900', letterSpacing: 2 },

  /* ── Game Modes ── */
  modesGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 14, justifyContent: 'space-between', marginBottom: 10 },
  modeWrapper: { width: CARD_W, marginBottom: 14 },
  modeCard: {
    borderRadius: 22, paddingVertical: 20, paddingHorizontal: 12, alignItems: 'center',
    borderWidth: 1, borderColor: 'rgba(201,168,76,0.1)', overflow: 'hidden',
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.25, shadowRadius: 16 }, android: { elevation: 8 } }),
  },
  modeTopStrip: { position: 'absolute', top: 0, left: 0, right: 0, height: 3 },
  modeRing3: { width: 80, height: 80, borderRadius: 40, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  modeRing2: { width: 66, height: 66, borderRadius: 33, borderWidth: 1.5, justifyContent: 'center', alignItems: 'center' },
  modeRing1: { width: 52, height: 52, borderRadius: 26, justifyContent: 'center', alignItems: 'center' },
  modeIcon: { fontSize: 28 },
  modeTitle: { fontSize: 14, fontWeight: '900', color: '#fff', letterSpacing: 0.5, marginBottom: 3 },
  modeDesc: { fontSize: 10, color: 'rgba(255,255,255,0.4)', letterSpacing: 0.3, textAlign: 'center' },
  modeBottomBar: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 3 },

  /* ── Wisdom ── */
  wisdomOuter: { marginHorizontal: 16, marginBottom: 24, marginTop: 6 },
  wisdomCard: {
    borderRadius: 24, padding: 24, borderWidth: 1, borderColor: 'rgba(201,168,76,0.12)', overflow: 'hidden',
    ...Platform.select({ ios: { shadowColor: '#14919B', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 16 }, android: { elevation: 6 } }),
  },
  wisdomTopDeco: { flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
  wisdomDecoLine: { flex: 1, height: 1, backgroundColor: 'rgba(201,168,76,0.15)' },
  wisdomBismillah: { fontSize: 20, color: 'rgba(201,168,76,0.4)', marginHorizontal: 12 },
  wisdomQuoteBox: { alignItems: 'center', paddingHorizontal: 8, marginBottom: 10 },
  wisdomOpenQ: { fontSize: 28, color: '#C9A84C', lineHeight: 32 },
  wisdomQuoteText: { fontSize: 17, fontWeight: '600', color: '#fff', lineHeight: 28, textAlign: 'center', fontStyle: 'italic', marginVertical: 6, textShadowColor: 'rgba(0,0,0,0.3)', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  wisdomCloseQ: { fontSize: 28, color: '#C9A84C', lineHeight: 32 },
  wisdomAuthor: { fontSize: 13, color: '#C9A84C', textAlign: 'right', fontWeight: '800', letterSpacing: 0.5 },
  wisdomBottomDeco: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  wisdomStar: { marginHorizontal: 12, fontSize: 11, color: 'rgba(201,168,76,0.4)', letterSpacing: 3 },

  /* ── Categories ── */
  catScroll: { paddingHorizontal: 16, gap: 12, paddingBottom: 4 },
  catCard: {
    borderRadius: 18, padding: 16, alignItems: 'center', minWidth: 100,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)',
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 8 }, android: { elevation: 4 } }),
  },
  catIconCircle: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center', borderWidth: 1.5, marginBottom: 8 },
  catIcon: { fontSize: 22 },
  catLabel: { fontSize: 11, fontWeight: '900', letterSpacing: 0.5 },
  catDot: { width: 5, height: 5, borderRadius: 2.5, marginTop: 8, opacity: 0.5 },
});
