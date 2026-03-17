import React, { useState, useRef } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Dimensions,
  Animated, FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { ASSESSMENT_QUESTIONS } from '../../constants/TestQuestions';
import { t } from '../../i18n';

const { width } = Dimensions.get('window');

export default function TestScreen() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [selectedOptions, setSelectedOptions] = useState<(number | null)[]>(
    new Array(ASSESSMENT_QUESTIONS.length).fill(null)
  );
  const { setTestAnswer } = useStore();
  const progressAnim = useRef(new Animated.Value(0)).current;

  const question = ASSESSMENT_QUESTIONS[currentQuestion];
  const progress = ((currentQuestion + 1) / ASSESSMENT_QUESTIONS.length) * 100;

  function handleSelect(optionIndex: number) {
    const score = question.scores[optionIndex];
    setTestAnswer(currentQuestion, score);

    const newSelected = [...selectedOptions];
    newSelected[currentQuestion] = optionIndex;
    setSelectedOptions(newSelected);

    Animated.timing(progressAnim, {
      toValue: progress,
      duration: 300,
      useNativeDriver: false,
    }).start();

    setTimeout(() => {
      if (currentQuestion < ASSESSMENT_QUESTIONS.length - 1) {
        setCurrentQuestion(currentQuestion + 1);
      } else {
        router.push('/onboarding/photo');
      }
    }, 350);
  }

  function handleBack() {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    } else {
      router.back();
    }
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={handleBack} style={styles.backButton}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.progressText}>
          {currentQuestion + 1} / {ASSESSMENT_QUESTIONS.length}
        </Text>
      </View>

      {/* Progress bar */}
      <View style={styles.progressBarContainer}>
        <View style={styles.progressBarBg}>
          <Animated.View
            style={[
              styles.progressBarFill,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>

      {/* Category badge */}
      <View style={styles.categoryBadge}>
        <Text style={styles.categoryText}>
          {question.category.replace('_', ' ').toUpperCase()}
        </Text>
      </View>

      {/* Question */}
      <View style={styles.questionContainer}>
        <Text style={styles.questionNumber}>Question {currentQuestion + 1}</Text>
        <Text style={styles.questionText}>{question.text}</Text>
      </View>

      {/* Options */}
      <View style={styles.optionsContainer}>
        {question.options.map((option, index) => {
          const isSelected = selectedOptions[currentQuestion] === index;
          return (
            <TouchableOpacity
              key={index}
              style={[
                styles.optionCard,
                isSelected && styles.optionCardSelected,
              ]}
              onPress={() => handleSelect(index)}
              activeOpacity={0.8}
            >
              <View style={[styles.optionDot, isSelected && styles.optionDotSelected]}>
                {isSelected && <View style={styles.optionDotInner} />}
              </View>
              <Text style={[styles.optionText, isSelected && styles.optionTextSelected]}>
                {option}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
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
    paddingBottom: 16,
  },
  backButton: { padding: 8 },
  backText: { color: Colors.text, fontSize: 22 },
  progressText: { color: Colors.textSecondary, fontSize: 14, fontWeight: '600' },
  progressBarContainer: { paddingHorizontal: 20, marginBottom: 24 },
  progressBarBg: {
    height: 4,
    backgroundColor: Colors.border,
    borderRadius: 2,
  },
  progressBarFill: {
    height: 4,
    backgroundColor: Colors.primary,
    borderRadius: 2,
  },
  categoryBadge: {
    marginHorizontal: 20,
    marginBottom: 8,
    alignSelf: 'flex-start',
    backgroundColor: Colors.surface,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryText: { color: Colors.primary, fontSize: 11, fontWeight: '700', letterSpacing: 1 },
  questionContainer: { paddingHorizontal: 20, marginBottom: 32 },
  questionNumber: { color: Colors.textMuted, fontSize: 13, marginBottom: 8 },
  questionText: {
    fontSize: 22,
    fontWeight: '700',
    color: Colors.text,
    lineHeight: 30,
  },
  optionsContainer: { paddingHorizontal: 20, gap: 12 },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: Colors.border,
    gap: 14,
  },
  optionCardSelected: {
    borderColor: Colors.primary,
    backgroundColor: `${Colors.primary}15`,
  },
  optionDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: Colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  optionDotSelected: { borderColor: Colors.primary },
  optionDotInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: Colors.primary,
  },
  optionText: { color: Colors.textSecondary, fontSize: 15, flex: 1, lineHeight: 20 },
  optionTextSelected: { color: Colors.text, fontWeight: '600' },
});
