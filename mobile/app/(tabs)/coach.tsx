import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  FlatList, KeyboardAvoidingView, Platform, ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';
import { ChatMessage } from '../../types';
import { t } from '../../i18n';

const SUGGESTIONS = [
  'How can I improve my jawline?',
  'Best haircut for my face shape?',
  'Create a 7-day skincare plan',
  'Tips for better posture?',
  'How to increase my PSL score?',
  'Recommend a grooming routine',
];

export default function CoachScreen() {
  const { user, chatMessages, addChatMessage, analysisResult } = useStore();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const isPro = user?.tier === 'pro';

  useEffect(() => {
    if (chatMessages.length === 0 && isPro) {
      const welcome: ChatMessage = {
        id: 'welcome',
        role: 'assistant',
        content: `Hey ${user?.name || 'there'}! I'm your personal AI Coach. Based on your PSL analysis, I have personalized recommendations for you. What would you like to work on today?`,
        timestamp: new Date().toISOString(),
      };
      addChatMessage(welcome);
    }
  }, [isPro]);

  async function sendMessage(text?: string) {
    const messageText = text || input.trim();
    if (!messageText || loading) return;

    setInput('');
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: messageText,
      timestamp: new Date().toISOString(),
    };
    addChatMessage(userMsg);
    setLoading(true);

    try {
      const { message } = await api.sendChatMessage(messageText, chatMessages.slice(-10));
      addChatMessage(message);
    } catch {
      const errMsg: ChatMessage = {
        id: Date.now().toString() + '_err',
        role: 'assistant',
        content: "I'm having trouble connecting. Please try again.",
        timestamp: new Date().toISOString(),
      };
      addChatMessage(errMsg);
    } finally {
      setLoading(false);
    }

    setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
  }

  if (!isPro) {
    return (
      <View style={styles.lockedContainer}>
        <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />
        <Text style={styles.lockedIcon}>🤖</Text>
        <Text style={styles.lockedTitle}>AI Coach</Text>
        <Text style={styles.lockedText}>{t('coach.locked')}</Text>
        <TouchableOpacity style={styles.upgradeButton} onPress={() => router.push('/analysis/upgrade')}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.upgradeGradient}
          >
            <Text style={styles.upgradeText}>{t('common.upgrade')}</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }

  function renderMessage({ item }: { item: ChatMessage }) {
    const isUser = item.role === 'user';
    return (
      <View style={[styles.messageWrapper, isUser && styles.messageWrapperUser]}>
        {!isUser && (
          <View style={styles.avatarContainer}>
            <Text style={styles.avatarText}>🤖</Text>
          </View>
        )}
        <View style={[styles.messageBubble, isUser ? styles.messageBubbleUser : styles.messageBubbleAI]}>
          <Text style={[styles.messageText, isUser && styles.messageTextUser]}>
            {item.content}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={80}
    >
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('coach.title')}</Text>
        <View style={styles.headerBadge}>
          <Text style={styles.headerBadgeText}>Pro</Text>
        </View>
      </View>

      <FlatList
        ref={flatListRef}
        data={chatMessages}
        renderItem={renderMessage}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.messagesList}
        onContentSizeChange={() => flatListRef.current?.scrollToEnd()}
        ListFooterComponent={
          loading ? (
            <View style={styles.typingIndicator}>
              <View style={styles.avatarContainer}>
                <Text style={styles.avatarText}>🤖</Text>
              </View>
              <View style={styles.typingDots}>
                <ActivityIndicator color={Colors.primary} size="small" />
                <Text style={styles.typingText}>Thinking...</Text>
              </View>
            </View>
          ) : null
        }
      />

      {/* Suggestions */}
      {chatMessages.length <= 1 && (
        <View style={styles.suggestionsContainer}>
          <FlatList
            data={SUGGESTIONS}
            horizontal
            showsHorizontalScrollIndicator={false}
            keyExtractor={(item) => item}
            contentContainerStyle={styles.suggestionsList}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.suggestionChip}
                onPress={() => sendMessage(item)}
              >
                <Text style={styles.suggestionText}>{item}</Text>
              </TouchableOpacity>
            )}
          />
        </View>
      )}

      {/* Input */}
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={input}
          onChangeText={setInput}
          placeholder={t('coach.placeholder')}
          placeholderTextColor={Colors.textMuted}
          multiline
          maxLength={500}
        />
        <TouchableOpacity
          style={[styles.sendButton, (!input.trim() || loading) && styles.sendButtonDisabled]}
          onPress={() => sendMessage()}
          disabled={!input.trim() || loading}
        >
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            style={styles.sendGradient}
          >
            <Text style={styles.sendText}>↑</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  lockedContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  lockedIcon: { fontSize: 60, marginBottom: 16 },
  lockedTitle: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: 8 },
  lockedText: { color: Colors.textSecondary, fontSize: 15, textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  upgradeButton: { borderRadius: 16, overflow: 'hidden', alignSelf: 'stretch' },
  upgradeGradient: { paddingVertical: 18, alignItems: 'center' },
  upgradeText: { color: Colors.text, fontSize: 17, fontWeight: '700' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 16,
    gap: 12,
  },
  headerTitle: { fontSize: 22, fontWeight: '800', color: Colors.text },
  headerBadge: { backgroundColor: Colors.primary, paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  headerBadgeText: { color: Colors.text, fontSize: 11, fontWeight: '800' },
  messagesList: { padding: 16, paddingBottom: 8 },
  messageWrapper: { flexDirection: 'row', marginBottom: 16, gap: 10 },
  messageWrapperUser: { flexDirection: 'row-reverse' },
  avatarContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  avatarText: { fontSize: 16 },
  messageBubble: {
    maxWidth: '80%',
    borderRadius: 18,
    padding: 14,
  },
  messageBubbleAI: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderTopLeftRadius: 4,
  },
  messageBubbleUser: {
    backgroundColor: Colors.primary,
    borderTopRightRadius: 4,
  },
  messageText: { color: Colors.textSecondary, fontSize: 14, lineHeight: 20 },
  messageTextUser: { color: Colors.text },
  typingIndicator: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 10 },
  typingDots: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  typingText: { color: Colors.textMuted, fontSize: 13 },
  suggestionsContainer: { paddingVertical: 8, borderTopWidth: 1, borderTopColor: Colors.border },
  suggestionsList: { paddingHorizontal: 16, gap: 8 },
  suggestionChip: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  suggestionText: { color: Colors.textSecondary, fontSize: 13 },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 10,
    padding: 16,
    paddingBottom: Platform.OS === 'ios' ? 32 : 16,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: Colors.surface,
  },
  input: {
    flex: 1,
    backgroundColor: Colors.background,
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 12,
    color: Colors.text,
    fontSize: 15,
    maxHeight: 100,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  sendButton: { borderRadius: 20, overflow: 'hidden' },
  sendButtonDisabled: { opacity: 0.5 },
  sendGradient: {
    width: 44,
    height: 44,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendText: { color: Colors.text, fontSize: 20, fontWeight: '700' },
});
