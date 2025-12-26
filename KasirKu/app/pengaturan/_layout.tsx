import { Stack } from 'expo-router';

export default function PengaturanLayout() {
  return (
    <Stack>
      <Stack.Screen name="backup" options={{ headerShown: false }} />
      <Stack.Screen name="cetak-struk" options={{ headerShown: false }} />
      <Stack.Screen name="toko" options={{ headerShown: false }} />
    </Stack>
  );
}
