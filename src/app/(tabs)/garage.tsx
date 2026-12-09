// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { upcomingReminders } from '../../domain/reminders.ts';
import { VEHICLE_KIND_LABEL, reminderTitle, todayISO } from '../../labels.ts';
import { needsPro, useIsPro } from '../../pro.ts';
import { useData } from '../../store/data.tsx';
import { useSettings } from '../../store/settings.tsx';
import { useTheme } from '../../theme.ts';
import { Btn, IconTile, Screen } from '../../ui.tsx';

export default function Garage() {
  const t = useTheme();
  const router = useRouter();
  const { data } = useData();
  const { leadDays } = useSettings();
  const isPro = useIsPro();
  const today = todayISO();
  const year = today.slice(0, 4);
  const costThisYear = (vehicleId: string) =>
    data.entries.filter((e) => e.vehicleId === vehicleId && e.date.startsWith(year)).reduce((sum, e) => sum + (e.cost ?? 0), 0);
  const total = data.vehicles.reduce((sum, v) => sum + costThisYear(v.id), 0);
  const tileTones = [t.tones.roadTax, t.tones.insurance, t.tones.kteo, t.tones.tires];

  return (
    <Screen tabs>
      <View style={styles.header}>
        <Text style={[styles.title, { color: t.text }]}>Γκαράζ</Text>
        <Btn small icon="plus" label="Όχημα" onPress={() => router.push(needsPro('vehicle', data.vehicles.length, isPro) ? '/pro' : '/vehicle/new')} />
      </View>
      <Text style={[styles.sub, { color: t.muted }]}>
        {data.vehicles.length} οχήματα · €{total.toLocaleString('el-GR')} έξοδα {year}
      </Text>
      {data.vehicles.map((v, i) => {
        const specs = [VEHICLE_KIND_LABEL[v.kind], v.plate, v.year, v.cc && `${v.cc}cc`, v.hp && `${v.hp}hp`].filter(Boolean).join(' · ');
        const soon = upcomingReminders(v, data.entries, today, leadDays).slice(0, 4);
        return (
          <Pressable
            key={v.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/vehicle/[id]', params: { id: v.id } })}
            style={[styles.card, { backgroundColor: t.surface }]}
          >
            <View style={styles.cardTop}>
              <IconTile icon={v.kind} tone={tileTones[i % tileTones.length]} size={52} radius={i % 2 ? 26 : 18} />
              <View style={styles.cardText}>
                <Text style={[styles.name, { color: t.text }]}>{v.name}</Text>
                <Text style={[styles.specs, { color: t.muted }]}>{specs}</Text>
              </View>
            </View>
            <View style={styles.badges}>
              {soon.map((r) => {
                const tone = r.daysLeft < 0 ? { bg: t.dangerContainer, fg: t.danger } : r.daysLeft <= 30 ? t.tones[r.kind] : { bg: t.surfaceHigh, fg: t.text };
                return (
                  <Text key={`${r.kind}-${r.title ?? ''}`} style={[styles.badge, { backgroundColor: tone.bg, color: tone.fg }]}>
                    {reminderTitle(r)} · {r.daysLeft < 0 ? 'έληξε' : `${r.daysLeft} ημ.`}
                  </Text>
                );
              })}
            </View>
            <Text style={[styles.cost, { color: t.primaryText }]}>€{costThisYear(v.id).toLocaleString('el-GR')} φέτος</Text>
          </Pressable>
        );
      })}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 },
  title: { fontSize: 40, fontWeight: '300', letterSpacing: -1 },
  sub: { fontSize: 14, marginTop: 4, marginBottom: 16 },
  card: { borderRadius: 28, padding: 16, marginBottom: 10, gap: 12 },
  cardTop: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  cardText: { flex: 1 },
  name: { fontSize: 18, fontWeight: '600' },
  specs: { fontSize: 13, marginTop: 3 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  badge: { fontSize: 12, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, overflow: 'hidden' },
  cost: { fontSize: 13, fontWeight: '600' },
});
