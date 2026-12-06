import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, ScrollView, StyleSheet, Text, View } from 'react-native';
import { actionsFor, runAction } from '../actions.ts';
import { upcomingReminders } from '../domain/reminders.ts';
import { REMINDERS_BY_VEHICLE } from '../domain/rules.ts';
import type { Reminder } from '../domain/types.ts';
import { formatDate, REMINDER_LABEL, todayISO } from '../labels.ts';
import { needsPro, useIsPro } from '../pro.ts';
import { useData } from '../store/data.tsx';
import { useTheme } from '../theme.ts';
import { Btn, Chip, Row, Screen, Section } from '../ui.tsx';

function detail(r: Reminder): string {
  const parts = [formatDate(r.dueDate)];
  if (r.amount) parts.push(`€${r.amount}`);
  if (r.kmLeft != null) parts.push(r.kmLeft > 0 ? `σε ${r.kmLeft.toLocaleString('el-GR')} χλμ` : 'πέρασαν τα χλμ');
  return parts.join(' · ');
}

const daysText = (d: number) => (d < 0 ? 'Έληξε' : d === 0 ? 'Σήμερα' : `${d} ημ.`);

export default function Home() {
  const t = useTheme();
  const router = useRouter();
  const { data, ready } = useData();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const isPro = useIsPro();
  const goAddVehicle = () =>
    router.push(needsPro('vehicle', data.vehicles.length, isPro) ? '/pro' : '/vehicle/new');
  const logo = (
    <View style={styles.brandRow}>
      <Image
        source={t.bg === '#0F1013' ? require('../../assets/images/karotseris-logo-dark.png') : require('../../assets/images/karotseris-logo-light.png')}
        style={styles.logo}
        accessibilityIgnoresInvertColors
      />
      <Text style={[styles.brand, { color: t.text }]}>Καροτσέρης</Text>
    </View>
  );

  if (!ready) return <Screen>{null}</Screen>;

  if (data.vehicles.length === 0) {
    return (
      <Screen>
        {logo}
        <Text style={[styles.title, { color: t.text }]}>
          Το γκαράζ <Text style={styles.bold}>σου</Text>
        </Text>
        <Text style={[styles.empty, { color: t.muted }]}>
          Πρόσθεσε το πρώτο σου όχημα για να ξεκινήσουν οι υπενθυμίσεις για ΚΤΕΟ, ασφάλεια, τέλη, λάστιχα και service.
        </Text>
        <Btn label="+ Πρόσθεσε όχημα" onPress={goAddVehicle} />
      </Screen>
    );
  }

  const vehicle = data.vehicles.find((v) => v.id === selectedId) ?? data.vehicles[0];
  const reminders = upcomingReminders(vehicle, data.entries, todayISO());
  const [next, ...rest] = reminders;
  const missing = REMINDERS_BY_VEHICLE[vehicle.kind].filter(
    (k) => !reminders.some((r) => r.kind === k) && !(k === 'roadTax' && !vehicle.roadTaxAmount),
  );
  const addEntry = (kind?: string) =>
    router.push({ pathname: '/entry/new', params: kind ? { vehicleId: vehicle.id, kind } : { vehicleId: vehicle.id } });

  return (
    <Screen
      right={<Btn small variant="tonal" label="Γκαράζ" onPress={() => router.push('/garage')} />}
      footer={<Btn label="+ Νέα καταχώριση" onPress={() => addEntry()} />}
    >
      {logo}
      <Text style={[styles.title, { color: t.text }]}>
        Το γκαράζ <Text style={styles.bold}>σου</Text>
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {data.vehicles.map((v) => (
          <Chip key={v.id} label={v.name} selected={v.id === vehicle.id} onPress={() => setSelectedId(v.id)} />
        ))}
        <Chip label="+" onPress={goAddVehicle} />
      </ScrollView>

      {next ? (
        <View style={[styles.hero, { backgroundColor: t.primary }]}>
          <Text style={[styles.heroLabel, { color: t.onPrimary }]}>ΕΠΟΜΕΝΟ</Text>
          <Text style={[styles.heroTitle, { color: t.onPrimary }]}>{REMINDER_LABEL[next.kind]}</Text>
          {next.daysLeft < 0 ? (
            <Text style={[styles.heroDays, { color: t.onPrimary }]}>Έληξε</Text>
          ) : (
            <Text style={[styles.heroDays, { color: t.onPrimary }]}>
              {next.daysLeft} <Text style={styles.heroUnit}>ημέρες</Text>
            </Text>
          )}
          <Text style={[styles.heroDetail, { color: t.onPrimary }]}>{detail(next)}</Text>
          <Row>
            <Btn small variant="onPrimary" label="Έγινε / Πλήρωσα" onPress={() => addEntry(next.kind)} />
            {actionsFor(next.kind, vehicle.kind).map((a) => (
              <Btn key={a.label} small variant="onPrimary" label={a.label} onPress={() => runAction(a)} />
            ))}
          </Row>
        </View>
      ) : null}

      {rest.length > 0 ? <Section>Προσεχώς</Section> : null}
      {rest.map((r) => {
        const tone = t.tones[r.kind];
        return (
          <View key={r.kind} style={[styles.row, { backgroundColor: t.surface }]}>
            <View style={styles.rowTop}>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: t.text }]}>{REMINDER_LABEL[r.kind]}</Text>
                <Text style={[styles.rowDetail, { color: t.muted }]}>{detail(r)}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: tone.bg }]}>
                <Text style={[styles.badgeText, { color: tone.fg }]}>{daysText(r.daysLeft)}</Text>
              </View>
            </View>
            <Row>
              {actionsFor(r.kind, vehicle.kind).map((a) => (
                <Btn key={a.label} small variant="tonal" label={a.label} onPress={() => runAction(a)} />
              ))}
            </Row>
          </View>
        );
      })}

      {missing.length > 0 ? (
        <>
          <Section>Συμπλήρωσε</Section>
          <Row>
            {missing.map((k) => (
              <Btn key={k} small variant="tonal" label={`+ ${REMINDER_LABEL[k]}`} onPress={() => addEntry(k)} />
            ))}
          </Row>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logo: { width: 40, height: 31 },
  brand: { fontSize: 18, fontWeight: '600' },
  title: { fontSize: 40, fontWeight: '300', letterSpacing: -1, marginTop: 12, marginBottom: 16 },
  bold: { fontWeight: '700' },
  empty: { fontSize: 16, lineHeight: 23, marginBottom: 20 },
  chips: { gap: 8, paddingBottom: 16 },
  hero: { borderTopLeftRadius: 36, borderTopRightRadius: 36, borderBottomRightRadius: 36, borderBottomLeftRadius: 12, padding: 22, gap: 4 },
  heroLabel: { fontSize: 13, fontWeight: '600', letterSpacing: 1 },
  heroTitle: { fontSize: 18, fontWeight: '500' },
  heroDays: { fontSize: 64, fontWeight: '800', letterSpacing: -2 },
  heroUnit: { fontSize: 22, fontWeight: '500', letterSpacing: 0 },
  heroDetail: { fontSize: 14, marginBottom: 10 },
  row: { borderRadius: 20, padding: 14, marginBottom: 6, gap: 10 },
  rowTop: { flexDirection: 'row', alignItems: 'center' },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 16 },
  rowDetail: { fontSize: 13, marginTop: 2 },
  badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  badgeText: { fontSize: 13, fontWeight: '700' },
});
