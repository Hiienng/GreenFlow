import { Stack } from 'expo-router';
import { Colors } from '@/src/constants';

export default function BookingLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: Colors.white },
        headerTitleStyle: { fontWeight: '600', color: Colors.text },
        headerTintColor: Colors.primary,
        contentStyle: { backgroundColor: Colors.background },
      }}
    >
      <Stack.Screen name="[id]" options={{ headerTitle: 'Chi tiet dat chuyen' }} />
    </Stack>
  );
}
