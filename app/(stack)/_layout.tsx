import { Stack } from 'expo-router';

export default function StackLayout() {
  return (
    <Stack>
      <Stack.Screen name="my-journey" options={{ headerShown: false }} />
      <Stack.Screen name="weight-management" options={{ headerShown: false }} />
      <Stack.Screen name="weight-logs" options={{ headerShown: false }} />
      <Stack.Screen name="weight-settings" options={{ headerShown: false }} />
      <Stack.Screen name="weight-detail" options={{ headerShown: false }} />
    </Stack>
  );
}