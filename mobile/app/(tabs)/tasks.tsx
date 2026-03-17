import React, { useEffect } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { DailyTask } from '../../types';
import { t } from '../../i18n';

const DEFAULT_TASKS: DailyTask[] = [
  { id: '1', title: 'Drink 2L of water', description: 'Stay hydrated throughout the day', points: 10, completed: false, icon: '💧', category: 'nutrition' },
  { id: '2', title: '10 min face workout', description: 'Jawline exercises & facial yoga', points: 15, completed: false, icon: '💪', category: 'fitness' },
  { id: '3', title: 'Posture check × 3', description: 'Check and correct your posture 3 times today', points: 10, completed: false, icon: '🧘', category: 'fitness' },
  { id: '4', title: 'Skincare routine', description: 'Cleanser, moisturizer, SPF', points: 15, completed: false, icon: '✨', category: 'grooming' },
  { id: '5', title: 'Sleep by 11 PM', description: 'Get 7–8 hours of quality sleep', points: 20, completed: false, icon: '😴', category: 'sleep' },
  { id: '6', title: '30 min workout', description: 'Gym, calisthenics, or cardio', points: 25, completed: false, icon: '🏋️', category: 'fitness' },
  { id: '7', title: '5 min mindfulness', description: 'Meditate or practice gratitude', points: 10, completed: false, icon: '🧠', category: 'mindset' },
  { id: '8', title: 'No junk food today', description: 'Stick to clean nutrition', points: 20, completed: false, icon: '🥗', category: 'nutrition' },
];

const CATEGORY_COLORS: Record<string, string> = {
  nutrition: Colors.success,
  fitness: Colors.primary,
  grooming: Colors.purple,
  sleep: Colors.ltn,
  mindset: Colors.gold,
};

export default function TasksScreen() {
  const { user, dailyTasks, setDailyTasks, completeTask } = useStore();
  const isPro = user?.tier === 'pro';

  useEffect(() => {
    if (dailyTasks.length === 0) {
      setDailyTasks(DEFAULT_TASKS);
    }
  }, []);

  const completed = dailyTasks.filter((t) => t.completed).length;
  const total = dailyTasks.length;
  const progress = total > 0 ? completed / total : 0;

  async function handleComplete(task: DailyTask) {
    if (task.completed) return;
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    completeTask(task.id);
  }

  if (!isPro) {
    return (
      <View style={styles.lockedContainer}>
        <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />
        <Text style={styles.lockedIcon}>✅</Text>
        <Text style={styles.lockedTitle}>Daily Tasks</Text>
        <Text style={styles.lockedText}>Upgrade to Pro to access daily tasks, streaks, and gamification</Text>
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

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('tasks.title')}</Text>
        <View style={styles.streakBadge}>
          <Text style={styles.streakText}>🔥 {user?.streak || 0}</Text>
        </View>
      </View>

      {/* Progress */}
      <View style={styles.progressCard}>
        <View style={styles.progressHeader}>
          <Text style={styles.progressTitle}>Today's Progress</Text>
          <Text style={styles.progressCount}>{completed}/{total} tasks</Text>
        </View>
        <View style={styles.progressBarBg}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={[styles.progressBarFill, { width: `${progress * 100}%` }]}
          />
        </View>
        <Text style={styles.pointsEarned}>
          {dailyTasks.filter((t) => t.completed).reduce((acc, t) => acc + t.points, 0)} pts earned today
        </Text>
      </View>

      {/* Tasks */}
      <View style={styles.tasksList}>
        {dailyTasks.map((task) => (
          <TouchableOpacity
            key={task.id}
            style={[styles.taskCard, task.completed && styles.taskCardCompleted]}
            onPress={() => handleComplete(task)}
            activeOpacity={0.85}
          >
            <View style={[styles.taskCheckbox, task.completed && styles.taskCheckboxCompleted]}>
              {task.completed && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <View style={styles.taskInfo}>
              <View style={styles.taskTitleRow}>
                <Text style={styles.taskIcon}>{task.icon}</Text>
                <Text style={[styles.taskTitle, task.completed && styles.taskTitleCompleted]}>
                  {task.title}
                </Text>
              </View>
              <Text style={styles.taskDescription}>{task.description}</Text>
            </View>
            <View style={[styles.pointsBadge, { backgroundColor: `${CATEGORY_COLORS[task.category] || Colors.primary}20` }]}>
              <Text style={[styles.pointsText, { color: CATEGORY_COLORS[task.category] || Colors.primary }]}>
                +{task.points}
              </Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {completed === total && total > 0 && (
        <View style={styles.completedBanner}>
          <Text style={styles.completedBannerText}>🎉 All tasks done! Amazing work!</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingTop: 56, paddingBottom: 100 },
  lockedContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  lockedIcon: { fontSize: 60, marginBottom: 16 },
  lockedTitle: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: 8 },
  lockedText: { color: Colors.textSecondary, fontSize: 15, textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  upgradeButton: { borderRadius: 16, overflow: 'hidden', alignSelf: 'stretch' },
  upgradeGradient: { paddingVertical: 18, alignItems: 'center' },
  upgradeText: { color: Colors.text, fontSize: 17, fontWeight: '700' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 },
  headerTitle: { fontSize: 24, fontWeight: '800', color: Colors.text },
  streakBadge: {
    backgroundColor: `${Colors.warning}20`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: `${Colors.warning}40`,
  },
  streakText: { color: Colors.warning, fontSize: 14, fontWeight: '700' },
  progressCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  progressHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 },
  progressTitle: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  progressCount: { color: Colors.primary, fontSize: 14, fontWeight: '700' },
  progressBarBg: { height: 8, backgroundColor: Colors.border, borderRadius: 4, overflow: 'hidden', marginBottom: 8 },
  progressBarFill: { height: 8, borderRadius: 4 },
  pointsEarned: { color: Colors.textMuted, fontSize: 12 },
  tasksList: { gap: 10 },
  taskCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 14,
  },
  taskCardCompleted: { opacity: 0.6, borderColor: Colors.success },
  taskCheckbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  taskCheckboxCompleted: { backgroundColor: Colors.success, borderColor: Colors.success },
  checkmark: { color: Colors.text, fontSize: 12, fontWeight: '800' },
  taskInfo: { flex: 1 },
  taskTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 },
  taskIcon: { fontSize: 16 },
  taskTitle: { color: Colors.text, fontSize: 15, fontWeight: '600' },
  taskTitleCompleted: { textDecorationLine: 'line-through', color: Colors.textMuted },
  taskDescription: { color: Colors.textMuted, fontSize: 12 },
  pointsBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, flexShrink: 0 },
  pointsText: { fontSize: 12, fontWeight: '800' },
  completedBanner: {
    marginTop: 20,
    backgroundColor: `${Colors.success}20`,
    borderRadius: 16,
    padding: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: `${Colors.success}40`,
  },
  completedBannerText: { color: Colors.success, fontSize: 16, fontWeight: '700' },
});
