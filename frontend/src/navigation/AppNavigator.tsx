import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { useTranslation } from 'react-i18next';
import { View, StyleSheet, Platform } from 'react-native';
import { Text } from 'react-native-paper';
import {
  RootStackParamList,
  MainTabParamList,
  GameStackParamList,
} from '../types';

import HomeScreen from '../screens/HomeScreen';
import GameModeScreen from '../screens/GameModeScreen';
import DuelSetupScreen from '../screens/DuelSetupScreen';
import QuizScreen from '../screens/QuizScreen';
import ResultsScreen from '../screens/ResultsScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LeaderboardScreen from '../screens/LeaderboardScreen';
import SettingsScreen from '../screens/SettingsScreen';
import ChatbotScreen from '../screens/ChatbotScreen';

const RootStack = createNativeStackNavigator<RootStackParamList>();
const GameStackNav = createNativeStackNavigator<GameStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();

/** Lightweight emoji-based tab icon with optional glow when focused */
function TabIcon({ emoji, focused }: { emoji: string; focused: boolean }) {
  return (
    <View style={iconStyles.wrapper}>
      {focused && <View style={iconStyles.glow} />}
      <Text style={[iconStyles.emoji, focused && iconStyles.emojiActive]}>{emoji}</Text>
    </View>
  );
}

const iconStyles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    width: 36,
    height: 36,
  },
  glow: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: 18,
    backgroundColor: 'rgba(201,168,76,0.15)',
  },
  emoji: {
    fontSize: 22,
    opacity: 0.55,
  },
  emojiActive: {
    opacity: 1,
    fontSize: 24,
  },
});

function GameStack(): React.JSX.Element {
  return (
    <GameStackNav.Navigator screenOptions={{ headerShown: false }}>
      <GameStackNav.Screen name="GameMode" component={GameModeScreen} />
      <GameStackNav.Screen name="DuelSetup" component={DuelSetupScreen} />
      <GameStackNav.Screen name="Quiz" component={QuizScreen} />
      <GameStackNav.Screen name="Results" component={ResultsScreen} />
      <GameStackNav.Screen name="Settings" component={SettingsScreen} />
    </GameStackNav.Navigator>
  );
}

function MainTabs(): React.JSX.Element {
  const { t } = useTranslation();
  return (
    <MainTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#C9A84C',
        tabBarInactiveTintColor: 'rgba(244,241,235,0.4)',
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '700',
          letterSpacing: 0.5,
          marginTop: -2,
          marginBottom: Platform.OS === 'ios' ? 0 : 6,
        },
        tabBarStyle: {
          backgroundColor: '#0C1B2A',
          borderTopWidth: 1,
          borderTopColor: 'rgba(201,168,76,0.15)',
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingTop: 6,
          elevation: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
        },
      }}
    >
      <MainTab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarLabel: t('common.play'),
          tabBarIcon: ({ focused }) => <TabIcon emoji="🕌" focused={focused} />,
        }}
      />
      <MainTab.Screen
        name="Game"
        component={GameStack}
        options={{
          tabBarLabel: t('game.solo'),
          tabBarIcon: ({ focused }) => <TabIcon emoji="🎮" focused={focused} />,
        }}
      />
      <MainTab.Screen
        name="Leaderboard"
        component={LeaderboardScreen}
        options={{
          tabBarLabel: t('common.score'),
          tabBarIcon: ({ focused }) => <TabIcon emoji="🏆" focused={focused} />,
        }}
      />
      <MainTab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: t('common.profile'),
          tabBarIcon: ({ focused }) => <TabIcon emoji="👤" focused={focused} />,
        }}
      />
      <MainTab.Screen
        name="Chatbot"
        component={ChatbotScreen}
        options={{
          tabBarLabel: t('chatbot.title'),
          tabBarIcon: ({ focused }) => <TabIcon emoji="🤖" focused={focused} />,
        }}
      />
    </MainTab.Navigator>
  );
}

export default function AppNavigator(): React.JSX.Element {
  return (
    <RootStack.Navigator screenOptions={{ headerShown: false }}>
      <RootStack.Screen name="Main" component={MainTabs} />
    </RootStack.Navigator>
  );
}
