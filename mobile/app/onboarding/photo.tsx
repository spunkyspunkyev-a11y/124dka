import React, { useState } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet, Image, Alert,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { Colors } from '../../constants/Colors';
import { useStore } from '../../store/useStore';
import { t } from '../../i18n';

export default function PhotoScreen() {
  const [photo, setPhoto] = useState<string | null>(null);
  const { setPhotoUri } = useStore();

  async function pickFromLibrary() {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo library access.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
      setPhotoUri(result.assets[0].uri);
    }
  }

  async function takePhoto() {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow camera access.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });
    if (!result.canceled) {
      setPhoto(result.assets[0].uri);
      setPhotoUri(result.assets[0].uri);
    }
  }

  function handleContinue() {
    router.push('/onboarding/analyzing');
  }

  return (
    <View style={styles.container}>
      <LinearGradient colors={['#0A0A0F', '#0D1B1E']} style={StyleSheet.absoluteFill} />

      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.backText}>←</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        <Text style={styles.title}>{t('test.photo.title')}</Text>
        <Text style={styles.subtitle}>{t('test.photo.subtitle')}</Text>

        <TouchableOpacity
          style={[styles.photoContainer, photo ? styles.photoContainerFilled : null]}
          onPress={pickFromLibrary}
          activeOpacity={0.8}
        >
          {photo ? (
            <Image source={{ uri: photo }} style={styles.photo} />
          ) : (
            <View style={styles.photoPlaceholder}>
              <Text style={styles.photoIcon}>👤</Text>
              <Text style={styles.photoPlaceholderText}>Tap to upload photo</Text>
            </View>
          )}
        </TouchableOpacity>

        {/* Tips */}
        <View style={styles.tipsContainer}>
          {[
            '✓ Front-facing, neutral expression',
            '✓ Good lighting (natural is best)',
            '✓ No filters or heavy editing',
            '✓ Hair out of face for better analysis',
          ].map((tip, i) => (
            <Text key={i} style={styles.tip}>{tip}</Text>
          ))}
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity style={styles.secondaryButton} onPress={takePhoto}>
            <Text style={styles.secondaryButtonText}>📷 {t('test.photo.camera')}</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.secondaryButton} onPress={pickFromLibrary}>
            <Text style={styles.secondaryButtonText}>🖼 {t('test.photo.upload')}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={[styles.continueButton, !photo && styles.continueButtonDisabled]}
          onPress={handleContinue}
          disabled={!photo}
        >
          <LinearGradient
            colors={photo ? [Colors.primary, Colors.primaryDark] : [Colors.border, Colors.border]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.continueGradient}
          >
            <Text style={styles.continueText}>{t('common.continue')}</Text>
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => router.push('/onboarding/analyzing')}>
          <Text style={styles.skipText}>{t('test.photo.skip')}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.background },
  header: { paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16 },
  backText: { color: Colors.text, fontSize: 22 },
  content: { flex: 1, paddingHorizontal: 24, alignItems: 'center' },
  title: { fontSize: 26, fontWeight: '800', color: Colors.text, marginBottom: 8, textAlign: 'center' },
  subtitle: { fontSize: 15, color: Colors.textSecondary, marginBottom: 32, textAlign: 'center', lineHeight: 22 },
  photoContainer: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: Colors.surface,
    borderWidth: 2,
    borderColor: Colors.border,
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
    overflow: 'hidden',
  },
  photoContainerFilled: { borderStyle: 'solid', borderColor: Colors.primary },
  photo: { width: '100%', height: '100%' },
  photoPlaceholder: { alignItems: 'center', gap: 8 },
  photoIcon: { fontSize: 40 },
  photoPlaceholderText: { color: Colors.textMuted, fontSize: 13 },
  tipsContainer: { gap: 8, marginBottom: 32, alignSelf: 'stretch' },
  tip: { color: Colors.textSecondary, fontSize: 13 },
  buttonsContainer: { flexDirection: 'row', gap: 12, marginBottom: 20, alignSelf: 'stretch' },
  secondaryButton: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  secondaryButtonText: { color: Colors.text, fontSize: 14, fontWeight: '600' },
  continueButton: { borderRadius: 16, overflow: 'hidden', alignSelf: 'stretch', marginBottom: 16 },
  continueButtonDisabled: { opacity: 0.5 },
  continueGradient: { paddingVertical: 18, alignItems: 'center' },
  continueText: { color: Colors.text, fontSize: 17, fontWeight: '700' },
  skipText: { color: Colors.textMuted, fontSize: 14, textDecorationLine: 'underline' },
});
