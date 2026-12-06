import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ensureNotificationPermission } from '../notifications.ts';
import { DataProvider } from '../store/data.tsx';

export default function RootLayout() {
  useEffect(() => {
    ensureNotificationPermission();
  }, []);

  return (
    <DataProvider>
      <StatusBar style="auto" />
      <Stack screenOptions={{ headerShown: false }} />
    </DataProvider>
  );
}
