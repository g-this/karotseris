// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { actionsFor, runAction } from '../../actions.ts';
import { Logo } from '../../components/Icon.tsx';
import { Ring } from '../../components/Ring.tsx';
import { daysBetween } from '../../domain/dates.ts';
import { periodProgress, upcomingReminders } from '../../domain/reminders.ts';
import { REMINDERS_BY_VEHICLE } from '../../domain/rules.ts';
import type { Reminder } from '../../domain/types.ts';
import { ENTRY_LABEL, formatDate, reminderTitle, todayISO } from '../../labels.ts';
import { needsPro, useIsPro } from '../../pro.ts';
import { useData } from '../../store/data.tsx';
import { useSettings, type ThemeChoice } from '../../store/settings.tsx';
import { useTheme } from '../../theme.ts';
import { Btn, Chip, IconButton, IconTile, Row, Screen, Section } from '../../ui.tsx';

function detail(r: Reminder): string {
  const parts = [formatDate(r.dueDate)];
  if (r.amount) parts.push(`€${r.amount}`);
  if (r.kmLeft != null) parts.push(r.kmLeft > 0 ? `σε ${r.kmLeft.toLocaleString('el-GR')} χλμ` : 'πέρασαν τα χλμ');
  return parts.join(' · ');
}

const daysText = (d: number) => (d < 0 ? 'Έληξε' : d === 0 ? 'Σήμερα' : `${d} ημ.`);
const NEXT_THEME: Record<ThemeChoice, ThemeChoice> = { system: 'dark', dark: 'light', light: 'system' };
const THEME_ICON = { system: 'auto', dark: 'moon', light: 'sun' } as const;
const THEME_LABEL = { system: 'Θέμα: αυτόματο', dark: 'Θέμα: σκούρο', light: 'Θέμα: ανοιχτό' };

export default function Home() {
  const t = useTheme();
  const router = useRouter();
  const { theme, update, leadDays } = useSettings();
  const { data, ready, selectedId, setSelectedId } = useData();
  const isPro = useIsPro();
  const today = todayISO();

  const goAddVehicle = () => router.push(needsPro('vehicle', data.vehicles.length, isPro) ? '/pro' : '/vehicle/new');

  const header = (
    <View style={styles.header}>
      <View style={styles.brandRow}>
        <Logo size={40} stroke={t.text} bg={t.bg} hand={t.mode === 'dark' ? t.primary : t.primaryText} />
        <Text style={[styles.brand, { color: t.text }]}>Καροτσέρης</Text>
      </View>
      <View style={styles.headerBtns}>
        <IconButton icon={THEME_ICON[theme]} label={THEME_LABEL[theme]} onPress={() => update({ theme: NEXT_THEME[theme] })} />
        <IconButton icon="settings" label="Ρυθμίσεις" onPress={() => router.push('/settings')} />
      </View>
    </View>
  );

  if (!ready) return <Screen tabs>{null}</Screen>;

  if (data.vehicles.length === 0) {
    return (
      <Screen tabs>
        {header}
        <Text style={[styles.title, { color: t.text }]}>
          Το γκαράζ <Text style={styles.bold}>σου</Text>
        </Text>
        <Text style={[styles.empty, { color: t.muted }]}>
          Πρόσθεσε το πρώτο σου όχημα για να ξεκινήσουν οι υπενθυμίσεις για ΚΤΕΟ, ασφάλεια, τέλη, λάστιχα και service.
        </Text>
        <Btn icon="plus" label="Πρόσθεσε όχημα" onPress={goAddVehicle} />
      </Screen>
    );
  }

  const vehicle = data.vehicles.find((v) => v.id === selectedId) ?? data.vehicles[0];
  const reminders = upcomingReminders(vehicle, data.entries, today, leadDays);
  const [next, ...rest] = reminders;
  const missing = REMINDERS_BY_VEHICLE[vehicle.kind].filter(
    (k) => !reminders.some((r) => r.kind === k) && !(k === 'roadTax' && !vehicle.roadTaxAmount),
  );
  const addEntry = (kind?: string) =>
    router.push({ pathname: '/entry/new', params: kind ? { vehicleId: vehicle.id, kind } : { vehicleId: vehicle.id } });

  const overdue = next ? next.daysLeft < 0 : false;
  const heroBg = overdue ? t.dangerContainer : t.primary;
  const heroFg = overdue ? t.onDanger : t.onPrimary;
  const licenseDays = data.licenseExpiry ? daysBetween(today, data.licenseExpiry) : null;

  return (
    <Screen tabs>
      {header}
      <Text style={[styles.title, { color: t.text }]}>
        Το γκαράζ <Text style={styles.bold}>σου</Text>
      </Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        {data.vehicles.map((v) => (
          <Chip key={v.id} icon={v.kind} label={v.name} selected={v.id === vehicle.id} onPress={() => setSelectedId(v.id)} />
        ))}
        <Chip icon="plus" label="Όχημα" onPress={goAddVehicle} />
      </ScrollView>

      {next ? (
        <View style={[styles.hero, { backgroundColor: heroBg }]}>
          <View style={styles.heroTop}>
            <View style={styles.heroText}>
              <Text style={[styles.heroLabel, { color: heroFg }]}>{overdue ? 'ΕΛΗΞΕ' : 'ΕΠΟΜΕΝΟ'}</Text>
              <Text style={[styles.heroTitle, { color: heroFg }]}>{reminderTitle(next)}</Text>
              <Text style={[styles.heroDetail, { color: heroFg }]}>{detail(next)}</Text>
            </View>
            <Ring size={116} stroke={12} progress={periodProgress(next)} color={heroFg} track="rgba(21,26,5,0.14)">
              <Text style={[styles.ringDays, { color: heroFg }]}>{overdue ? '!' : next.daysLeft}</Text>
              <Text style={[styles.ringUnit, { color: heroFg }]}>{overdue ? 'έληξε' : 'ημέρες'}</Text>
            </Ring>
          </View>
          <Row>
            <Btn small variant="onPrimary" label="Έγινε / Πλήρωσα" onPress={() => addEntry(next.kind)} />
            {actionsFor(next.kind, vehicle.kind).map((a) => (
              <Btn
                key={a.label}
                small
                variant="onPrimary"
                icon={a.mapsQuery ? 'pin' : a.affiliate ? 'compare' : 'external'}
                label={a.label}
                onPress={() => runAction(a)}
              />
            ))}
          </Row>
        </View>
      ) : null}

      <View style={styles.quick}>
        <Btn small variant="tonal" icon="odometer" label="Ενημέρωση χλμ" onPress={() => router.push({ pathname: '/km', params: { vehicleId: vehicle.id } })} />
        {REMINDERS_BY_VEHICLE[vehicle.kind].includes('insurance') ? (
          <Btn
            small
            variant="tonal"
            icon="camera"
            label="Σάρωση ασφαλιστηρίου"
            onPress={() =>
              router.push(needsPro('scan', data.vehicles.length, isPro) ? '/pro' : { pathname: '/scan', params: { vehicleId: vehicle.id } })
            }
          />
        ) : null}
      </View>

      {rest.length > 0 ? <Section>Προσεχώς</Section> : null}
      {rest.map((r, i) => {
        const tone = r.daysLeft < 0 ? { bg: t.dangerContainer, fg: t.danger } : t.tones[r.kind];
        const actions = actionsFor(r.kind, vehicle.kind);
        return (
          <View
            key={`${r.kind}-${r.title ?? ''}`}
            style={[
              styles.row,
              { backgroundColor: t.surface },
              i === 0 ? styles.rowFirst : null,
              i === rest.length - 1 ? styles.rowLast : null,
            ]}
          >
            <View style={styles.rowTop}>
              <IconTile icon={r.kind} tone={t.tones[r.kind]} radius={i % 2 ? 22 : 14} />
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: t.text }]}>{reminderTitle(r)}</Text>
                <Text style={[styles.rowDetail, { color: t.muted }]}>{detail(r)}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: tone.bg }]}>
                <Text style={[styles.badgeText, { color: tone.fg }]}>{daysText(r.daysLeft)}</Text>
              </View>
            </View>
            {actions.length ? (
              <Row>
                {actions.map((a) => (
                  <Btn
                    key={a.label}
                    small
                    variant="tonal"
                    icon={a.mapsQuery ? 'pin' : a.affiliate ? 'compare' : 'external'}
                    label={a.label}
                    onPress={() => runAction(a)}
                  />
                ))}
              </Row>
            ) : null}
          </View>
        );
      })}

      {licenseDays != null ? (
        <>
          <Section>Προσωπικά</Section>
          <View style={[styles.row, styles.rowFirst, styles.rowLast, { backgroundColor: t.surface }]}>
            <View style={styles.rowTop}>
              <IconTile icon="license" tone={t.tones.other} />
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: t.text }]}>Δίπλωμα οδήγησης</Text>
                <Text style={[styles.rowDetail, { color: t.muted }]}>Λήγει {formatDate(data.licenseExpiry!)}</Text>
              </View>
              <View style={[styles.badge, { backgroundColor: licenseDays < 0 ? t.dangerContainer : t.tones.other.bg }]}>
                <Text style={[styles.badgeText, { color: licenseDays < 0 ? t.danger : t.tones.other.fg }]}>{daysText(licenseDays)}</Text>
              </View>
            </View>
          </View>
        </>
      ) : null}

      {missing.length > 0 ? (
        <>
          <Section>Συμπλήρωσε</Section>
          <Row>
            {missing.map((k) => (
              <Btn key={k} small variant="tonal" icon={k} label={ENTRY_LABEL[k]} onPress={() => addEntry(k)} />
            ))}
          </Row>
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  headerBtns: { flexDirection: 'row', gap: 8 },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brand: { fontSize: 18, fontWeight: '600' },
  title: { fontSize: 40, fontWeight: '300', letterSpacing: -1, marginTop: 8, marginBottom: 16 },
  bold: { fontWeight: '700' },
  empty: { fontSize: 16, lineHeight: 23, marginBottom: 20 },
  chips: { gap: 8, paddingBottom: 16 },
  hero: { borderTopLeftRadius: 36, borderTopRightRadius: 36, borderBottomRightRadius: 36, borderBottomLeftRadius: 12, padding: 20, gap: 14 },
  heroTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  heroText: { flex: 1, gap: 4 },
  heroLabel: { fontSize: 13, fontWeight: '700', letterSpacing: 1 },
  heroTitle: { fontSize: 22, fontWeight: '600' },
  heroDetail: { fontSize: 14 },
  ringDays: { fontSize: 38, fontWeight: '800', letterSpacing: -1 },
  ringUnit: { fontSize: 13, fontWeight: '500', marginTop: -4 },
  quick: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  row: { borderRadius: 6, padding: 14, marginBottom: 4, gap: 10 },
  rowFirst: { borderTopLeftRadius: 22, borderTopRightRadius: 22 },
  rowLast: { borderBottomLeftRadius: 22, borderBottomRightRadius: 22 },
  rowTop: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 16 },
  rowDetail: { fontSize: 13, marginTop: 2 },
  badge: { borderRadius: 12, paddingHorizontal: 10, paddingVertical: 6 },
  badgeText: { fontSize: 13, fontWeight: '700' },
});
