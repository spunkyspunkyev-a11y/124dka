import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { api } from './api';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) return null;

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') return null;

  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'IQMaxx',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: '#00BFA5',
    });
  }

  const token = (await Notifications.getExpoPushTokenAsync()).data;
  await api.registerPushToken(token, Platform.OS);
  return token;
}

export function scheduleHabitReminders() {
  // Water reminder every 2 hours
  Notifications.scheduleNotificationAsync({
    content: {
      title: 'IQMaxx 💧',
      body: "Don't forget to drink water!",
      sound: true,
    },
    trigger: {
      hour: 10,
      minute: 0,
      repeats: true,
    },
  });

  // Posture reminder
  Notifications.scheduleNotificationAsync({
    content: {
      title: 'IQMaxx 🧘',
      body: 'Check your posture right now!',
      sound: true,
    },
    trigger: {
      hour: 14,
      minute: 0,
      repeats: true,
    },
  });

  // Sleep reminder
  Notifications.scheduleNotificationAsync({
    content: {
      title: 'IQMaxx 😴',
      body: "It's time to wind down for bed.",
      sound: true,
    },
    trigger: {
      hour: 22,
      minute: 30,
      repeats: true,
    },
  });

  // Daily task reminder
  Notifications.scheduleNotificationAsync({
    content: {
      title: 'IQMaxx ✅',
      body: 'You have daily tasks waiting for you!',
      sound: true,
    },
    trigger: {
      hour: 9,
      minute: 0,
      repeats: true,
    },
  });
}

export async function cancelAllNotifications() {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
