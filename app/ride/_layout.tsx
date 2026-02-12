import { Stack } from 'expo-router';
import { Colors } from '@/src/constants';

export default function RideLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.white },
        headerTitleStyle: { fontWeight: '600', color: Colors.text },
        headerTintColor: Colors.primary,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="create" options={{ headerTitle: 'Tao chuyen di' }} />
      <Stack.Screen name="search" options={{ headerTitle: 'Tim chuyen di' }} />
      <Stack.Screen name="[id]" options={{ headerTitle: 'Chi tiet chuyen di' }} />
    </Stack>
  );
}
