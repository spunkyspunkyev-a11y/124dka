import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { PSLLevel } from '../../types';

const PSL_COLORS: Record<PSLLevel, string> = {
  Sub5: Colors.sub5,
  LTN: Colors.ltn,
  MTN: Colors.mtn,
  HTN: Colors.htn,
  Chadlite: Colors.chadlite,
  Chad: Colors.chad,
};

const PSL_DESCRIPTIONS: Record<PSLLevel, string> = {
  Sub5: 'Below average. Significant room for improvement in all areas.',
  LTN: 'Average tier. Clear potential for growth with consistency.',
  MTN: 'Above average. Strong foundation, refine the details.',
  HTN: 'High tier. Visually strong, work on peak refinement.',
  Chadlite: 'Charismatic & visually dominant. Minor weak zones remain.',
  Chad: 'Maximum aesthetic and confidence potential achieved.',
};

function ScoreBar({ score, color }: { score: number; color: string }) {
  return (
    <View style={resultStyles.scoreBarContainer}>
      <View style={resultStyles.scoreBarBg}>
        <View style={[resultStyles.scoreBarFill, { width: `${score * 10}%`, backgroundColor: color }]} />
      </View>
      <Text style={[resultStyles.scoreNumber, { color }]}>{score.toFixed(1)}</Text>
    </View>
  );
}

export default function ResultScreen() {
  const { analysisResult, user } = useStore();
  const [expandedTips, setExpandedTips] = useState<string | null>(null);
  const isPro = user?.tier === 'pro';

  if (!analysisResult) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.background, justifyContent: 'center', alignItems: 'center' }}>
        <Text style={{ color: Colors.text }}>No analysis data available</Text>
      </View>
    );
  }

  const { pslScore, mindset, lifestyle, faceFat, socialAppeal, growthPotential } = analysisResult;
  const pslColor = PSL_COLORS[pslScore.level] || Colors.primary;

  const categories = [
    { key: 'mindset', data: mindset, icon: '🧠', color: Colors.purple },
    { key: 'lifestyle', data: lifestyle, icon: '🏃', color: Colors.success },
    { key: 'faceFat', data: faceFat, icon: '👤', color: Colors.primary },
    { key: 'socialAppeal', data: socialAppeal, icon: '✨', color: Colors.gold },
    { key: 'growthPotential', data: growthPotential, icon: '📈', color: Colors.ltn },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.replace('/(tabs)/home')}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      {/* PSL Score Hero */}
      <View style={styles.pslCard}>
        <LinearGradient
          colors={[`${pslColor}20`, `${pslColor}05`]}
          style={StyleSheet.absoluteFill}
        />
        <Text style={styles.pslLabel}>Your PSL Score</Text>
        <Text style={[styles.pslLevel, { color: pslColor }]}>
          {isPro ? `${pslScore.subLevel} ` : ''}{pslScore.level}
        </Text>
        <Text style={styles.pslScore}>{pslScore.score.toFixed(1)} / 10</Text>

        {/* PSL Scale */}
        <View style={styles.scaleContainer}>
          {(['Sub5', 'LTN', 'MTN', 'HTN', 'Chadlite', 'Chad'] as PSLLevel[]).map((lvl) => (
            <View
              key={lvl}
              style={[
                styles.scaleBlock,
                { backgroundColor: PSL_COLORS[lvl] },
                lvl === pslScore.level && styles.scaleBlockActive,
              ]}
            >
              <Text style={[styles.scaleLabel, lvl === pslScore.level && styles.scaleLabelActive]}>
                {lvl === 'Chadlite' ? 'C-Lite' : lvl}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.pslDescription}>{PSL_DESCRIPTIONS[pslScore.level]}</Text>
      </View>

      {/* Category scores */}
      <Text style={styles.sectionTitle}>Detailed Analysis</Text>
      {categories.map(({ key, data, icon, color }) => (
        <View key={key} style={styles.categoryCard}>
          <View style={styles.categoryHeader}>
            <Text style={styles.categoryIcon}>{icon}</Text>
            <View style={styles.categoryInfo}>
              <Text style={styles.categoryName}>{data.name}</Text>
              <Text style={[styles.categoryLabel, { color }]}>{data.label}</Text>
            </View>
            {isPro && (
              <TouchableOpacity
                onPress={() => setExpandedTips(expandedTips === key ? null : key)}
                style={[styles.tipsButton, { borderColor: color }]}
              >
                <Text style={[styles.tipsButtonText, { color }]}>
                  {expandedTips === key ? 'Hide' : 'Tips'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
          <ScoreBar score={data.score} color={color} />
          <Text style={styles.categoryDescription}>{data.description}</Text>
          {expandedTips === key && data.tips && (
            <View style={styles.tipsContainer}>
              {data.tips.map((tip, i) => (
                <View key={i} style={styles.tipRow}>
                  <Text style={styles.tipBullet}>→</Text>
                  <Text style={styles.tipText}>{tip}</Text>
                </View>
              ))}
            </View>
          )}
        </View>
      ))}

      {/* CTA for non-pro */}
      {!isPro && (
        <TouchableOpacity style={styles.upgradeBanner} onPress={() => router.push('/analysis/upgrade')}>
          <LinearGradient
            colors={[Colors.primary, Colors.primaryDark]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.upgradeBannerGradient}
          >
            <Text style={styles.upgradeBannerText}>🔒 Unlock detailed tips & AI Coach</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      <TouchableOpacity
        style={styles.homeButton}
        onPress={() => router.replace('/(tabs)/home')}
      >
        <Text style={styles.homeButtonText}>Go to Dashboard →</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 20, paddingTop: 56, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 24 },
  closeText: { color: Colors.textSecondary, fontSize: 20, padding: 4 },
  pslCard: {
    borderRadius: 24,
    padding: 24,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: Colors.border,
    overflow: 'hidden',
    alignItems: 'center',
    backgroundColor: Colors.surface,
  },
  pslLabel: { color: Colors.textMuted, fontSize: 12, fontWeight: '600', letterSpacing: 1, marginBottom: 8 },
  pslLevel: { fontSize: 36, fontWeight: '900', marginBottom: 4 },
  pslScore: { color: Colors.text, fontSize: 18, fontWeight: '700', marginBottom: 20 },
  scaleContainer: { flexDirection: 'row', gap: 4, marginBottom: 16 },
  scaleBlock: { flex: 1, paddingVertical: 6, borderRadius: 6, alignItems: 'center', opacity: 0.3 },
  scaleBlockActive: { opacity: 1, transform: [{ scaleY: 1.15 }] },
  scaleLabel: { color: Colors.text, fontSize: 8, fontWeight: '700' },
  scaleLabelActive: { fontSize: 9 },
  pslDescription: { color: Colors.textSecondary, fontSize: 13, textAlign: 'center', lineHeight: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', color: Colors.text, marginBottom: 16 },
  categoryCard: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12, gap: 12 },
  categoryIcon: { fontSize: 24 },
  categoryInfo: { flex: 1 },
  categoryName: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  categoryLabel: { fontSize: 12, fontWeight: '600', marginTop: 2 },
  tipsButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  tipsButtonText: { fontSize: 12, fontWeight: '600' },
  categoryDescription: { color: Colors.textMuted, fontSize: 12, lineHeight: 18, marginTop: 8 },
  tipsContainer: { marginTop: 12, gap: 8, paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.border },
  tipRow: { flexDirection: 'row', gap: 8 },
  tipBullet: { color: Colors.primary, fontWeight: '700' },
  tipText: { color: Colors.textSecondary, fontSize: 13, flex: 1, lineHeight: 18 },
  upgradeBanner: { borderRadius: 16, overflow: 'hidden', marginBottom: 16, marginTop: 8 },
  upgradeBannerGradient: { paddingVertical: 16, alignItems: 'center' },
  upgradeBannerText: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  homeButton: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  homeButtonText: { color: Colors.text, fontSize: 15, fontWeight: '600' },
});

const resultStyles = StyleSheet.create({
  scoreBarContainer: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  scoreBarBg: { flex: 1, height: 6, backgroundColor: Colors.border, borderRadius: 3 },
  scoreBarFill: { height: 6, borderRadius: 3 },
  scoreNumber: { fontSize: 14, fontWeight: '700', width: 32 },
});
