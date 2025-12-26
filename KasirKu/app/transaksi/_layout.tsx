import { Stack } from 'expo-router';

export default function TransaksiLayout() {
  return (
    <Stack>
      <Stack.Screen name="pembayaran" options={{ headerShown: false }} />
      <Stack.Screen name="scan" options={{ headerShown: false }} />
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
    </Stack>
  );
}
