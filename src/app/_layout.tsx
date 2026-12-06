import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ensureNotificationPermission } from '../notifications.ts';
import { DataProvider } from '../store/data.tsx';
import { SettingsProvider } from '../store/settings.tsx';
import { useTheme } from '../theme.ts';

function ThemedStack() {
  const t = useTheme();
  return (
    <>
      <StatusBar style={t.mode === 'dark' ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: t.bg } }} />
    </>
  );
}

export default function RootLayout() {
  useEffect(() => {
    ensureNotificationPermission();
  }, []);

  return (
    <SettingsProvider>
      <DataProvider>
        <ThemedStack />
      </DataProvider>
    </SettingsProvider>
  );
}
