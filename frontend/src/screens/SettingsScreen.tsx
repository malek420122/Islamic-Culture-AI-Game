import React, { useRef, useEffect } from 'react';
import { View, StyleSheet, ScrollView, Animated, TouchableOpacity, Platform } from 'react-native';
import { Text, Switch } from 'react-native-paper';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTranslation } from 'react-i18next';
import { theme } from '../theme';
import { MeshGradient } from '../components/MeshGradient';
import { GoldDivider } from '../components/IslamicPatterns';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { GameStackParamList } from '../types';

type SettingsScreenNavigationProp = NativeStackNavigationProp<GameStackParamList, 'Settings'>;

interface Props {
  navigation: SettingsScreenNavigationProp;
}

export default function SettingsScreen({ navigation }: Props): React.JSX.Element {
  const { t, i18n } = useTranslation();

  const [notificationsEnabled, setNotificationsEnabled] = React.useState(true);
  const [soundEnabled, setSoundEnabled] = React.useState(true);
  const [vibrationEnabled, setVibrationEnabled] = React.useState(true);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(30)).current;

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
  }, []);

  const handleLanguageChange = (lang: string): void => {
    i18n.changeLanguage(lang);
  };

  const SettingItem = ({ icon, label, desc, value, onToggle }: any) => (
    <View style={styles.settingRow}>
      <View style={styles.settingIcon}>{icon}</View>
      <View style={styles.settingTextContainer}>
        <Text style={styles.settingLabel}>{label}</Text>
        <Text style={styles.settingDescription}>{desc}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        color={theme.colors.primary}
        style={Platform.OS === 'ios' ? { transform: [{ scale: 0.8 }] } : {}}
      />
    </View>
  );

  return (
    <View style={styles.outerContainer}>
      <MeshGradient variant="midnight" />
      <SafeAreaView style={styles.safeArea} edges={['top']}>
        {/* Header */}
        <Animated.View style={[
          styles.header,
          { opacity: fadeAnim, transform: [{ translateY: slideAnim }] }
        ]}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backIcon}>⬅️</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>✦  {t('common.settings') || 'PARAMÈTRES'}  ✦</Text>
          <View style={{ width: 40 }} />
        </Animated.View>

        <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
          <Animated.View style={{ opacity: fadeAnim, transform: [{ translateY: slideAnim }] }}>

            {/* Preferences Section */}
            <View style={styles.sectionWrapper}>
              <Text style={styles.sectionTag}>EXPÉRIENCE</Text>
              <BlurView intensity={20} tint="dark" style={styles.glassCard}>
                <SettingItem
                  icon={<Text style={styles.emoji}>🔔</Text>}
                  label="Notifications Push"
                  desc="Restez informé des nouveaux défis"
                  value={notificationsEnabled}
                  onToggle={setNotificationsEnabled}
                />
                <View style={styles.divider} />
                <SettingItem
                  icon={<Text style={styles.emoji}>🔊</Text>}
                  label="Effets Sonores"
                  desc="Immerger vous dans l'action"
                  value={soundEnabled}
                  onToggle={setSoundEnabled}
                />
                <View style={styles.divider} />
                <SettingItem
                  icon={<Text style={styles.emoji}>📳</Text>}
                  label="Vibrations"
                  desc="Retour haptique lors des réponses"
                  value={vibrationEnabled}
                  onToggle={setVibrationEnabled}
                />
              </BlurView>
            </View>

            {/* Language Section */}
            <View style={styles.sectionWrapper}>
              <Text style={styles.sectionTag}>LANGUE</Text>
              <BlurView intensity={20} tint="light" style={styles.glassCard}>
                <View style={styles.langList}>
                  {[
                    { id: 'ar', label: '🇸🇦 العربية' },
                    { id: 'fr', label: '🇫🇷 Français' },
                    { id: 'en', label: '🇬🇧 English' }
                  ].map((lang) => (
                    <TouchableOpacity
                      key={lang.id}
                      onPress={() => handleLanguageChange(lang.id)}
                      activeOpacity={0.7}
                      style={[styles.langOption, i18n.language === lang.id && styles.langOptionActive]}
                    >
                      <Text style={[styles.langLabel, i18n.language === lang.id && styles.langLabelActive]}>{lang.label}</Text>
                      {i18n.language === lang.id && <Text style={{ fontSize: 16 }}>✦</Text>}
                    </TouchableOpacity>
                  ))}
                </View>
              </BlurView>
            </View>

            {/* Info Section */}
            <View style={styles.sectionWrapper}>
              <Text style={styles.sectionTag}>À PROPOS</Text>
              <BlurView intensity={15} tint="dark" style={styles.glassCard}>
                <View style={styles.infoLine}>
                  <Text style={styles.infoLab}>Version</Text>
                  <Text style={styles.infoVal}>1.0.0 (Premium)</Text>
                </View>
                <View style={styles.divider} />
                <TouchableOpacity style={styles.infoLine}>
                  <Text style={styles.infoLab}>Politique de Confidentialité</Text>
                  <Text style={styles.chevron}>➡️</Text>
                </TouchableOpacity>
                <View style={styles.divider} />
                <TouchableOpacity style={styles.infoLine}>
                  <Text style={styles.infoLab}>Support & Aide</Text>
                  <Text style={styles.chevron}>➡️</Text>
                </TouchableOpacity>
              </BlurView>
            </View>

            <Text style={styles.footerText}>✦  Conçu avec ❤️ pour l'Islam  ✦</Text>
            <View style={{ height: 100 }} />
          </Animated.View>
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
    paddingHorizontal: 14,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 6,
  },
  backBtn: {
    padding: 6,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
  },
  backIcon: {
    fontSize: 18,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: theme.colors.gold,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  sectionWrapper: {
    marginBottom: 20,
  },
  sectionTag: {
    fontSize: 10,
    fontWeight: '900',
    color: theme.colors.gold,
    letterSpacing: 2,
    marginBottom: 8,
    marginLeft: 8,
  },
  glassCard: {
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: theme.colors.border,
    overflow: 'hidden',
  },
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
  },
  settingIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.05)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  emoji: {
    fontSize: 18,
  },
  settingTextContainer: {
    flex: 1,
  },
  settingLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.text.primary,
  },
  settingDescription: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.5)',
    marginTop: 2,
    fontWeight: '600',
  },
  divider: {
    height: 1,
    backgroundColor: 'rgba(255,255,255,0.05)',
    marginVertical: 4,
  },
  langList: {
    gap: 8,
  },
  langOption: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  langOptionActive: {
    backgroundColor: 'rgba(20,145,155,0.1)',
    borderWidth: 1,
    borderColor: theme.colors.gold,
  },
  langLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.6)',
  },
  langLabelActive: {
    color: '#fff',
  },
  infoLine: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
  },
  infoLab: {
    fontSize: 13,
    fontWeight: '700',
    color: 'rgba(255,255,255,0.7)',
  },
  infoVal: {
    fontSize: 13,
    fontWeight: '800',
    color: theme.colors.primary,
  },
  chevron: {
    fontSize: 14,
    opacity: 0.5,
  },
  footerText: {
    textAlign: 'center',
    color: 'rgba(255,255,255,0.3)',
    fontSize: 12,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  spacer: {
    height: 40,
  },
});
