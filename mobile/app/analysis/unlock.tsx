import React from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Image,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { t } from '../../i18n';

export default function UnlockScreen() {
  const { analysisResult, user, photoUri } = useStore();

  const categories = [
    { name: 'PSL Score', icon: '⭐', locked: true },
    { name: 'Mindset', icon: '🧠', locked: user?.tier === 'basic' },
    { name: 'Lifestyle', icon: '🏃', locked: user?.tier === 'basic' },
    { name: 'Face Analysis', icon: '👤', locked: user?.tier === 'basic' },
    { name: 'Social Appeal', icon: '✨', locked: user?.tier === 'basic' },
    { name: 'Growth Potential', icon: '📈', locked: user?.tier === 'basic' },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />

      <Text style={styles.title}>{t('analysis.unlock.title')}</Text>

      {/* Photo */}
      <View style={styles.photoWrapper}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.photo} />
        ) : (
          <View style={styles.photoPlaceholder}>
            <Text style={styles.photoIcon}>👤</Text>
          </View>
        )}
        <View style={styles.photoBadge}>
          <Text style={styles.photoBadgeText}>Analysis Ready</Text>
        </View>
      </View>

      {/* Teaser */}
      <View style={styles.teaserCard}>
        <Text style={styles.teaserLabel}>Your PSL Level</Text>
        <Text style={styles.teaserValue}>
          {analysisResult?.teaser || 'Around MTN — visible potential detected'}
        </Text>
      </View>

      {/* Categories grid */}
      <View style={styles.categoriesGrid}>
        {categories.map((cat, i) => (
          <View key={i} style={[styles.categoryCard, cat.locked && styles.categoryCardLocked]}>
            <Text style={styles.categoryIcon}>{cat.icon}</Text>
            <Text style={styles.categoryName}>{cat.name}</Text>
            {cat.locked && <Text style={styles.lockIcon}>🔒</Text>}
            {!cat.locked && analysisResult && (
              <View style={styles.scoreBar}>
                <View style={[styles.scoreBarFill, { width: '65%' }]} />
              </View>
            )}
          </View>
        ))}
      </View>

      {/* Invite option */}
      <TouchableOpacity style={styles.inviteCard} onPress={() => router.push('/analysis/invite')}>
        <Text style={styles.inviteTitle}>🎁 Invite 2 Friends — Unlock Free</Text>
        <Text style={styles.inviteSubtitle}>Share IQMaxx and get Invite Boost access</Text>
      </TouchableOpacity>

      {/* CTA */}
      <TouchableOpacity
        style={styles.ctaButton}
        onPress={() => router.push('/analysis/upgrade')}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={[Colors.primary, Colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.ctaGradient}
        >
          <Text style={styles.ctaText}>Unlock Full Analysis →</Text>
        </LinearGradient>
      </TouchableOpacity>

      {user?.tier !== 'basic' && (
        <TouchableOpacity onPress={() => router.replace('/(tabs)/home')}>
          <Text style={styles.skipText}>Continue with {user?.tier === 'invite_boost' ? 'Invite Boost' : 'Basic'}</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 24, paddingTop: 60, alignItems: 'center', paddingBottom: 40 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: 32, textAlign: 'center' },
  photoWrapper: { position: 'relative', marginBottom: 24 },
  photo: { width: 140, height: 140, borderRadius: 70, borderWidth: 3, borderColor: Colors.primary },
  photoPlaceholder: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: Colors.surface,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: Colors.border,
  },
  photoIcon: { fontSize: 50 },
  photoBadge: {
    position: 'absolute',
    bottom: 0,
    alignSelf: 'center',
    backgroundColor: Colors.primary,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  photoBadgeText: { color: Colors.text, fontSize: 11, fontWeight: '700' },
  teaserCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 20,
    marginBottom: 24,
    alignSelf: 'stretch',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  teaserLabel: { color: Colors.textMuted, fontSize: 12, fontWeight: '600', marginBottom: 6 },
  teaserValue: { color: Colors.primary, fontSize: 18, fontWeight: '700' },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
    alignSelf: 'stretch',
    justifyContent: 'center',
  },
  categoryCard: {
    width: '46%',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 6,
  },
  categoryCardLocked: { opacity: 0.6 },
  categoryIcon: { fontSize: 22 },
  categoryName: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600' },
  lockIcon: { fontSize: 14 },
  scoreBar: { height: 4, backgroundColor: Colors.border, borderRadius: 2, marginTop: 4 },
  scoreBarFill: { height: 4, backgroundColor: Colors.primary, borderRadius: 2 },
  inviteCard: {
    alignSelf: 'stretch',
    backgroundColor: `${Colors.gold}15`,
    borderRadius: 16,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: `${Colors.gold}40`,
  },
  inviteTitle: { color: Colors.gold, fontSize: 15, fontWeight: '700', marginBottom: 4 },
  inviteSubtitle: { color: Colors.textSecondary, fontSize: 13 },
  ctaButton: { borderRadius: 16, overflow: 'hidden', alignSelf: 'stretch', marginBottom: 16 },
  ctaGradient: { paddingVertical: 18, alignItems: 'center' },
  ctaText: { color: Colors.text, fontSize: 17, fontWeight: '700' },
  skipText: { color: Colors.textMuted, fontSize: 14, textDecorationLine: 'underline' },
});
