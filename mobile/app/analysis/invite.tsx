import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Share } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';

export default function InviteScreen() {
  const { user } = useStore();

  async function handleShare() {
    await Share.share({
      message: `Join IQMaxx — the AI-powered appearance coach! Use my code: ${user?.inviteCode}\n\nDownload: https://iqmaxx.app`,
      title: 'Join IQMaxx',
    });
  }

  const inviteCount = user?.inviteCount || 0;
  const progress = Math.min(inviteCount / 2, 1);

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />
      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>←</Text>
      </TouchableOpacity>

      <View style={styles.content}>
        <Text style={styles.icon}>🎁</Text>
        <Text style={styles.title}>Invite & Unlock</Text>
        <Text style={styles.subtitle}>
          Invite 2 friends to join IQMaxx and unlock your PSL Score for free!
        </Text>

        <View style={styles.progressCard}>
          <Text style={styles.progressLabel}>Friends invited</Text>
          <Text style={styles.progressValue}>{inviteCount} / 2</Text>
          <View style={styles.progressBar}>
            <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
          </View>
          {inviteCount >= 2 && (
            <Text style={styles.unlockedText}>🎉 Invite Boost Unlocked!</Text>
          )}
        </View>

        <View style={styles.rewardCard}>
          <Text style={styles.rewardTitle}>Your Invite Code</Text>
          <Text style={styles.code}>{user?.inviteCode || '...'}</Text>
        </View>

        <View style={styles.benefitsCard}>
          <Text style={styles.benefitsTitle}>What you unlock:</Text>
          {[
            '✓ PSL Score (Sub5 → Chad)',
            '✓ Basic guides library',
            '✓ All free features',
          ].map((b, i) => (
            <Text key={i} style={styles.benefit}>{b}</Text>
          ))}
        </View>

        <TouchableOpacity style={styles.shareButton} onPress={handleShare} activeOpacity={0.85}>
          <LinearGradient colors={[Colors.primary, Colors.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.shareGradient}>
            <Text style={styles.shareText}>📨 Share Your Invite Link</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/analysis/upgrade')}>
          <Text style={styles.skipText}>Or unlock everything with Pro →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  back: { paddingHorizontal: 20, paddingTop: 56 },
  backText: { color: Colors.text, fontSize: 22 },
  content: { flex: 1, padding: 24, alignItems: 'center' },
  icon: { fontSize: 60, marginBottom: 16 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: 8, textAlign: 'center' },
  subtitle: { color: Colors.textSecondary, fontSize: 15, textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  progressCard: { backgroundColor: Colors.surface, borderRadius: 16, padding: 20, marginBottom: 16, alignSelf: 'stretch', borderWidth: 1, borderColor: Colors.border, gap: 8 },
  progressLabel: { color: Colors.textMuted, fontSize: 12, fontWeight: '600' },
  progressValue: { color: Colors.text, fontSize: 28, fontWeight: '800' },
  progressBar: { height: 8, backgroundColor: Colors.border, borderRadius: 4, overflow: 'hidden' },
  progressFill: { height: 8, backgroundColor: Colors.gold, borderRadius: 4 },
  unlockedText: { color: Colors.success, fontSize: 14, fontWeight: '700', textAlign: 'center' },
  rewardCard: { backgroundColor: `${Colors.gold}15`, borderRadius: 16, padding: 20, marginBottom: 16, alignSelf: 'stretch', borderWidth: 1, borderColor: `${Colors.gold}40`, alignItems: 'center' },
  rewardTitle: { color: Colors.textMuted, fontSize: 12, fontWeight: '600', marginBottom: 8 },
  code: { color: Colors.gold, fontSize: 28, fontWeight: '900', letterSpacing: 4 },
  benefitsCard: { backgroundColor: Colors.surface, borderRadius: 16, padding: 18, marginBottom: 24, alignSelf: 'stretch', borderWidth: 1, borderColor: Colors.border, gap: 8 },
  benefitsTitle: { color: Colors.text, fontSize: 14, fontWeight: '700', marginBottom: 4 },
  benefit: { color: Colors.textSecondary, fontSize: 13 },
  shareButton: { borderRadius: 16, overflow: 'hidden', alignSelf: 'stretch', marginBottom: 16 },
  shareGradient: { paddingVertical: 18, alignItems: 'center' },
  shareText: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  skipText: { color: Colors.primary, fontSize: 14, textDecorationLine: 'underline' },
});
