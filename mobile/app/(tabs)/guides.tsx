import React, { useEffect, useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity, StyleSheet,
  FlatList, ActivityIndicator, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import * as ScreenCapture from 'expo-screen-capture';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { Guide } from '../../types';
import { t } from '../../i18n';

const SAMPLE_GUIDES: Guide[] = [
  {
    id: '1',
    title: 'Understanding Hormones for Better Appearance',
    content: '',
    category: 'Basics',
    tier: 'basic',
    readTime: 5,
    tags: ['hormones', 'basics', 'health'],
    createdAt: '2025-01-01',
  },
  {
    id: '2',
    title: 'The Ultimate Skincare Routine for Men',
    content: '',
    category: 'Grooming',
    tier: 'pro',
    readTime: 8,
    tags: ['skincare', 'grooming'],
    createdAt: '2025-01-02',
  },
  {
    id: '3',
    title: 'Mewing & Jawline Exercises: Complete Guide',
    content: '',
    category: 'Face',
    tier: 'pro',
    readTime: 12,
    tags: ['jawline', 'mewing', 'face'],
    createdAt: '2025-01-03',
  },
  {
    id: '4',
    title: 'Style Fundamentals: Fit, Color & Proportions',
    content: '',
    category: 'Style',
    tier: 'pro',
    readTime: 10,
    tags: ['style', 'fashion'],
    createdAt: '2025-01-04',
  },
  {
    id: '5',
    title: 'Posture Correction: 30-Day Protocol',
    content: '',
    category: 'Fitness',
    tier: 'pro',
    readTime: 7,
    tags: ['posture', 'fitness'],
    createdAt: '2025-01-05',
  },
  {
    id: '6',
    title: 'Sleep Optimization for Growth & Recovery',
    content: '',
    category: 'Lifestyle',
    tier: 'basic',
    readTime: 6,
    tags: ['sleep', 'recovery'],
    createdAt: '2025-01-06',
  },
  {
    id: '7',
    title: 'Face Fat Reduction: Diet & Training Protocol',
    content: '',
    category: 'Face',
    tier: 'pro',
    readTime: 9,
    tags: ['face fat', 'diet'],
    createdAt: '2025-01-07',
  },
  {
    id: '8',
    title: 'Mindset & Confidence: Building an Iron Frame',
    content: '',
    category: 'Mindset',
    tier: 'pro',
    readTime: 11,
    tags: ['mindset', 'confidence'],
    createdAt: '2025-01-08',
  },
];

const CATEGORIES = ['All', 'Basics', 'Grooming', 'Face', 'Style', 'Fitness', 'Lifestyle', 'Mindset'];

export default function GuidesScreen() {
  const { user } = useStore();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [guides, setGuides] = useState<Guide[]>(SAMPLE_GUIDES);
  const isPro = user?.tier === 'pro';
  const isInvite = user?.tier === 'invite_boost' || isPro;

  useEffect(() => {
    // Prevent screenshots in guides section for pro content
    ScreenCapture.preventScreenCaptureAsync();
    return () => {
      ScreenCapture.allowScreenCaptureAsync();
    };
  }, []);

  const filteredGuides = guides.filter((g) => {
    if (selectedCategory !== 'All' && g.category !== selectedCategory) return false;
    return true;
  });

  function canAccessGuide(guide: Guide): boolean {
    if (guide.tier === 'basic') return true;
    if (guide.tier === 'invite_boost' && isInvite) return true;
    if (guide.tier === 'pro' && isPro) return true;
    return false;
  }

  function handleGuidePress(guide: Guide) {
    if (canAccessGuide(guide)) {
      router.push({ pathname: '/guides/[id]', params: { id: guide.id } } as any);
    } else {
      router.push('/analysis/upgrade');
    }
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />

      <View style={styles.header}>
        <Text style={styles.headerTitle}>{t('guides.title')}</Text>
        {!isPro && (
          <TouchableOpacity
            style={styles.upgradeBadge}
            onPress={() => router.push('/analysis/upgrade')}
          >
            <Text style={styles.upgradeBadgeText}>🔒 Unlock All</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Screenshot protection notice */}
      <View style={styles.protectionBadge}>
        <Text style={styles.protectionText}>🛡️ Screen capture disabled for premium content</Text>
      </View>

      {/* Categories */}
      <FlatList
        data={CATEGORIES}
        horizontal
        showsHorizontalScrollIndicator={false}
        keyExtractor={(item) => item}
        contentContainerStyle={styles.categoriesList}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={[styles.categoryChip, selectedCategory === item && styles.categoryChipSelected]}
            onPress={() => setSelectedCategory(item)}
          >
            <Text style={[styles.categoryChipText, selectedCategory === item && styles.categoryChipTextSelected]}>
              {item}
            </Text>
          </TouchableOpacity>
        )}
        style={styles.categoriesContainer}
      />

      {/* Guides list */}
      <FlatList
        data={filteredGuides}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.guidesList}
        renderItem={({ item }) => {
          const accessible = canAccessGuide(item);
          return (
            <TouchableOpacity
              style={[styles.guideCard, !accessible && styles.guideCardLocked]}
              onPress={() => handleGuidePress(item)}
              activeOpacity={0.85}
            >
              <View style={styles.guideCardLeft}>
                <View style={styles.guideCategoryBadge}>
                  <Text style={styles.guideCategoryText}>{item.category}</Text>
                </View>
                <Text style={[styles.guideTitle, !accessible && styles.guideTitleLocked]}>
                  {item.title}
                </Text>
                <View style={styles.guideMeta}>
                  <Text style={styles.guideMetaText}>📖 {item.readTime} min read</Text>
                  {item.tier === 'pro' && (
                    <View style={styles.proTag}>
                      <Text style={styles.proTagText}>PRO</Text>
                    </View>
                  )}
                  {item.tier === 'basic' && (
                    <View style={styles.freeTag}>
                      <Text style={styles.freeTagText}>FREE</Text>
                    </View>
                  )}
                </View>
              </View>
              <Text style={styles.guideArrow}>{accessible ? '→' : '🔒'}</Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 56,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 24, fontWeight: '800', color: Colors.text },
  upgradeBadge: {
    backgroundColor: `${Colors.primary}20`,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  upgradeBadgeText: { color: Colors.primary, fontSize: 12, fontWeight: '700' },
  protectionBadge: {
    marginHorizontal: 20,
    backgroundColor: `${Colors.warning}15`,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: `${Colors.warning}30`,
  },
  protectionText: { color: Colors.warning, fontSize: 11, fontWeight: '600' },
  categoriesContainer: { marginBottom: 4 },
  categoriesList: { paddingHorizontal: 16, gap: 8, paddingBottom: 12 },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryChipSelected: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  categoryChipText: { color: Colors.textSecondary, fontSize: 13, fontWeight: '600' },
  categoryChipTextSelected: { color: Colors.text },
  guidesList: { paddingHorizontal: 16, gap: 12, paddingBottom: 100 },
  guideCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 12,
  },
  guideCardLocked: { opacity: 0.7 },
  guideCardLeft: { flex: 1, gap: 8 },
  guideCategoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: Colors.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  guideCategoryText: { color: Colors.textMuted, fontSize: 10, fontWeight: '700', letterSpacing: 0.5 },
  guideTitle: { color: Colors.text, fontSize: 15, fontWeight: '700', lineHeight: 20 },
  guideTitleLocked: { color: Colors.textSecondary },
  guideMeta: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  guideMetaText: { color: Colors.textMuted, fontSize: 12 },
  proTag: { backgroundColor: `${Colors.primary}20`, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  proTagText: { color: Colors.primary, fontSize: 10, fontWeight: '800' },
  freeTag: { backgroundColor: `${Colors.success}20`, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 },
  freeTagText: { color: Colors.success, fontSize: 10, fontWeight: '800' },
  guideArrow: { color: Colors.textMuted, fontSize: 18 },
});
