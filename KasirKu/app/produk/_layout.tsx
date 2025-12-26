import { Stack } from 'expo-router';

export default function ProdukLayout() {
  return (
    <Stack>
      <Stack.Screen name="[id]" options={{ headerShown: false }} />
      <Stack.Screen name="tambah" options={{ headerShown: false }} />
    </Stack>
  );
}
