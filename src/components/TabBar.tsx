import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useData } from '../store/data.tsx';
import { useTheme } from '../theme.ts';
import { Icon, type IconName } from './Icon.tsx';

const TABS: Record<string, { icon: IconName; label: string }> = {
  index: { icon: 'home', label: 'Αρχική' },
  garage: { icon: 'car', label: 'Γκαράζ' },
  documents: { icon: 'docs', label: 'Έγγραφα' },
  costs: { icon: 'costs', label: 'Έξοδα' },
};

// Floating Material 3 Expressive style bar with the lime + button.
export function TabBar({ state, navigation }: { state: { index: number; routes: { key: string; name: string }[] }; navigation: { navigate: (name: string) => void } }) {
  const t = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { data, selectedId } = useData();
  const vehicleId = selectedId ?? data.vehicles[0]?.id;

  return (
    <View style={[styles.wrap, { bottom: Math.max(insets.bottom, 12) + 8 }]} pointerEvents="box-none">
      <View style={[styles.bar, { backgroundColor: t.nav }]}>
        {state.routes.map((route, i) => {
          const tab = TABS[route.name];
          if (!tab) return null;
          const focused = state.index === i;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityLabel={tab.label}
              accessibilityState={{ selected: focused }}
              onPress={() => navigation.navigate(route.name)}
              style={[styles.tab, focused ? { backgroundColor: t.primaryContainer } : null]}
            >
              <Icon name={tab.icon} size={22} color={focused ? t.primaryText : t.muted} />
              {focused ? <Text style={[styles.label, { color: t.primaryText }]}>{tab.label}</Text> : null}
            </Pressable>
          );
        })}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Νέα καταχώριση"
        onPress={() =>
          vehicleId
            ? router.push({ pathname: '/entry/new', params: { vehicleId } })
            : router.push('/vehicle/new')
        }
        style={[styles.fab, { backgroundColor: t.primary }]}
      >
        <Icon name="plus" size={28} color={t.onPrimary} strokeWidth={2.4} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { position: 'absolute', left: 16, right: 16, flexDirection: 'row', alignItems: 'center', gap: 10 },
  bar: {
    flex: 1,
    height: 64,
    borderRadius: 32,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingHorizontal: 6,
    elevation: 8,
    shadowColor: '#000',
    shadowOpacity: 0.25,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 6 },
  },
  tab: { height: 44, minWidth: 48, paddingHorizontal: 12, borderRadius: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  label: { fontSize: 13, fontWeight: '700' },
  fab: {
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
