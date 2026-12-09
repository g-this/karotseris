// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { Tabs, useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ErrorScreen } from '../../components/ErrorScreen.tsx';
import { Icon, type IconName } from '../../components/Icon.tsx';
import { useData } from '../../store/data.tsx';
import { useTheme } from '../../theme.ts';

export function ErrorBoundary(props: { error: Error; retry: () => void }) {
  return <ErrorScreen {...props} />;
}

const tabIcon = (name: IconName) => ({ color }: { color: string }) => <Icon name={name} size={22} color={color} />;

// Lime + button next to the floating tab bar: new entry for the vehicle selected on Home.
function Fab({ bottom }: { bottom: number }) {
  const t = useTheme();
  const router = useRouter();
  const { data, selectedId } = useData();
  const vehicleId = selectedId ?? data.vehicles[0]?.id;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel="Νέα καταχώριση"
      onPress={() => (vehicleId ? router.push({ pathname: '/entry/new', params: { vehicleId } }) : router.push('/vehicle/new'))}
      style={[styles.fab, { backgroundColor: t.primary, bottom }]}
    >
      <Icon name="plus" size={28} color={t.onPrimary} strokeWidth={2.4} />
    </Pressable>
  );
}

export default function TabsLayout() {
  const t = useTheme();
  const insets = useSafeAreaInsets();
  const bottom = Math.max(insets.bottom, 12) + 8;

  return (
    <View style={styles.flex}>
      <Tabs
        safeAreaInsets={{ bottom: 0 }}
        screenOptions={{
          headerShown: false,
          tabBarActiveTintColor: t.primaryText,
          tabBarInactiveTintColor: t.muted,
          tabBarActiveBackgroundColor: t.primaryContainer,
          tabBarLabelStyle: styles.label,
          tabBarItemStyle: styles.item,
          tabBarStyle: [styles.bar, { backgroundColor: t.nav, bottom }],
          sceneStyle: { backgroundColor: t.bg },
        }}
      >
        <Tabs.Screen name="index" options={{ title: 'Αρχική', tabBarIcon: tabIcon('home') }} />
        <Tabs.Screen name="garage" options={{ title: 'Γκαράζ', tabBarIcon: tabIcon('car') }} />
        <Tabs.Screen name="documents" options={{ title: 'Έγγραφα', tabBarIcon: tabIcon('docs') }} />
        <Tabs.Screen name="costs" options={{ title: 'Έξοδα', tabBarIcon: tabIcon('costs') }} />
      </Tabs>
      <Fab bottom={bottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  bar: {
    position: 'absolute',
    marginLeft: 16,
    marginRight: 90,
    height: 64,
    paddingTop: 0,
    paddingBottom: 0,
    paddingHorizontal: 4,
    borderRadius: 32,
    borderTopWidth: 0,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  item: { borderRadius: 22, marginVertical: 6, marginHorizontal: 2, overflow: 'hidden' },
  label: { fontSize: 11, fontWeight: '600' },
  fab: {
    position: 'absolute',
    right: 16,
    width: 64,
    height: 64,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
});
