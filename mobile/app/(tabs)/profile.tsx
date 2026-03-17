import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  Image, Share, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as StoreReview from 'expo-store-review';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { t } from '../../i18n';
import { SUPPORTED_LOCALES } from '../../i18n';

export default function ProfileScreen() {
  const { user, analysisResult, photoUri, resetStore } = useStore();
  const [showLanguage, setShowLanguage] = useState(false);
  const isPro = user?.tier === 'pro';
  const isInvite = user?.tier === 'invite_boost' || isPro;

  async function handleShareInvite() {
    try {
      await Share.share({
        message: `Join me on IQMaxx — the AI-powered appearance coach! Use my invite code: ${user?.inviteCode}\n\nDownload: https://iqmaxx.app`,
        title: 'Join IQMaxx',
      });
    } catch {}
  }

  async function handleRateApp() {
    const available = await StoreReview.isAvailableAsync();
    if (available) {
      await StoreReview.requestReview();
    } else {
      Alert.alert('Rate IQMaxx', 'Please find us in the App Store / Play Store to leave a review!');
    }
  }

  function handleSignOut() {
    Alert.alert(
      'Sign Out',
      'Are you sure you want to sign out?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Sign Out',
          style: 'destructive',
          onPress: () => {
            resetStore();
            router.replace('/(auth)/welcome');
          },
        },
      ]
    );
  }

  const tierLabel = user?.tier === 'pro' ? 'Pro Member' : user?.tier === 'invite_boost' ? 'Invite Boost' : 'Basic';
  const tierColor = user?.tier === 'pro' ? Colors.primary : user?.tier === 'invite_boost' ? Colors.gold : Colors.textMuted;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />

      <Text style={styles.title}>{t('profile.title')}</Text>

      {/* Profile card */}
      <View style={styles.profileCard}>
        <View style={styles.profileTop}>
          {photoUri ? (
            <Image source={{ uri: photoUri }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarIcon}>👤</Text>
            </View>
          )}
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.name || 'User'}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
            <View style={[styles.tierBadge, { backgroundColor: `${tierColor}20` }]}>
              <Text style={[styles.tierBadgeText, { color: tierColor }]}>{tierLabel}</Text>
            </View>
          </View>
        </View>

        {/* Stats */}
        <View style={styles.statsRow}>
          {[
            { label: 'Streak', value: `${user?.streak || 0}🔥`, color: Colors.warning },
            { label: 'Points', value: `${user?.points || 0}⭐`, color: Colors.gold },
            { label: 'PSL', value: analysisResult?.pslScore.level || '—', color: Colors.primary },
          ].map((stat, i) => (
            <View key={i} style={styles.statItem}>
              <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
              <Text style={styles.statLabel}>{stat.label}</Text>
            </View>
          ))}
        </View>
      </View>

      {/* Upgrade banner */}
      {!isPro && (
        <TouchableOpacity style={styles.upgradeCard} onPress={() => router.push('/analysis/upgrade')}>
          <LinearGradient
            colors={[`${Colors.primary}30`, `${Colors.primary}10`]}
            style={StyleSheet.absoluteFill}
          />
          <Text style={styles.upgradeCardTitle}>🚀 Upgrade to Pro</Text>
          <Text style={styles.upgradeCardText}>Unlock full analysis, AI Coach & more</Text>
        </TouchableOpacity>
      )}

      {/* Invite section */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Invite & Earn</Text>
        <View style={styles.inviteCard}>
          <View style={styles.inviteCode}>
            <Text style={styles.inviteCodeLabel}>Your Invite Code</Text>
            <Text style={styles.inviteCodeValue}>{user?.inviteCode || 'LOAD...'}</Text>
          </View>
          <View style={styles.inviteProgress}>
            <Text style={styles.inviteProgressText}>
              {user?.inviteCount || 0}/2 friends joined
            </Text>
            <View style={styles.inviteProgressBar}>
              <View
                style={[styles.inviteProgressFill, { width: `${Math.min((user?.inviteCount || 0) / 2, 1) * 100}%` }]}
              />
            </View>
          </View>
          <TouchableOpacity style={styles.inviteButton} onPress={handleShareInvite}>
            <Text style={styles.inviteButtonText}>📨 Share Invite Link</Text>
          </TouchableOpacity>
          {!isInvite && (user?.inviteCount || 0) < 2 && (
            <Text style={styles.inviteReward}>
              Invite 2 friends → Unlock PSL Score for free!
            </Text>
          )}
        </View>
      </View>

      {/* Height predictor */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Height Predictor</Text>
        <TouchableOpacity
          style={styles.featureCard}
          onPress={() => router.push('/analysis/height' as any)}
        >
          <Text style={styles.featureIcon}>📏</Text>
          <View style={styles.featureInfo}>
            <Text style={styles.featureTitle}>Predict Your Height</Text>
            <Text style={styles.featureSubtitle}>
              {user?.tier === 'basic' ? '⭐ Leave a 5-star review to unlock' : 'AI-powered height prediction'}
            </Text>
          </View>
          <Text style={styles.featureArrow}>→</Text>
        </TouchableOpacity>
      </View>

      {/* Retake assessment */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Assessment</Text>
        <TouchableOpacity
          style={styles.featureCard}
          onPress={() => router.push('/onboarding/test')}
        >
          <Text style={styles.featureIcon}>📊</Text>
          <View style={styles.featureInfo}>
            <Text style={styles.featureTitle}>Retake Assessment</Text>
            <Text style={styles.featureSubtitle}>Update your appearance analysis</Text>
          </View>
          <Text style={styles.featureArrow}>→</Text>
        </TouchableOpacity>
      </View>

      {/* Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Settings</Text>

        <TouchableOpacity style={styles.actionCard} onPress={handleRateApp}>
          <Text style={styles.actionIcon}>⭐</Text>
          <Text style={styles.actionText}>Rate IQMaxx</Text>
          <Text style={styles.actionArrow}>→</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.actionCard}
          onPress={() => setShowLanguage(!showLanguage)}
        >
          <Text style={styles.actionIcon}>🌍</Text>
          <Text style={styles.actionText}>Language</Text>
          <Text style={styles.actionArrow}>{showLanguage ? '↑' : '→'}</Text>
        </TouchableOpacity>

        {showLanguage && (
          <View style={styles.languageGrid}>
            {SUPPORTED_LOCALES.map((locale) => (
              <TouchableOpacity key={locale.code} style={styles.languageChip}>
                <Text style={styles.languageFlag}>{locale.flag}</Text>
                <Text style={styles.languageName}>{locale.name}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <TouchableOpacity style={[styles.actionCard, styles.signOutCard]} onPress={handleSignOut}>
          <Text style={styles.actionIcon}>🚪</Text>
          <Text style={[styles.actionText, { color: Colors.error }]}>Sign Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingTop: 56, paddingBottom: 100 },
  title: { fontSize: 24, fontWeight: '800', color: Colors.text, marginBottom: 20 },
  profileCard: {
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  profileTop: { flexDirection: 'row', gap: 16, marginBottom: 20 },
  avatar: { width: 72, height: 72, borderRadius: 36, borderWidth: 2, borderColor: Colors.primary },
  avatarPlaceholder: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  avatarIcon: { fontSize: 32 },
  profileInfo: { flex: 1, justifyContent: 'center', gap: 4 },
  profileName: { color: Colors.text, fontSize: 18, fontWeight: '800' },
  profileEmail: { color: Colors.textMuted, fontSize: 13 },
  tierBadge: { alignSelf: 'flex-start', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8, marginTop: 4 },
  tierBadgeText: { fontSize: 12, fontWeight: '700' },
  statsRow: { flexDirection: 'row', borderTopWidth: 1, borderTopColor: Colors.border, paddingTop: 16 },
  statItem: { flex: 1, alignItems: 'center', gap: 4 },
  statValue: { fontSize: 18, fontWeight: '800' },
  statLabel: { color: Colors.textMuted, fontSize: 11 },
  upgradeCard: {
    borderRadius: 20,
    padding: 20,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
    overflow: 'hidden',
  },
  upgradeCardTitle: { color: Colors.text, fontSize: 17, fontWeight: '800', marginBottom: 4 },
  upgradeCardText: { color: Colors.textSecondary, fontSize: 13 },
  section: { marginBottom: 20 },
  sectionTitle: { color: Colors.textMuted, fontSize: 12, fontWeight: '700', letterSpacing: 1, marginBottom: 12, textTransform: 'uppercase' },
  inviteCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 14,
  },
  inviteCode: { gap: 4 },
  inviteCodeLabel: { color: Colors.textMuted, fontSize: 11, fontWeight: '600' },
  inviteCodeValue: { color: Colors.primary, fontSize: 24, fontWeight: '900', letterSpacing: 2 },
  inviteProgress: { gap: 6 },
  inviteProgressText: { color: Colors.textSecondary, fontSize: 13 },
  inviteProgressBar: { height: 4, backgroundColor: Colors.border, borderRadius: 2 },
  inviteProgressFill: { height: 4, backgroundColor: Colors.gold, borderRadius: 2 },
  inviteButton: {
    backgroundColor: Colors.background,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  inviteButtonText: { color: Colors.text, fontSize: 14, fontWeight: '700' },
  inviteReward: { color: Colors.gold, fontSize: 12, textAlign: 'center', fontStyle: 'italic' },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 14,
  },
  featureIcon: { fontSize: 26 },
  featureInfo: { flex: 1 },
  featureTitle: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  featureSubtitle: { color: Colors.textMuted, fontSize: 12, marginTop: 2 },
  featureArrow: { color: Colors.textMuted, fontSize: 18 },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    marginBottom: 8,
    gap: 14,
  },
  signOutCard: { borderColor: `${Colors.error}30` },
  actionIcon: { fontSize: 20 },
  actionText: { flex: 1, color: Colors.text, fontSize: 15, fontWeight: '600' },
  actionArrow: { color: Colors.textMuted, fontSize: 16 },
  languageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 8,
    padding: 12,
    backgroundColor: Colors.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  languageChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: Colors.background,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  languageFlag: { fontSize: 16 },
  languageName: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600' },
});
