// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { ErrorScreen } from '../components/ErrorScreen.tsx';
import { ensureNotificationPermission } from '../notifications.ts';
import { DataProvider } from '../store/data.tsx';
import { SettingsProvider } from '../store/settings.tsx';
import { useTheme } from '../theme.ts';

export function ErrorBoundary(props: { error: Error; retry: () => void }) {
  return <ErrorScreen {...props} />;
}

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
