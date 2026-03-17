import { Stack } from 'expo-router';

export default function AnalysisLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="unlock" />
      <Stack.Screen name="upgrade" />
      <Stack.Screen name="result" />
      <Stack.Screen name="height" />
      <Stack.Screen name="invite" />
    </Stack>
  );
}
