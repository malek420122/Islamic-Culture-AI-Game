import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, StyleSheet, ScrollView, Animated, TouchableOpacity,
  Platform, Easing, TextInput, Dimensions, Share,
} from 'react-native';
import { Text } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { useDispatch } from 'react-redux';
import { setSession, setStatus } from '../store/slices/gameSlice';
import { AppDispatch } from '../store';
import { theme } from '../theme';
import { MeshGradient } from '../components/MeshGradient';
import { ParticleBackground } from '../components/ParticleBackground';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { GameStackParamList } from '../types';

type NavProp = NativeStackNavigationProp<GameStackParamList, 'DuelSetup'>;
interface Props { navigation: NavProp; }

const { width: W } = Dimensions.get('window');
const ND = Platform.OS !== 'web';

const categories = [
  { key: 'history', icon: '📜', color: '#14919B' },
  { key: 'prophets', icon: '🕊️', color: '#C9A84C' },
  { key: 'heritage', icon: '🏛️', color: '#A569BD' },
  { key: 'sciences', icon: '🔬', color: '#2C6E9F' },
  { key: 'geography', icon: '🌍', color: '#1ABC9C' },
] as const;

const difficulties = ['easy', 'medium', 'hard', 'expert'] as const;

const BOT_NAMES = [
  'Al-Khwarizmi 🤖', 'Ibn Sina 🤖', 'Al-Biruni 🤖',
  'Ibn Rushd 🤖', 'Al-Farabi 🤖', 'Al-Razi 🤖',
];

function generateRoomCode(): string {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
  return code;
}

/* ═══════════════════════════════════════════════════════════════
   ██  DUEL SETUP SCREEN
   ═══════════════════════════════════════════════════════════ */
export default function DuelSetupScreen({ navigation }: Props): React.JSX.Element {
  const { t } = useTranslation();
  const dispatch = useDispatch<AppDispatch>();

  const [tab, setTab] = useState<'bot' | 'create' | 'join'>('bot');
  const [selectedCategory, setSelectedCategory] = useState('history');
  const [selectedDifficulty, setSelectedDifficulty] = useState('medium');
  const [roomCode, setRoomCode] = useState('');
  const [generatedCode, setGeneratedCode] = useState('');
  const [waitingForPlayer, setWaitingForPlayer] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(40)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const swordsAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, { toValue: 1, duration: 700, useNativeDriver: ND }),
      Animated.spring(slideAnim, { toValue: 0, tension: 50, friction: 8, useNativeDriver: ND }),
    ]).start();

    Animated.loop(Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(pulseAnim, { toValue: 0, duration: 1800, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ])).start();

    Animated.loop(Animated.sequence([
      Animated.timing(swordsAnim, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
      Animated.timing(swordsAnim, { toValue: 0, duration: 2400, easing: Easing.inOut(Easing.sin), useNativeDriver: ND }),
    ])).start();
  }, []);

  const glowOp = pulseAnim.interpolate({ inputRange: [0, 1], outputRange: [0.4, 0.9] });
  const swordsScale = swordsAnim.interpolate({ inputRange: [0, 1], outputRange: [1, 1.12] });

  const botName = useRef(BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)]).current;

  const handleStartBot = useCallback(() => {
    dispatch(setSession({
      id: Date.now().toString(),
      mode: 'duel',
      category: selectedCategory,
      difficulty: selectedDifficulty,
      totalQuestions: 10,
      currentQuestionIndex: 0,
    }));
    dispatch(setStatus('playing'));
    navigation.navigate('Quiz', { sessionId: Date.now().toString(), opponentName: botName });
  }, [dispatch, navigation, selectedCategory, selectedDifficulty, botName]);

  const handleCreateRoom = useCallback(() => {
    const code = generateRoomCode();
    setGeneratedCode(code);
    setWaitingForPlayer(true);
    // In real implementation, this would connect to socket and create a room
  }, []);

  const handleShareCode = useCallback(async () => {
    if (!generatedCode) return;
    try {
      await Share.share({
        message: `${t('duel.joinMessage')}: ${generatedCode}`,
      });
    } catch (_) {}
  }, [generatedCode, t]);

  const handleJoinRoom = useCallback(() => {
    if (roomCode.length < 4) return;
    // In real implementation, this would connect to socket and join the room
    // For now, show a brief message
  }, [roomCode]);

  return (
    <View style={s.root}>
      <MeshGradient variant="midnight" />
      <ParticleBackground />

      <SafeAreaView style={{ flex: 1 }} edges={['top']}>
        {/* ── Header ── */}
        <LinearGradient
          colors={['rgba(201,168,76,0.20)', 'rgba(12,27,42,0.95)']}
          style={s.header}
        >
          <TouchableOpacity onPress={() => navigation.goBack()} style={s.backBtn}>
            <Text style={s.backText}>←</Text>
          </TouchableOpacity>
          <Animated.View style={{ transform: [{ scale: swordsScale }] }}>
            <Text style={s.headerIcon}>⚔️</Text>
          </Animated.View>
          <Text style={s.headerTitle}>{t('duel.title')}</Text>
          <Text style={s.headerSub}>{t('duel.subtitle')}</Text>
        </LinearGradient>

        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={s.scroll}>
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* ── Tab Selector ── */}
            <View style={s.tabRow}>
              {(['bot', 'create', 'join'] as const).map((key) => {
                const icons = { bot: '🤖', create: '📡', join: '🔑' };
                const labels = { bot: t('duel.vsBot'), create: t('duel.createRoom'), join: t('duel.joinRoom') };
                const isActive = tab === key;
                return (
                  <TouchableOpacity key={key} activeOpacity={0.8} onPress={() => { setTab(key); setWaitingForPlayer(false); }} style={{ flex: 1 }}>
                    <LinearGradient
                      colors={isActive ? ['#C9A84C', '#14919B'] : ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                      style={[s.tab, isActive && s.tabActive]}
                    >
                      <Text style={s.tabIcon}>{icons[key]}</Text>
                      <Text style={[s.tabLabel, isActive && s.tabLabelActive]}>{labels[key]}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* ═══════════════════════════════════════════
                ██  VS BOT TAB
                ═══════════════════════════════════════ */}
            {tab === 'bot' && (
              <View>
                {/* Bot preview card */}
                <LinearGradient colors={['rgba(201,168,76,0.12)', 'rgba(20,145,155,0.08)', 'rgba(5,14,26,0.7)']} style={s.botCard}>
                  <View style={s.botVsRow}>
                    <View style={s.botAvatar}>
                      <LinearGradient colors={['#14919B', '#0AD4E6']} style={s.botAvatarGrad}>
                        <Text style={s.botAvatarText}>👤</Text>
                      </LinearGradient>
                      <Text style={s.botAvatarLabel}>{t('duel.you')}</Text>
                    </View>

                    <Animated.View style={{ opacity: glowOp }}>
                      <Text style={s.vsText}>VS</Text>
                    </Animated.View>

                    <View style={s.botAvatar}>
                      <LinearGradient colors={['#C9A84C', '#E8D282']} style={s.botAvatarGrad}>
                        <Text style={s.botAvatarText}>🤖</Text>
                      </LinearGradient>
                      <Text style={s.botAvatarLabel}>{botName.replace(' 🤖', '')}</Text>
                    </View>
                  </View>

                  <View style={s.botDiffRow}>
                    <Text style={s.botDiffLabel}>🧠 {t('duel.botDifficulty')}</Text>
                    <Text style={s.botDiffVal}>{t(`difficulty.${selectedDifficulty}`)}</Text>
                  </View>
                </LinearGradient>

                {/* Category Selection */}
                <Text style={s.sectionTitle}>✦  {t('duel.chooseCategory')}  ✦</Text>
                <View style={s.catGrid}>
                  {categories.map((cat) => {
                    const isActive = selectedCategory === cat.key;
                    return (
                      <TouchableOpacity key={cat.key} activeOpacity={0.8} onPress={() => setSelectedCategory(cat.key)} style={{ width: (W - 56) / 3 }}>
                        <LinearGradient
                          colors={isActive ? [cat.color + '40', cat.color + '15'] : ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
                          style={[s.catChip, isActive && { borderColor: cat.color + '60' }]}
                        >
                          <Text style={s.catChipIcon}>{cat.icon}</Text>
                          <Text style={[s.catChipText, isActive && { color: cat.color }]}>{t(`categories.${cat.key}`)}</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Difficulty Selection */}
                <Text style={s.sectionTitle}>✦  {t('duel.chooseDifficulty')}  ✦</Text>
                <View style={s.diffRow}>
                  {difficulties.map((diff) => {
                    const isActive = selectedDifficulty === diff;
                    const colors: Record<string, string> = { easy: '#1ABC9C', medium: '#14919B', hard: '#C9A84C', expert: '#E74C3C' };
                    return (
                      <TouchableOpacity key={diff} activeOpacity={0.8} onPress={() => setSelectedDifficulty(diff)} style={{ flex: 1 }}>
                        <LinearGradient
                          colors={isActive ? [colors[diff] + '40', colors[diff] + '15'] : ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
                          style={[s.diffChip, isActive && { borderColor: colors[diff] + '60' }]}
                        >
                          <Text style={[s.diffChipText, isActive && { color: colors[diff], fontWeight: '900' }]}>{t(`difficulty.${diff}`)}</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    );
                  })}
                </View>

                {/* Start Button */}
                <TouchableOpacity activeOpacity={0.85} onPress={handleStartBot}>
                  <Animated.View style={{ opacity: glowOp.interpolate({ inputRange: [0.4, 0.9], outputRange: [0.85, 1] }) }}>
                    <LinearGradient colors={['#C9A84C', '#14919B']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.startBtn}>
                      <Text style={s.startBtnText}>⚔️  {t('duel.startDuel')}  ⚔️</Text>
                    </LinearGradient>
                  </Animated.View>
                </TouchableOpacity>
              </View>
            )}

            {/* ═══════════════════════════════════════════
                ██  CREATE ROOM TAB
                ═══════════════════════════════════════ */}
            {tab === 'create' && (
              <View>
                <LinearGradient colors={['rgba(20,145,155,0.12)', 'rgba(5,14,26,0.7)']} style={s.roomCard}>
                  {!waitingForPlayer ? (
                    <View style={{ alignItems: 'center' }}>
                      <Text style={s.roomIcon}>📡</Text>
                      <Text style={s.roomTitle}>{t('duel.createRoomDesc')}</Text>

                      {/* Category & Difficulty (same as bot) */}
                      <Text style={[s.sectionTitle, { marginTop: 20 }]}>✦  {t('duel.chooseCategory')}  ✦</Text>
                      <View style={[s.catGrid, { paddingHorizontal: 0 }]}>
                        {categories.map((cat) => {
                          const isActive = selectedCategory === cat.key;
                          return (
                            <TouchableOpacity key={cat.key} activeOpacity={0.8} onPress={() => setSelectedCategory(cat.key)} style={{ width: (W - 80) / 3 }}>
                              <LinearGradient
                                colors={isActive ? [cat.color + '40', cat.color + '15'] : ['rgba(255,255,255,0.05)', 'rgba(255,255,255,0.02)']}
                                style={[s.catChip, isActive && { borderColor: cat.color + '60' }]}
                              >
                                <Text style={s.catChipIcon}>{cat.icon}</Text>
                                <Text style={[s.catChipText, isActive && { color: cat.color }]}>{t(`categories.${cat.key}`)}</Text>
                              </LinearGradient>
                            </TouchableOpacity>
                          );
                        })}
                      </View>

                      <TouchableOpacity activeOpacity={0.85} onPress={handleCreateRoom} style={{ alignSelf: 'stretch' }}>
                        <LinearGradient colors={['#14919B', '#0AD4E6']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.createBtn}>
                          <Text style={s.createBtnText}>📡  {t('duel.generateCode')}</Text>
                        </LinearGradient>
                      </TouchableOpacity>
                    </View>
                  ) : (
                    <View style={{ alignItems: 'center' }}>
                      <Text style={s.roomIcon}>⏳</Text>
                      <Text style={s.waitingTitle}>{t('duel.waitingForPlayer')}</Text>

                      {/* Room Code Display */}
                      <View style={s.codeBox}>
                        <Text style={s.codeLabel}>{t('duel.roomCode')}</Text>
                        <Text style={s.codeText}>{generatedCode}</Text>
                      </View>

                      <Text style={s.shareHint}>{t('duel.shareHint')}</Text>

                      <TouchableOpacity activeOpacity={0.85} onPress={handleShareCode} style={{ alignSelf: 'stretch' }}>
                        <LinearGradient colors={['#C9A84C', '#E8D282']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.shareBtn}>
                          <Text style={s.shareBtnText}>📤  {t('duel.shareCode')}</Text>
                        </LinearGradient>
                      </TouchableOpacity>

                      {/* Animated waiting dots */}
                      <Animated.View style={{ marginTop: 20, opacity: glowOp }}>
                        <Text style={s.waitingDots}>● ● ●</Text>
                      </Animated.View>
                    </View>
                  )}
                </LinearGradient>
              </View>
            )}

            {/* ═══════════════════════════════════════════
                ██  JOIN ROOM TAB
                ═══════════════════════════════════════ */}
            {tab === 'join' && (
              <View>
                <LinearGradient colors={['rgba(201,168,76,0.12)', 'rgba(5,14,26,0.7)']} style={s.roomCard}>
                  <Text style={s.roomIcon}>🔑</Text>
                  <Text style={s.roomTitle}>{t('duel.joinRoomDesc')}</Text>

                  <Text style={s.inputLabel}>{t('duel.enterCode')}</Text>
                  <TextInput
                    style={s.codeInput}
                    value={roomCode}
                    onChangeText={(text) => setRoomCode(text.toUpperCase().slice(0, 6))}
                    placeholder="ABC123"
                    placeholderTextColor="rgba(255,255,255,0.2)"
                    autoCapitalize="characters"
                    maxLength={6}
                    textAlign="center"
                  />

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={handleJoinRoom}
                    disabled={roomCode.length < 4}
                  >
                    <LinearGradient
                      colors={roomCode.length >= 4 ? ['#C9A84C', '#14919B'] : ['rgba(60,60,60,0.5)', 'rgba(40,40,40,0.5)']}
                      start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }}
                      style={[s.joinBtn, roomCode.length < 4 && { opacity: 0.5 }]}
                    >
                      <Text style={s.joinBtnText}>🔑  {t('duel.joinGame')}</Text>
                    </LinearGradient>
                  </TouchableOpacity>
                </LinearGradient>
              </View>
            )}

          </Animated.View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

/* ═══════════════════════════════════════════════════════════════
   ██  STYLES
   ═══════════════════════════════════════════════════════════ */
const SHADOW = Platform.select({
  ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.2, shadowRadius: 12 },
  android: { elevation: 8 },
  default: {},
})!;

const SHADOW_GOLD = Platform.select({
  ios: { shadowColor: '#C9A84C', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.3, shadowRadius: 14 },
  android: { elevation: 10 },
  default: {},
})!;

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#050E1A' },
  scroll: { paddingBottom: 40 },

  /* ── Header ── */
  header: { alignItems: 'center', paddingTop: 10, paddingBottom: 22, borderBottomWidth: 1, borderBottomColor: 'rgba(201,168,76,0.15)' },
  backBtn: { position: 'absolute', top: 10, left: 16, zIndex: 10, padding: 8 },
  backText: { fontSize: 22, color: '#C9A84C', fontWeight: '700' },
  headerIcon: { fontSize: 42, marginBottom: 6 },
  headerTitle: { fontSize: 26, fontWeight: '900', color: '#E8D282', letterSpacing: 1, textShadowColor: 'rgba(201,168,76,0.3)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 12 },
  headerSub: { fontSize: 12, color: 'rgba(255,255,255,0.4)', fontWeight: '700', letterSpacing: 2, marginTop: 4, textTransform: 'uppercase' },

  /* ── Tabs ── */
  tabRow: { flexDirection: 'row', marginHorizontal: 16, marginTop: 18, marginBottom: 20, gap: 8 },
  tab: { borderRadius: 16, paddingVertical: 12, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', ...SHADOW },
  tabActive: { borderColor: 'rgba(201,168,76,0.3)', ...SHADOW_GOLD },
  tabIcon: { fontSize: 22, marginBottom: 4 },
  tabLabel: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.5)', letterSpacing: 0.5, textAlign: 'center' },
  tabLabelActive: { color: '#0C1B2A', fontWeight: '900' },

  /* ── Bot Card ── */
  botCard: { marginHorizontal: 16, borderRadius: 22, padding: 24, borderWidth: 1, borderColor: 'rgba(201,168,76,0.15)', marginBottom: 20, ...SHADOW },
  botVsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-around', marginBottom: 20 },
  botAvatar: { alignItems: 'center' },
  botAvatarGrad: { width: 64, height: 64, borderRadius: 32, justifyContent: 'center', alignItems: 'center', ...SHADOW },
  botAvatarText: { fontSize: 28 },
  botAvatarLabel: { fontSize: 12, fontWeight: '900', color: '#fff', marginTop: 8, letterSpacing: 0.5, textAlign: 'center', maxWidth: 90 },
  vsText: { fontSize: 28, fontWeight: '900', color: '#C9A84C', textShadowColor: 'rgba(201,168,76,0.5)', textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 14 },
  botDiffRow: { flexDirection: 'row', justifyContent: 'space-between', backgroundColor: 'rgba(255,255,255,0.04)', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  botDiffLabel: { fontSize: 13, color: 'rgba(255,255,255,0.5)', fontWeight: '700' },
  botDiffVal: { fontSize: 13, color: '#E8D282', fontWeight: '900' },

  /* ── Section Title ── */
  sectionTitle: { fontSize: 12, fontWeight: '900', color: '#C9A84C', letterSpacing: 2.5, textAlign: 'center', marginBottom: 14, marginTop: 8 },

  /* ── Category Grid ── */
  catGrid: { flexDirection: 'row', flexWrap: 'wrap', paddingHorizontal: 16, gap: 10, marginBottom: 16, justifyContent: 'center' },
  catChip: { borderRadius: 14, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)', ...SHADOW },
  catChipIcon: { fontSize: 20, marginBottom: 4 },
  catChipText: { fontSize: 10, fontWeight: '800', color: 'rgba(255,255,255,0.5)', textAlign: 'center' },

  /* ── Difficulty ── */
  diffRow: { flexDirection: 'row', marginHorizontal: 16, gap: 8, marginBottom: 24 },
  diffChip: { borderRadius: 12, paddingVertical: 10, alignItems: 'center', borderWidth: 1, borderColor: 'rgba(255,255,255,0.06)' },
  diffChipText: { fontSize: 12, fontWeight: '700', color: 'rgba(255,255,255,0.45)' },

  /* ── Start Button ── */
  startBtn: { marginHorizontal: 16, borderRadius: 18, paddingVertical: 18, alignItems: 'center', ...SHADOW_GOLD },
  startBtnText: { fontSize: 16, fontWeight: '900', color: '#0C1B2A', letterSpacing: 2 },

  /* ── Room Cards ── */
  roomCard: { marginHorizontal: 16, borderRadius: 22, padding: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)', ...SHADOW },
  roomIcon: { fontSize: 48, marginBottom: 12, textAlign: 'center' },
  roomTitle: { fontSize: 15, fontWeight: '700', color: 'rgba(255,255,255,0.6)', textAlign: 'center', lineHeight: 22, marginBottom: 6 },

  /* ── Create Room ── */
  createBtn: { borderRadius: 16, paddingVertical: 16, alignItems: 'center', marginTop: 16, ...SHADOW },
  createBtnText: { fontSize: 14, fontWeight: '900', color: '#fff', letterSpacing: 1.5 },

  /* ── Waiting ── */
  waitingTitle: { fontSize: 17, fontWeight: '900', color: '#E8D282', textAlign: 'center', marginBottom: 20 },
  codeBox: { backgroundColor: 'rgba(201,168,76,0.08)', borderRadius: 16, padding: 20, borderWidth: 2, borderColor: 'rgba(201,168,76,0.25)', alignSelf: 'stretch', alignItems: 'center', marginBottom: 14, borderStyle: 'dashed' },
  codeLabel: { fontSize: 10, fontWeight: '900', color: 'rgba(255,255,255,0.35)', letterSpacing: 2, marginBottom: 8 },
  codeText: { fontSize: 36, fontWeight: '900', color: '#E8D282', letterSpacing: 8 },
  shareHint: { fontSize: 12, color: 'rgba(255,255,255,0.35)', textAlign: 'center', marginBottom: 14 },
  shareBtn: { borderRadius: 16, paddingVertical: 14, alignItems: 'center', ...SHADOW_GOLD },
  shareBtnText: { fontSize: 14, fontWeight: '900', color: '#0C1B2A', letterSpacing: 1 },
  waitingDots: { fontSize: 18, color: '#C9A84C', letterSpacing: 8, textAlign: 'center' },

  /* ── Join Room ── */
  inputLabel: { fontSize: 11, fontWeight: '900', color: 'rgba(255,255,255,0.35)', letterSpacing: 2, marginBottom: 10, marginTop: 16, textAlign: 'center' },
  codeInput: {
    backgroundColor: 'rgba(255,255,255,0.06)', borderRadius: 16, paddingVertical: 16, paddingHorizontal: 20,
    fontSize: 28, fontWeight: '900', color: '#E8D282', letterSpacing: 8,
    borderWidth: 2, borderColor: 'rgba(201,168,76,0.15)', marginBottom: 20, textAlign: 'center',
  },
  joinBtn: { borderRadius: 16, paddingVertical: 16, alignItems: 'center', ...SHADOW_GOLD },
  joinBtnText: { fontSize: 14, fontWeight: '900', color: '#0C1B2A', letterSpacing: 1.5 },
});
