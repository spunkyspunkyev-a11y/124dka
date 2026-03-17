import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';
import { t } from '../../i18n';

type Plan = 'yearly' | 'monthly';

export default function UpgradeScreen() {
  const [selectedPlan, setSelectedPlan] = useState<Plan>('yearly');
  const [promoCode, setPromoCode] = useState('');
  const [loading, setLoading] = useState(false);
  const { updateUserTier } = useStore();

  async function handlePurchase() {
    setLoading(true);
    try {
      // In production: integrate RevenueCat SDK here
      // For now, simulate purchase flow
      Alert.alert(
        'Purchase',
        `Subscribe to ${selectedPlan === 'yearly' ? '$39.99/year' : '$7.99/month'} plan?`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Subscribe',
            onPress: async () => {
              updateUserTier('pro');
              router.replace('/analysis/result');
            },
          },
        ]
      );
    } catch (err) {
      Alert.alert('Error', 'Purchase failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  const plans: { id: Plan; price: string; period: string; sub: string; badge?: string }[] = [
    {
      id: 'yearly',
      price: '$0.77',
      period: '/week',
      sub: 'Billed $39.99/year',
      badge: 'BEST VALUE',
    },
    {
      id: 'monthly',
      price: '$7.99',
      period: '/month',
      sub: 'Cancel anytime',
    },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />

      <TouchableOpacity style={styles.back} onPress={() => router.back()}>
        <Text style={styles.backText}>←</Text>
      </TouchableOpacity>

      <Text style={styles.title}>{t('analysis.upgrade.title')}</Text>
      <Text style={styles.subtitle}>{t('analysis.upgrade.subtitle')}</Text>

      {/* Before/After */}
      <View style={styles.beforeAfterContainer}>
        <View style={styles.beforeCard}>
          <View style={styles.beforePhoto} />
          <Text style={styles.beforeLabel}>Jan 2025</Text>
        </View>
        <Text style={styles.arrowText}>→</Text>
        <View style={styles.afterCard}>
          <View style={styles.afterPhoto} />
          <Text style={styles.afterLabel}>March 2025</Text>
        </View>
      </View>
      <Text style={styles.beforeAfterCaption}>Real users. Real results.</Text>

      {/* Features */}
      <View style={styles.featuresContainer}>
        {[
          '✓ Full PSL Score (Low/Mid/High)',
          '✓ All category breakdowns',
          '✓ Unlimited AI Coach',
          '✓ Complete Lux Guides library',
          '✓ Daily tasks & gamification',
          '✓ Smart habit reminders',
          '✓ Height predictor',
          '✓ Weekly challenges & badges',
        ].map((feature, i) => (
          <Text key={i} style={styles.feature}>{feature}</Text>
        ))}
      </View>

      {/* Plans */}
      <View style={styles.plansContainer}>
        {plans.map((plan) => (
          <TouchableOpacity
            key={plan.id}
            style={[styles.planCard, selectedPlan === plan.id && styles.planCardSelected]}
            onPress={() => setSelectedPlan(plan.id)}
            activeOpacity={0.85}
          >
            {plan.badge && (
              <View style={styles.planBadge}>
                <Text style={styles.planBadgeText}>{plan.badge}</Text>
              </View>
            )}
            <View style={styles.planRadio}>
              {selectedPlan === plan.id && <View style={styles.planRadioInner} />}
            </View>
            <View style={styles.planInfo}>
              <View style={styles.planPriceRow}>
                <Text style={styles.planPrice}>{plan.price}</Text>
                <Text style={styles.planPeriod}>{plan.period}</Text>
              </View>
              <Text style={styles.planSub}>{plan.sub}</Text>
            </View>
          </TouchableOpacity>
        ))}
      </View>

      {/* CTA */}
      <TouchableOpacity
        style={styles.ctaButton}
        onPress={handlePurchase}
        disabled={loading}
        activeOpacity={0.85}
      >
        <LinearGradient
          colors={[Colors.primary, Colors.primaryDark]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.ctaGradient}
        >
          <Text style={styles.ctaText}>
            {loading ? 'Processing...' : `Start Pro — ${selectedPlan === 'yearly' ? '$39.99/yr' : '$7.99/mo'}`}
          </Text>
        </LinearGradient>
      </TouchableOpacity>

      <Text style={styles.terms}>
        Subscription auto-renews. Cancel anytime in App Store / Google Play settings.
      </Text>

      <TouchableOpacity onPress={() => router.replace('/(tabs)/home')}>
        <Text style={styles.skipText}>Continue with Basic</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: { padding: 24, paddingTop: 56, paddingBottom: 40 },
  back: { marginBottom: 24 },
  backText: { color: Colors.text, fontSize: 22 },
  title: { fontSize: 28, fontWeight: '800', color: Colors.text, marginBottom: 8 },
  subtitle: { fontSize: 15, color: Colors.textSecondary, marginBottom: 24, lineHeight: 22 },
  beforeAfterContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 8,
    gap: 12,
  },
  beforeCard: { alignItems: 'center', gap: 6 },
  afterCard: { alignItems: 'center', gap: 6 },
  beforePhoto: { width: 80, height: 80, borderRadius: 12, backgroundColor: Colors.surface, borderWidth: 1, borderColor: Colors.border },
  afterPhoto: { width: 80, height: 80, borderRadius: 12, backgroundColor: `${Colors.primary}30`, borderWidth: 2, borderColor: Colors.primary },
  beforeLabel: { color: Colors.textMuted, fontSize: 11 },
  afterLabel: { color: Colors.primary, fontSize: 11, fontWeight: '600' },
  arrowText: { color: Colors.primary, fontSize: 24, fontWeight: '700' },
  beforeAfterCaption: { color: Colors.textMuted, fontSize: 12, textAlign: 'center', marginBottom: 24 },
  featuresContainer: { gap: 10, marginBottom: 28 },
  feature: { color: Colors.textSecondary, fontSize: 14, lineHeight: 20 },
  plansContainer: { gap: 12, marginBottom: 24 },
  planCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 18,
    borderWidth: 2,
    borderColor: Colors.border,
    gap: 14,
    position: 'relative',
  },
  planCardSelected: { borderColor: Colors.primary, backgroundColor: `${Colors.primary}10` },
  planBadge: {
    position: 'absolute',
    top: -10,
    right: 16,
    backgroundColor: Colors.primary,
    paddingHorizontal: 10,
    paddingVertical: 3,
    borderRadius: 8,
  },
  planBadgeText: { color: Colors.text, fontSize: 10, fontWeight: '800', letterSpacing: 0.5 },
  planRadio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  planRadioInner: { width: 10, height: 10, borderRadius: 5, backgroundColor: Colors.primary },
  planInfo: { flex: 1 },
  planPriceRow: { flexDirection: 'row', alignItems: 'baseline', gap: 4 },
  planPrice: { color: Colors.text, fontSize: 26, fontWeight: '800' },
  planPeriod: { color: Colors.textSecondary, fontSize: 14 },
  planSub: { color: Colors.textMuted, fontSize: 12, marginTop: 2 },
  ctaButton: { borderRadius: 16, overflow: 'hidden', marginBottom: 14 },
  ctaGradient: { paddingVertical: 18, alignItems: 'center' },
  ctaText: { color: Colors.text, fontSize: 17, fontWeight: '700' },
  terms: { color: Colors.textMuted, fontSize: 11, textAlign: 'center', marginBottom: 16, lineHeight: 16 },
  skipText: { color: Colors.textMuted, fontSize: 13, textAlign: 'center', textDecorationLine: 'underline' },
});
