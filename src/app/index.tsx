import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { entries, vehicles } from '../data/sample.ts';
import { upcomingReminders } from '../domain/reminders.ts';
import type { Reminder } from '../domain/types.ts';
import { formatDate, REMINDER_LABEL, todayISO } from '../labels.ts';
import { useTheme } from '../theme.ts';

function detail(r: Reminder): string {
  const parts = [formatDate(r.dueDate)];
  if (r.amount) parts.push(`€${r.amount}`);
  if (r.kmLeft != null) parts.push(`σε ${r.kmLeft.toLocaleString('el-GR')} χλμ`);
  return parts.join(' · ');
}

export default function Home() {
  const t = useTheme();
  const [vehicleId, setVehicleId] = useState(vehicles[0].id);
  const vehicle = vehicles.find((v) => v.id === vehicleId)!;
  const [next, ...rest] = upcomingReminders(vehicle, entries, todayISO());

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: t.bg }]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={[styles.brand, { color: t.text }]}>Καροτσέρης</Text>
        <Text style={[styles.title, { color: t.text }]}>
          Το γκαράζ <Text style={styles.titleBold}>σου</Text>
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          {vehicles.map((v) => {
            const selected = v.id === vehicleId;
            return (
              <Pressable
                key={v.id}
                onPress={() => setVehicleId(v.id)}
                style={[
                  styles.chip,
                  { backgroundColor: selected ? t.primary : t.surfaceHigh, borderRadius: selected ? 24 : 14 },
                ]}
              >
                <Text style={[styles.chipText, { color: selected ? t.onPrimary : t.text }]}>{v.name}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        {next ? (
          <View style={[styles.hero, { backgroundColor: t.primary }]}>
            <Text style={[styles.heroLabel, { color: t.onPrimary }]}>ΕΠΟΜΕΝΟ</Text>
            <Text style={[styles.heroTitle, { color: t.onPrimary }]}>{REMINDER_LABEL[next.kind]}</Text>
            {next.daysLeft < 0 ? (
              <Text style={[styles.heroDays, { color: t.onPrimary }]}>Έληξε</Text>
            ) : (
              <Text style={[styles.heroDays, { color: t.onPrimary }]}>
                {next.daysLeft} <Text style={styles.heroDaysUnit}>ημέρες</Text>
              </Text>
            )}
            <Text style={[styles.heroDetail, { color: t.onPrimary }]}>{detail(next)}</Text>
          </View>
        ) : (
          <Text style={[styles.empty, { color: t.muted }]}>Δεν υπάρχουν υπενθυμίσεις ακόμα.</Text>
        )}

        {rest.length > 0 && <Text style={[styles.section, { color: t.text }]}>Προσεχώς</Text>}
        {rest.map((r) => (
          <View key={r.kind} style={[styles.row, { backgroundColor: t.surface }]}>
            <View style={styles.rowText}>
              <Text style={[styles.rowTitle, { color: t.text }]}>{REMINDER_LABEL[r.kind]}</Text>
              <Text style={[styles.rowDetail, { color: t.muted }]}>{detail(r)}</Text>
            </View>
            <Text style={[styles.rowDays, { color: t.primaryText }]}>{r.daysLeft < 0 ? 'Έληξε' : `${r.daysLeft} ημ.`}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { padding: 16, paddingBottom: 40 },
  brand: { fontSize: 18, fontWeight: '600' },
  title: { fontSize: 40, fontWeight: '300', letterSpacing: -1, marginTop: 16, marginBottom: 16 },
  titleBold: { fontWeight: '700' },
  chips: { gap: 8, paddingBottom: 16 },
  chip: { height: 48, paddingHorizontal: 18, justifyContent: 'center' },
  chipText: { fontSize: 15, fontWeight: '600' },
  hero: { borderTopLeftRadius: 36, borderTopRightRadius: 36, borderBottomRightRadius: 36, borderBottomLeftRadius: 12, padding: 22 },
  heroLabel: { fontSize: 13, fontWeight: '600', letterSpacing: 1 },
  heroTitle: { fontSize: 18, fontWeight: '500', marginTop: 6 },
  heroDays: { fontSize: 64, fontWeight: '800', letterSpacing: -2, marginTop: 6 },
  heroDaysUnit: { fontSize: 22, fontWeight: '500', letterSpacing: 0 },
  heroDetail: { fontSize: 14, marginTop: 6 },
  empty: { fontSize: 15, marginTop: 16 },
  section: { fontSize: 20, fontWeight: '600', marginTop: 24, marginBottom: 8 },
  row: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, padding: 14, marginBottom: 4 },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 16 },
  rowDetail: { fontSize: 13, marginTop: 2 },
  rowDays: { fontSize: 13, fontWeight: '600' },
});
