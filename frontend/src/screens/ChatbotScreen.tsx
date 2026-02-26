import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  StyleSheet,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Dimensions,
} from 'react-native';
import {
  Text,
  TextInput,
  Button,
  Card,
  IconButton,
  useTheme,
  ActivityIndicator,
} from 'react-native-paper';
import { useTranslation } from 'react-i18next';

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
  category?: 'quran' | 'hadith' | 'fiqh' | 'general';
}

const { height } = Dimensions.get('window');

export default function ChatbotScreen(): React.JSX.Element {
  const { t } = useTranslation();
  const theme = useTheme();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      text: t('chatbot.welcome'),
      isUser: false,
      timestamp: new Date(),
      category: 'general',
    },
  ]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  useEffect(() => {
    if (messages.length > 1) {
      setTimeout(() => {
        flatListRef.current?.scrollToEnd({ animated: true });
      }, 100);
    }
  }, [messages]);

  const generateResponse = async (userMessage: string): Promise<string> => {
    const lowerMessage = userMessage.toLowerCase();
    
    // Simple rule-based responses for Islamic knowledge
    if (lowerMessage.includes('quran') || lowerMessage.includes('قرآن')) {
      if (lowerMessage.includes('read') || lowerMessage.includes('recite')) {
        return t('chatbot.responses.quran_reading');
      }
      if (lowerMessage.includes('memorize') || lowerMessage.includes('حفظ')) {
        return t('chatbot.responses.quran_memorization');
      }
      return t('chatbot.responses.quran_general');
    }
    
    if (lowerMessage.includes('hadith') || lowerMessage.includes('حديث')) {
      if (lowerMessage.includes('sahih') || lowerMessage.includes('صحيح')) {
        return t('chatbot.responses.hadith_sahih');
      }
      return t('chatbot.responses.hadith_general');
    }
    
    if (lowerMessage.includes('prayer') || lowerMessage.includes('صلاة')) {
      return t('chatbot.responses.prayer');
    }
    
    if (lowerMessage.includes('fasting') || lowerMessage.includes('صوم')) {
      return t('chatbot.responses.fasting');
    }
    
    if (lowerMessage.includes('zakat') || lowerMessage.includes('زكاة')) {
      return t('chatbot.responses.zakat');
    }
    
    if (lowerMessage.includes('hajj') || lowerMessage.includes('حج')) {
      return t('chatbot.responses.hajj');
    }
    
    // Default response
    return t('chatbot.responses.general');
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const responseText = await generateResponse(userMessage.text);
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: responseText,
        isUser: false,
        timestamp: new Date(),
        category: 'general',
      };

      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: t('chatbot.error'),
        isUser: false,
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View
      style={[
        styles.messageContainer,
        item.isUser ? styles.userMessage : styles.botMessage,
      ]}
    >
      <Card
        style={[
          styles.messageCard,
          {
            backgroundColor: item.isUser
              ? '#C9A84C'
              : theme.colors.surface,
          },
        ]}
      >
        <Text
          style={[
            styles.messageText,
            {
              color: item.isUser
                ? '#0C1B2A'
                : theme.colors.onSurface,
            },
          ]}
        >
          {item.text}
        </Text>
        <Text
          style={[
            styles.timestamp,
            {
              color: item.isUser
                ? '#0C1B2A'
                : theme.colors.onSurface,
              opacity: 0.6,
            },
          ]}
        >
          {item.timestamp.toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit',
          })}
        </Text>
      </Card>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
    >
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('chatbot.title')}</Text>
        <Text style={styles.headerSubtitle}>{t('chatbot.subtitle')}</Text>
      </View>

      <View style={styles.messagesContainer}>
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.messagesList}
          showsVerticalScrollIndicator={false}
        />
        
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#C9A84C" />
            <Text style={styles.loadingText}>{t('chatbot.typing')}</Text>
          </View>
        )}
      </View>

      <View style={styles.inputContainer}>
        <TextInput
          mode="outlined"
          value={inputText}
          onChangeText={setInputText}
          placeholder={t('chatbot.placeholder')}
          multiline
          maxLength={500}
          style={styles.textInput}
          outlineStyle={styles.inputOutline}
          textColor={theme.colors.onSurface}
          placeholderTextColor={theme.colors.onSurface + '80'}
        />
        <IconButton
          icon="send"
          size={24}
          iconColor="#0C1B2A"
          containerColor="#C9A84C"
          onPress={handleSendMessage}
          disabled={!inputText.trim() || isLoading}
          style={styles.sendButton}
        />
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0C1B2A',
  },
  header: {
    backgroundColor: '#1A2F45',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(201, 168, 76, 0.15)',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#F4F1EB',
    marginBottom: 4,
  },
  headerSubtitle: {
    fontSize: 14,
    color: 'rgba(244, 241, 235, 0.7)',
  },
  messagesContainer: {
    flex: 1,
    paddingHorizontal: 16,
  },
  messagesList: {
    paddingVertical: 16,
  },
  messageContainer: {
    marginVertical: 4,
  },
  userMessage: {
    alignItems: 'flex-end',
  },
  botMessage: {
    alignItems: 'flex-start',
  },
  messageCard: {
    maxWidth: '80%',
    padding: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
  },
  messageText: {
    fontSize: 16,
    lineHeight: 22,
    marginBottom: 4,
  },
  timestamp: {
    fontSize: 12,
    fontStyle: 'italic',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    marginLeft: 12,
  },
  loadingText: {
    marginLeft: 8,
    fontSize: 14,
    color: 'rgba(244, 241, 235, 0.7)',
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 16,
    backgroundColor: '#1A2F45',
    borderTopWidth: 1,
    borderTopColor: 'rgba(201, 168, 76, 0.15)',
  },
  textInput: {
    flex: 1,
    marginRight: 12,
    maxHeight: 100,
    backgroundColor: '#0C1B2A',
  },
  inputOutline: {
    borderColor: 'rgba(201, 168, 76, 0.3)',
    borderRadius: 12,
  },
  sendButton: {
    borderRadius: 20,
  },
});
