import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';
import { t } from '../../i18n';

const LUX_TIPS = [
  'Cut sodium today — your face will thank you tomorrow.',
  'Jawline grows in silence, not in selfies.',
  'Drink water, not excuses.',
  'Style is 80% fit and 20% attitude.',
  'Sleep is free HGH. Use it.',
  'Confidence is built through kept promises to yourself.',
  'The man in the mirror is your only real competition.',
  'Cold showers aren\'t easy — that\'s the point.',
];

export default function HomeScreen() {
  const { user, analysisResult, dailyTasks } = useStore();
  const [dailyTip, setDailyTip] = useState('');
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    const tipIndex = new Date().getDate() % LUX_TIPS.length;
    setDailyTip(LUX_TIPS[tipIndex]);
  }, []);

  const hour = new Date().getHours();
  const greeting =
    hour < 12 ? t('home.greeting.morning') :
    hour < 17 ? t('home.greeting.afternoon') :
    t('home.greeting.evening');

  const completedTasks = dailyTasks.filter((t) => t.completed).length;
  const totalTasks = dailyTasks.length;

  async function onRefresh() {
    setRefreshing(true);
    try {
      await new Promise((r) => setTimeout(r, 1000));
    } finally {
      setRefreshing(false);
    }
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.primary} />}
    >
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />

      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.userName}>{user?.name || 'User'} 👋</Text>
        </View>
        <View style={styles.statsRow}>
          <View style={styles.statChip}>
            <Text style={styles.statValue}>{user?.streak || 0}</Text>
            <Text style={styles.statLabel}>🔥</Text>
          </View>
          <View style={styles.statChip}>
            <Text style={styles.statValue}>{user?.points || 0}</Text>
            <Text style={styles.statLabel}>⭐</Text>
          </View>
        </View>
      </View>

      {/* PSL Card */}
      {analysisResult ? (
        <TouchableOpacity
          style={styles.pslCard}
          onPress={() => router.push('/analysis/result')}
          activeOpacity={0.85}
        >
          <LinearGradient
            colors={[`${Colors.primary}20`, `${Colors.primary}05`]}
            style={StyleSheet.absoluteFill}
          />
          <View style={styles.pslCardContent}>
            <View>
              <Text style={styles.pslCardLabel}>Your PSL Level</Text>
              <Text style={styles.pslCardValue}>
                {user?.tier === 'pro' ? `${analysisResult.pslScore.subLevel} ` : ''}
                {analysisResult.pslScore.level}
              </Text>
              <Text style={styles.pslCardScore}>{analysisResult.pslScore.score.toFixed(1)} / 10</Text>
            </View>
            <View style={styles.pslCardRight}>
              <Text style={styles.viewAnalysis}>View Full Analysis →</Text>
            </View>
          </View>
          {user?.tier === 'basic' && (
            <TouchableOpacity
              style={styles.upgradeBadge}
              onPress={() => router.push('/analysis/upgrade')}
            >
              <Text style={styles.upgradeBadgeText}>🔒 Upgrade for full details</Text>
            </TouchableOpacity>
          )}
        </TouchableOpacity>
      ) : (
        <TouchableOpacity
          style={styles.noAnalysisCard}
          onPress={() => router.push('/onboarding/test')}
        >
          <Text style={styles.noAnalysisTitle}>Start Your Assessment</Text>
          <Text style={styles.noAnalysisText}>Complete the test to get your PSL Score</Text>
          <Text style={styles.noAnalysisCta}>Take Test →</Text>
        </TouchableOpacity>
      )}

      {/* Daily Tip */}
      {user?.tier !== 'basic' && (
        <View style={styles.tipCard}>
          <Text style={styles.tipLabel}>💡 {t('home.daily_tip')}</Text>
          <Text style={styles.tipText}>"{dailyTip}"</Text>
        </View>
      )}

      {/* Tasks progress */}
      {totalTasks > 0 && (
        <TouchableOpacity
          style={styles.tasksCard}
          onPress={() => router.push('/(tabs)/tasks')}
          activeOpacity={0.85}
        >
          <View style={styles.tasksHeader}>
            <Text style={styles.tasksTitle}>{t('home.tasks')}</Text>
            <Text style={styles.tasksCount}>{completedTasks}/{totalTasks}</Text>
          </View>
          <View style={styles.tasksProgressBg}>
            <View
              style={[
                styles.tasksProgressFill,
                { width: totalTasks > 0 ? `${(completedTasks / totalTasks) * 100}%` : '0%' },
              ]}
            />
          </View>
        </TouchableOpacity>
      )}

      {/* Quick actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.quickActionsGrid}>
        {[
          { icon: '🤖', label: 'AI Coach', route: '/(tabs)/coach', locked: user?.tier === 'basic' },
          { icon: '📚', label: 'Guides', route: '/(tabs)/guides', locked: false },
          { icon: '📊', label: 'Analysis', route: '/analysis/result', locked: !analysisResult },
          { icon: '🏆', label: 'Challenges', route: '/(tabs)/tasks', locked: user?.tier === 'basic' },
        ].map((action, i) => (
          <TouchableOpacity
            key={i}
            style={styles.quickAction}
            onPress={() => {
              if (action.locked) {
                router.push('/analysis/upgrade');
              } else {
                router.push(action.route as any);
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.quickActionIcon}>{action.locked ? '🔒' : action.icon}</Text>
            <Text style={styles.quickActionLabel}>{action.label}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingTop: 56, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 },
  greeting: { color: Colors.textMuted, fontSize: 14 },
  userName: { color: Colors.text, fontSize: 22, fontWeight: '800' },
  statsRow: { flexDirection: 'row', gap: 8 },
  statChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  statValue: { color: Colors.text, fontSize: 14, fontWeight: '700' },
  statLabel: { fontSize: 14 },
  pslCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
    overflow: 'hidden',
    backgroundColor: Colors.surface,
  },
  pslCardContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  pslCardLabel: { color: Colors.textMuted, fontSize: 11, fontWeight: '600', letterSpacing: 1, marginBottom: 4 },
  pslCardValue: { color: Colors.primary, fontSize: 28, fontWeight: '900' },
  pslCardScore: { color: Colors.textSecondary, fontSize: 13, marginTop: 2 },
  pslCardRight: { alignItems: 'flex-end' },
  viewAnalysis: { color: Colors.primary, fontSize: 12, fontWeight: '600' },
  upgradeBadge: {
    marginTop: 12,
    backgroundColor: `${Colors.primary}20`,
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  upgradeBadgeText: { color: Colors.primary, fontSize: 12, fontWeight: '600' },
  noAnalysisCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  noAnalysisTitle: { color: Colors.text, fontSize: 18, fontWeight: '700', marginBottom: 8 },
  noAnalysisText: { color: Colors.textSecondary, fontSize: 14, marginBottom: 16, textAlign: 'center' },
  noAnalysisCta: { color: Colors.primary, fontSize: 15, fontWeight: '700' },
  tipCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    borderLeftWidth: 3,
    borderLeftColor: Colors.primary,
  },
  tipLabel: { color: Colors.primary, fontSize: 12, fontWeight: '700', marginBottom: 8 },
  tipText: { color: Colors.text, fontSize: 14, fontStyle: 'italic', lineHeight: 20 },
  tasksCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  tasksHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  tasksTitle: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  tasksCount: { color: Colors.primary, fontSize: 14, fontWeight: '700' },
  tasksProgressBg: { height: 6, backgroundColor: Colors.border, borderRadius: 3 },
  tasksProgressFill: { height: 6, backgroundColor: Colors.primary, borderRadius: 3 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: Colors.text, marginBottom: 14 },
  quickActionsGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  quickAction: {
    width: '46%',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  quickActionIcon: { fontSize: 28 },
  quickActionLabel: { color: Colors.text, fontSize: 13, fontWeight: '600' },
});
