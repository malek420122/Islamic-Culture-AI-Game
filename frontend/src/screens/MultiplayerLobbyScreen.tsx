import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Card, Button, TextInput, Chip, IconButton } from 'react-native-paper';
import { useTranslation } from 'react-i18next';
import { multiplayerService, GameSession } from '../services/multiplayerService';
import { firebaseService } from '../services/firebaseService';

interface AvailableSession {
  id: string;
  category: string;
  difficulty: string;
  game_mode: string;
  current_players: number;
  max_players: number;
  host_username: string;
}

export default function MultiplayerLobbyScreen({ navigation }: any): React.JSX.Element {
  const { t } = useTranslation();
  const [availableSessions, setAvailableSessions] = useState<AvailableSession[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createFormData, setCreateFormData] = useState({
    game_mode: 'duel',
    category: 'history',
    difficulty: 'medium',
    max_players: 2,
    is_private: false,
  });

  const categories = [
    { key: 'history', label: t('categories.history') },
    { key: 'prophets', label: t('categories.prophets') },
    { key: 'heritage', label: t('categories.heritage') },
    { key: 'sciences', label: t('categories.sciences') },
    { key: 'geography', label: t('categories.geography') },
  ];

  const difficulties = [
    { key: 'easy', label: t('difficulty.easy') },
    { key: 'medium', label: t('difficulty.medium') },
    { key: 'hard', label: t('difficulty.hard') },
    { key: 'expert', label: t('difficulty.expert') },
  ];

  const gameModes = [
    { key: 'duel', label: t('game.duel') },
    { key: 'cooperative', label: t('game.cooperative') },
    { key: 'tournament', label: t('game.tournament') },
  ];

  const loadSessions = useCallback(async () => {
    try {
      const result = await multiplayerService.getAvailableSessions(selectedCategory);
      if (result.success) {
        setAvailableSessions(result.sessions);
      }
    } catch (error) {
      console.error('Failed to load sessions:', error);
      Alert.alert(t('common.error'), t('multiplayer.loadError'));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCategory, t]);

  useEffect(() => {
    loadSessions();
  }, [loadSessions]);

  const handleRefresh = () => {
    setRefreshing(true);
    loadSessions();
  };

  const handleCreateSession = async () => {
    try {
      const user = firebaseService.getCurrentUser();
      if (!user) {
        Alert.alert(t('auth.required'), t('auth.signInRequired'));
        return;
      }

      const result = await multiplayerService.createSession(createFormData);
      if (result.success) {
        navigation.navigate('MultiplayerGame', { sessionId: result.session_id });
      } else {
        Alert.alert(t('common.error'), t('multiplayer.createError'));
      }
    } catch (error) {
      console.error('Failed to create session:', error);
      Alert.alert(t('common.error'), t('multiplayer.createError'));
    }
  };

  const handleJoinSession = async (sessionId: string) => {
    try {
      const user = firebaseService.getCurrentUser();
      if (!user) {
        Alert.alert(t('auth.required'), t('auth.signInRequired'));
        return;
      }

      const username = user.displayName || user.email || 'Anonymous';
      const result = await multiplayerService.joinSession(sessionId, username);
      
      if (result.success) {
        navigation.navigate('MultiplayerGame', { sessionId });
      } else {
        Alert.alert(t('common.error'), t('multiplayer.joinError'));
      }
    } catch (error) {
      console.error('Failed to join session:', error);
      Alert.alert(t('common.error'), t('multiplayer.joinError'));
    }
  };

  const renderSessionItem = ({ item }: { item: AvailableSession }) => (
    <Card style={styles.sessionCard}>
      <View style={styles.sessionHeader}>
        <Text style={styles.hostName}>{item.host_username}</Text>
        <Chip 
          icon="account-group" 
          textStyle={styles.playerCount}
        >
          {item.current_players}/{item.max_players}
        </Chip>
      </View>
      
      <View style={styles.sessionInfo}>
        <Text style={styles.sessionTitle}>
          {t(`game.${item.game_mode}`)} - {t(`categories.${item.category}`)}
        </Text>
        <Text style={styles.sessionDifficulty}>
          {t(`difficulty.${item.difficulty}`)}
        </Text>
      </View>

      <View style={styles.sessionActions}>
        <Button
          mode="contained"
          onPress={() => handleJoinSession(item.id)}
          disabled={item.current_players >= item.max_players}
          style={styles.joinButton}
        >
          {item.current_players >= item.max_players ? t('multiplayer.full') : t('multiplayer.join')}
        </Button>
      </View>
    </Card>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#C9A84C" />
        <Text style={styles.loadingText}>{t('common.loading')}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{t('multiplayer.lobby')}</Text>
        <IconButton
          icon="refresh"
          size={24}
          onPress={handleRefresh}
          loading={refreshing}
        />
      </View>

      {/* Category Filter */}
      <View style={styles.filterSection}>
        <Text style={styles.filterTitle}>{t('categories.title')}</Text>
        <View style={styles.chipContainer}>
          <Chip
            key="all"
            selected={!selectedCategory}
            onPress={() => setSelectedCategory('')}
            style={styles.chip}
          >
            {t('common.all')}
          </Chip>
          {categories.map((cat) => (
            <Chip
              key={cat.key}
              selected={selectedCategory === cat.key}
              onPress={() => setSelectedCategory(cat.key)}
              style={styles.chip}
            >
              {cat.label}
            </Chip>
          ))}
        </View>
      </View>

      {/* Create Session Button */}
      <View style={styles.createSection}>
        <Button
          mode="contained"
          onPress={() => setShowCreateForm(!showCreateForm)}
          style={styles.createButton}
          icon="plus"
        >
          {showCreateForm ? t('multiplayer.hideForm') : t('multiplayer.createSession')}
        </Button>
      </View>

      {/* Create Session Form */}
      {showCreateForm && (
        <Card style={styles.createForm}>
          <Text style={styles.formTitle}>{t('multiplayer.createSession')}</Text>
          
          <View style={styles.formRow}>
            <Text style={styles.formLabel}>{t('game.mode')}</Text>
            <View style={styles.buttonGroup}>
              {gameModes.map((mode) => (
                <Chip
                  key={mode.key}
                  selected={createFormData.game_mode === mode.key}
                  onPress={() => setCreateFormData(prev => ({ ...prev, game_mode: mode.key }))}
                  style={styles.formChip}
                >
                  {mode.label}
                </Chip>
              ))}
            </View>
          </View>

          <View style={styles.formRow}>
            <Text style={styles.formLabel}>{t('categories.title')}</Text>
            <View style={styles.buttonGroup}>
              {categories.map((cat) => (
                <Chip
                  key={cat.key}
                  selected={createFormData.category === cat.key}
                  onPress={() => setCreateFormData(prev => ({ ...prev, category: cat.key }))}
                  style={styles.formChip}
                >
                  {cat.label}
                </Chip>
              ))}
            </View>
          </View>

          <View style={styles.formRow}>
            <Text style={styles.formLabel}>{t('difficulty.title')}</Text>
            <View style={styles.buttonGroup}>
              {difficulties.map((diff) => (
                <Chip
                  key={diff.key}
                  selected={createFormData.difficulty === diff.key}
                  onPress={() => setCreateFormData(prev => ({ ...prev, difficulty: diff.key }))}
                  style={styles.formChip}
                >
                  {diff.label}
                </Chip>
              ))}
            </View>
          </View>

          <View style={styles.formRow}>
            <Text style={styles.formLabel}>{t('multiplayer.maxPlayers')}</Text>
            <View style={styles.playerSelector}>
              {[2, 3, 4].map((num) => (
                <Chip
                  key={num}
                  selected={createFormData.max_players === num}
                  onPress={() => setCreateFormData(prev => ({ ...prev, max_players: num }))}
                  style={styles.formChip}
                >
                  {num}
                </Chip>
              ))}
            </View>
          </View>

          <View style={styles.formRow}>
            <Chip
              selected={createFormData.is_private}
              onPress={() => setCreateFormData(prev => ({ ...prev, is_private: !prev.is_private }))}
              icon={createFormData.is_private ? "lock" : "lock-open"}
            >
              {createFormData.is_private ? t('multiplayer.private') : t('multiplayer.public')}
            </Chip>
          </View>

          <Button
            mode="contained"
            onPress={handleCreateSession}
            style={styles.submitButton}
            icon="gamepad"
          >
            {t('multiplayer.create')}
          </Button>
        </Card>
      )}

      {/* Available Sessions List */}
      <View style={styles.sessionsSection}>
        <Text style={styles.sectionTitle}>
          {t('multiplayer.availableSessions')} ({availableSessions.length})
        </Text>
        
        {availableSessions.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>{t('multiplayer.noSessions')}</Text>
            <Text style={styles.emptySubtext}>{t('multiplayer.createFirst')}</Text>
          </View>
        ) : (
          <FlatList
            data={availableSessions}
            renderItem={renderSessionItem}
            keyExtractor={(item) => item.id}
            contentContainerStyle={styles.listContainer}
            showsVerticalScrollIndicator={false}
            refreshing={refreshing}
            onRefresh={handleRefresh}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0C1B2A',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F4F1EB',
  },
  filterSection: {
    padding: 20,
  },
  filterTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F4F1EB',
    marginBottom: 12,
  },
  chipContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    backgroundColor: 'rgba(201, 168, 76, 0.2)',
  },
  createSection: {
    paddingHorizontal: 20,
    marginBottom: 20,
  },
  createButton: {
    backgroundColor: '#C9A84C',
  },
  createForm: {
    margin: 20,
    padding: 20,
    backgroundColor: '#1A2F45',
  },
  formTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F4F1EB',
    marginBottom: 20,
    textAlign: 'center',
  },
  formRow: {
    marginBottom: 16,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#F4F1EB',
    marginBottom: 8,
  },
  buttonGroup: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  formChip: {
    backgroundColor: 'rgba(201, 168, 76, 0.2)',
  },
  playerSelector: {
    flexDirection: 'row',
    gap: 8,
  },
  submitButton: {
    backgroundColor: '#C9A84C',
    marginTop: 16,
  },
  sessionsSection: {
    flex: 1,
    paddingHorizontal: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#F4F1EB',
    marginBottom: 16,
  },
  sessionCard: {
    marginBottom: 12,
    backgroundColor: '#1A2F45',
  },
  sessionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  hostName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#F4F1EB',
  },
  playerCount: {
    fontSize: 12,
  },
  sessionInfo: {
    marginBottom: 16,
  },
  sessionTitle: {
    fontSize: 14,
    fontWeight: '500',
    color: '#F4F1EB',
    marginBottom: 4,
  },
  sessionDifficulty: {
    fontSize: 12,
    color: 'rgba(244, 241, 235, 0.7)',
  },
  sessionActions: {
    alignItems: 'flex-end',
  },
  joinButton: {
    backgroundColor: '#C9A84C',
  },
  listContainer: {
    paddingBottom: 20,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#F4F1EB',
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtext: {
    fontSize: 14,
    color: 'rgba(244, 241, 235, 0.7)',
    textAlign: 'center',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#0C1B2A',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#F4F1EB',
  },
});
