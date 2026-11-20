import { Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold, useFonts } from '@expo-google-fonts/geist';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StoreProvider, useStore } from '@/lib/store';
import { C } from '@/lib/theme';
import { ToastProvider } from '@/lib/toast';

const sheet = {
  presentation: 'transparentModal',
  animation: 'none',
  contentStyle: { backgroundColor: 'transparent' },
} as const;

function Root() {
  const { ready } = useStore();
  if (!ready) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return (
    <>
      <StatusBar style="dark" />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg } }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade', gestureEnabled: false }} />
        <Stack.Screen name="habit/[id]" options={{ animation: 'slide_from_right' }} />
        <Stack.Screen name="habit-form" options={sheet} />
        <Stack.Screen name="goal-form" options={sheet} />
        <Stack.Screen name="edit-name" options={sheet} />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  const [loaded] = useFonts({ Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold });
  return (
    <SafeAreaProvider>
      <ToastProvider>
        <StoreProvider>{loaded ? <Root /> : <View style={{ flex: 1, backgroundColor: C.bg }} />}</StoreProvider>
      </ToastProvider>
    </SafeAreaProvider>
  );
}
