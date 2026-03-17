import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, ScrollView, Alert,
} from 'react-native';
import * as StoreReview from 'expo-store-review';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';
import { HEIGHT_QUESTIONS } from '../../constants/TestQuestions';

export default function HeightScreen() {
  const { user } = useStore();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [result, setResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [reviewDone, setReviewDone] = useState(false);

  const isPro = user?.tier === 'pro';
  const question = HEIGHT_QUESTIONS[step];

  async function handleReview() {
    const available = await StoreReview.isAvailableAsync();
    if (available) {
      await StoreReview.requestReview();
      setReviewDone(true);
    }
  }

  async function handleSelect(optionIndex: number) {
    const newAnswers = [...answers, optionIndex];
    setAnswers(newAnswers);

    if (step < HEIGHT_QUESTIONS.length - 1) {
      setStep(step + 1);
    } else {
      // Calculate result
      setLoading(true);
      try {
        const prediction = await api.predictHeight(newAnswers);
        setResult(prediction);
      } catch {
        // Fallback calculation
        const fatherHeight = [165, 171, 179, 186, 193][newAnswers[1]] || 175;
        const motherHeight = [152, 159, 165, 170, 176][newAnswers[2]] || 162;
        const midParent = (fatherHeight + motherHeight) / 2;
        const predicted = Math.round(midParent + 6.5);
        setResult({ predictedHeight: predicted, confidence: 65, factors: ['Genetic midpoint calculation'] });
      } finally {
        setLoading(false);
      }
    }
  }

  if (!isPro && !reviewDone) {
    return (
      <View style={styles.container}>
        <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <View style={styles.gateContent}>
          <Text style={styles.gateIcon}>📏</Text>
          <Text style={styles.gateTitle}>Height Predictor</Text>
          <Text style={styles.gateText}>
            Leave a 5-star review to unlock the AI height predictor for free!
          </Text>
          <TouchableOpacity style={styles.reviewButton} onPress={handleReview}>
            <LinearGradient colors={[Colors.primary, Colors.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.reviewGradient}>
              <Text style={styles.reviewText}>⭐⭐⭐⭐⭐ Leave Review</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => router.push('/analysis/upgrade')}>
            <Text style={styles.upgradeText}>Or upgrade to Pro →</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  if (result) {
    const cmHeight = result.predictedHeight;
    const feet = Math.floor(cmHeight / 30.48);
    const inches = Math.round((cmHeight / 30.48 - feet) * 12);
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.resultContent}>
        <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />
        <TouchableOpacity style={styles.back} onPress={() => router.back()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Your Height Prediction</Text>
        <View style={styles.resultCard}>
          <LinearGradient colors={[`${Colors.primary}20`, `${Colors.primary}05`]} style={StyleSheet.absoluteFill} />
          <Text style={styles.heightValue}>{cmHeight} cm</Text>
          <Text style={styles.heightImperial}>{feet}'{inches}"</Text>
          <View style={styles.confidenceBadge}>
            <Text style={styles.confidenceText}>{result.confidence}% confidence</Text>
          </View>
        </View>
        <View style={styles.factorsCard}>
          <Text style={styles.factorsTitle}>Key Factors</Text>
          {(result.factors || []).map((f: string, i: number) => (
            <View key={i} style={styles.factorRow}>
              <Text style={styles.factorBullet}>•</Text>
              <Text style={styles.factorText}>{f}</Text>
            </View>
          ))}
        </View>
        <Text style={styles.disclaimer}>
          This is a prediction based on genetic and lifestyle factors. Actual height may vary.
        </Text>
        <TouchableOpacity style={styles.doneButton} onPress={() => router.back()}>
          <Text style={styles.doneText}>Done</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />
      <View style={styles.header}>
        <TouchableOpacity onPress={() => step > 0 ? setStep(step - 1) : router.back()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.progressText}>{step + 1} / {HEIGHT_QUESTIONS.length}</Text>
      </View>

      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${((step + 1) / HEIGHT_QUESTIONS.length) * 100}%` }]} />
        </View>
      </View>

      <View style={styles.questionContainer}>
        <Text style={styles.questionText}>{loading ? 'Calculating...' : question?.text}</Text>
      </View>

      <View style={styles.optionsContainer}>
        {question?.options.map((opt, i) => (
          <TouchableOpacity key={i} style={styles.optionCard} onPress={() => handleSelect(i)} activeOpacity={0.8}>
            <Text style={styles.optionText}>{opt}</Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  back: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16 },
  backText: { color: Colors.text, fontSize: 22 },
  gateContent: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  gateIcon: { fontSize: 60, marginBottom: 16 },
  gateTitle: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: 12 },
  gateText: { color: Colors.textSecondary, fontSize: 15, textAlign: 'center', marginBottom: 32, lineHeight: 22 },
  reviewButton: { borderRadius: 16, overflow: 'hidden', alignSelf: 'stretch', marginBottom: 16 },
  reviewGradient: { paddingVertical: 18, alignItems: 'center' },
  reviewText: { color: Colors.text, fontSize: 16, fontWeight: '700' },
  upgradeText: { color: Colors.primary, fontSize: 14, textDecorationLine: 'underline' },
  resultContent: { padding: 24, paddingTop: 56, alignItems: 'center', paddingBottom: 40 },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: 24 },
  resultCard: {
    borderRadius: 24,
    padding: 40,
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: `${Colors.primary}30`,
    overflow: 'hidden',
    marginBottom: 20,
    alignSelf: 'stretch',
  },
  heightValue: { fontSize: 56, fontWeight: '900', color: Colors.primary },
  heightImperial: { color: Colors.textSecondary, fontSize: 22, fontWeight: '700', marginTop: 4 },
  confidenceBadge: { marginTop: 16, backgroundColor: `${Colors.success}20`, paddingHorizontal: 16, paddingVertical: 6, borderRadius: 12 },
  confidenceText: { color: Colors.success, fontSize: 13, fontWeight: '700' },
  factorsCard: { backgroundColor: Colors.surface, borderRadius: 16, padding: 20, marginBottom: 20, alignSelf: 'stretch', borderWidth: 1, borderColor: Colors.border },
  factorsTitle: { color: Colors.text, fontSize: 15, fontWeight: '700', marginBottom: 12 },
  factorRow: { flexDirection: 'row', gap: 8, marginBottom: 6 },
  factorBullet: { color: Colors.primary },
  factorText: { color: Colors.textSecondary, fontSize: 13, flex: 1 },
  disclaimer: { color: Colors.textMuted, fontSize: 11, textAlign: 'center', marginBottom: 24 },
  doneButton: { backgroundColor: Colors.surface, borderRadius: 16, paddingVertical: 16, paddingHorizontal: 32, borderWidth: 1, borderColor: Colors.border },
  doneText: { color: Colors.text, fontSize: 15, fontWeight: '700' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16 },
  progressText: { color: Colors.textSecondary, fontSize: 14, fontWeight: '600' },
  progressBarContainer: { paddingHorizontal: 20, marginBottom: 32 },
  progressBarBg: { height: 4, backgroundColor: Colors.border, borderRadius: 2 },
  progressBarFill: { height: 4, backgroundColor: Colors.primary, borderRadius: 2 },
  questionContainer: { paddingHorizontal: 20, marginBottom: 24 },
  questionText: { fontSize: 22, fontWeight: '700', color: Colors.text, lineHeight: 30 },
  optionsContainer: { paddingHorizontal: 20, gap: 12 },
  optionCard: { backgroundColor: Colors.surface, borderRadius: 16, padding: 18, borderWidth: 1, borderColor: Colors.border },
  optionText: { color: Colors.textSecondary, fontSize: 15 },
});
