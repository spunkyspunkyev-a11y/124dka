import { useEffect } from 'react';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { useStore } from '../store/useStore';
import { initI18n } from '../i18n';
import { registerForPushNotifications, scheduleHabitReminders } from '../services/notifications';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const { loadPersistedState, user, onboardingComplete } = useStore();

  useEffect(() => {
    async function init() {
      await loadPersistedState();
      initI18n();
      await SplashScreen.hideAsync();
      if (user) {
        await registerForPushNotifications();
        scheduleHabitReminders();
      }
    }
    init();
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <StatusBar style="light" backgroundColor="#0A0A0F" />
        <Stack
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: '#0A0A0F' },
            animation: 'fade',
          }}
        >
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="onboarding" />
          <Stack.Screen name="analysis" />
          <Stack.Screen name="(tabs)" />
        </Stack>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
