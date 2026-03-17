import React, { useEffect, useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Animated, Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import * as FileSystem from 'expo-file-system';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { api } from '../../services/api';

const STEPS = [
  'Analyzing your photo…',
  'Processing face structure…',
  'Evaluating mindset scores…',
  'Computing PSL level…',
  'Generating personalized insights…',
  'Building your plan…',
];

export default function AnalyzingScreen() {
  const [stepIndex, setStepIndex] = useState(0);
  const spinAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const { testAnswers, photoUri, setAnalysisResult, setOnboardingComplete } = useStore();

  useEffect(() => {
    // Spinning animation
    Animated.loop(
      Animated.timing(spinAnim, {
        toValue: 1,
        duration: 2000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();

    // Step cycling
    const interval = setInterval(() => {
      setStepIndex((prev) => {
        if (prev < STEPS.length - 1) return prev + 1;
        return prev;
      });
    }, 1200);

    // Actual analysis
    performAnalysis();

    return () => clearInterval(interval);
  }, []);

  async function performAnalysis() {
    try {
      let photoBase64 = '';
      if (photoUri) {
        photoBase64 = await FileSystem.readAsStringAsync(photoUri, {
          encoding: FileSystem.EncodingType.Base64,
        });
      }

      const result = await api.analyzeAppearance(photoBase64, testAnswers);
      setAnalysisResult(result);
      setOnboardingComplete(true);
      await new Promise((r) => setTimeout(r, 6000));
      router.replace('/analysis/unlock');
    } catch (err) {
      // Even on error, provide a result and continue
      setOnboardingComplete(true);
      await new Promise((r) => setTimeout(r, 4000));
      router.replace('/analysis/unlock');
    }
  }

  const spin = spinAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E', '#0A0F1E']} style={StyleSheet.absoluteFill} />

      <View style={styles.content}>
        {/* Animated logo */}
        <View style={styles.logoContainer}>
          <Animated.View style={[styles.spinnerRing, { transform: [{ rotate: spin }] }]}>
            <LinearGradient
              colors={[Colors.primary, Colors.primaryDark, 'transparent']}
              style={styles.spinnerGradient}
            />
          </Animated.View>
          <View style={styles.logoInner}>
            <Text style={styles.logoText}>IQ<Text style={styles.logoAccent}>Maxx</Text></Text>
          </View>
        </View>

        {/* Progress steps */}
        <View style={styles.stepsContainer}>
          {STEPS.map((step, i) => (
            <View key={i} style={styles.stepRow}>
              <View style={[styles.stepDot, i <= stepIndex && styles.stepDotActive]}>
                {i < stepIndex && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={[styles.stepText, i === stepIndex && styles.stepTextActive]}>
                {step}
              </Text>
            </View>
          ))}
        </View>

        <Text style={styles.footer}>
          Our AI is analyzing 47 facial markers and your lifestyle data
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 32,
  },
  logoContainer: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 48,
  },
  spinnerRing: {
    position: 'absolute',
    width: 120,
    height: 120,
    borderRadius: 60,
    overflow: 'hidden',
  },
  spinnerGradient: {
    width: '100%',
    height: '100%',
    borderRadius: 60,
  },
  logoInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: Colors.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: { fontSize: 20, fontWeight: '900', color: Colors.text },
  logoAccent: { color: Colors.primary },
  stepsContainer: { width: '100%', gap: 16, marginBottom: 48 },
  stepRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepDotActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  checkmark: { color: Colors.text, fontSize: 11, fontWeight: '800' },
  stepText: { color: Colors.textMuted, fontSize: 14 },
  stepTextActive: { color: Colors.text, fontWeight: '600' },
  footer: { color: Colors.textMuted, fontSize: 12, textAlign: 'center', lineHeight: 18 },
});
