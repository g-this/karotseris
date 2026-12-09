// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import type { EntryKind } from '../../domain/types.ts';
import { ENTRY_LABEL, todayISO } from '../../labels.ts';
import { needsPro, useIsPro } from '../../pro.ts';
import { useData } from '../../store/data.tsx';
import { useTheme } from '../../theme.ts';
import { Chip, IconTile, Screen, Section } from '../../ui.tsx';

const euro = (n: number) => `€${n.toLocaleString('el-GR', { maximumFractionDigits: 2 })}`;

export default function Costs() {
  const t = useTheme();
  const router = useRouter();
  const { data } = useData();
  const isPro = useIsPro();
  const thisYear = todayISO().slice(0, 4);
  const years = [...new Set([thisYear, ...data.entries.filter((e) => e.cost).map((e) => e.date.slice(0, 4))])].sort().reverse();
  const [year, setYear] = useState(thisYear);

  const entries = data.entries.filter((e) => e.date.startsWith(year) && e.cost);
  const total = entries.reduce((s, e) => s + (e.cost ?? 0), 0);

  const byKind = new Map<EntryKind, number>();
  for (const e of entries) byKind.set(e.kind, (byKind.get(e.kind) ?? 0) + (e.cost ?? 0));
  const kinds = [...byKind.entries()].sort((a, b) => b[1] - a[1]);

  const byVehicle = data.vehicles
    .map((v) => ({ v, sum: entries.filter((e) => e.vehicleId === v.id).reduce((s, e) => s + (e.cost ?? 0), 0) }))
    .filter((x) => x.sum > 0)
    .sort((a, b) => b.sum - a.sum);
  const max = Math.max(1, ...kinds.map((k) => k[1]), ...byVehicle.map((x) => x.sum));

  const pickYear = (y: string) => {
    if (y !== thisYear && needsPro('costsHistory', data.vehicles.length, isPro)) router.push('/pro');
    else setYear(y);
  };

  return (
    <Screen tabs title="Έξοδα">
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {years.map((y) => (
          <Chip key={y} label={y} selected={y === year} onPress={() => pickYear(y)} />
        ))}
      </ScrollView>

      <View style={[styles.total, { backgroundColor: t.primary }]}>
        <Text style={[styles.totalLabel, { color: t.onPrimary }]}>ΣΥΝΟΛΟ {year}</Text>
        <Text style={[styles.totalValue, { color: t.onPrimary }]}>{euro(total)}</Text>
        <Text style={[styles.totalSub, { color: t.onPrimary }]}>{entries.length} καταχωρίσεις με κόστος</Text>
      </View>

      {kinds.length === 0 ? (
        <Text style={[styles.empty, { color: t.muted }]}>Πρόσθεσε κόστος στις καταχωρίσεις σου για να δεις τα έξοδα εδώ.</Text>
      ) : (
        <>
          <Section>Ανά κατηγορία</Section>
          {kinds.map(([kind, sum]) => (
            <View key={kind} style={[styles.bar, { backgroundColor: t.surface }]}>
              <IconTile icon={kind} tone={t.tones[kind]} size={36} radius={12} />
              <View style={styles.barBody}>
                <View style={styles.barHead}>
                  <Text style={[styles.barLabel, { color: t.text }]}>{ENTRY_LABEL[kind]}</Text>
                  <Text style={[styles.barValue, { color: t.text }]}>{euro(sum)}</Text>
                </View>
                <View style={[styles.track, { backgroundColor: t.surfaceHigh }]}>
                  <View style={[styles.fill, { width: `${(sum / max) * 100}%`, backgroundColor: t.tones[kind].fg }]} />
                </View>
              </View>
            </View>
          ))}

          {byVehicle.length > 1 ? (
            <>
              <Section>Ανά όχημα</Section>
              {byVehicle.map(({ v, sum }) => (
                <View key={v.id} style={[styles.bar, { backgroundColor: t.surface }]}>
                  <IconTile icon={v.kind} tone={t.tones.roadTax} size={36} radius={12} />
                  <View style={styles.barBody}>
                    <View style={styles.barHead}>
                      <Text style={[styles.barLabel, { color: t.text }]}>{v.name}</Text>
                      <Text style={[styles.barValue, { color: t.text }]}>{euro(sum)}</Text>
                    </View>
                    <View style={[styles.track, { backgroundColor: t.surfaceHigh }]}>
                      <View style={[styles.fill, { width: `${(sum / max) * 100}%`, backgroundColor: t.primaryText }]} />
                    </View>
                  </View>
                </View>
              ))}
            </>
          ) : null}
        </>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  chips: { gap: 8, paddingBottom: 16 },
  total: { borderRadius: 32, padding: 22 },
  totalLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  totalValue: { fontSize: 48, fontWeight: '800', letterSpacing: -1.5, marginTop: 4 },
  totalSub: { fontSize: 14, marginTop: 2 },
  empty: { fontSize: 15, lineHeight: 22, marginTop: 20 },
  bar: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, padding: 12, marginBottom: 6 },
  barBody: { flex: 1, gap: 8 },
  barHead: { flexDirection: 'row', justifyContent: 'space-between' },
  barLabel: { fontSize: 15 },
  barValue: { fontSize: 15, fontWeight: '700' },
  track: { height: 8, borderRadius: 4, overflow: 'hidden' },
  fill: { height: 8, borderRadius: 4 },
});
