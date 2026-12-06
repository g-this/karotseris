import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { actionsFor, runAction } from '../../actions.ts';
import { addMonths } from '../../domain/dates.ts';
import { newId, parseDMY, parseNumber, toDMY } from '../../domain/input.ts';
import { nextReminder } from '../../domain/reminders.ts';
import { DEFAULT_INTERVAL_MONTHS, REMINDERS_BY_VEHICLE } from '../../domain/rules.ts';
import type { Entry, ReminderKind } from '../../domain/types.ts';
import { formatDate, REMINDER_LABEL, todayISO } from '../../labels.ts';
import { needsPro, useIsPro } from '../../pro.ts';
import { useData } from '../../store/data.tsx';
import { useTheme } from '../../theme.ts';
import { Btn, Chip, Field, Row, Screen, Section } from '../../ui.tsx';

const INTERVAL_KINDS: ReminderKind[] = ['kteo', 'emissions', 'tires', 'service'];
const KM_KINDS: ReminderKind[] = ['kteo', 'tires', 'service'];

export default function NewEntry() {
  const t = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ vehicleId: string; kind?: string }>();
  const { data, addEntry } = useData();
  const isPro = useIsPro();
  const vehicle = data.vehicles.find((v) => v.id === params.vehicleId) ?? data.vehicles[0];
  const kinds = vehicle ? REMINDERS_BY_VEHICLE[vehicle.kind] : [];
  const initialKind = kinds.includes(params.kind as ReminderKind) ? (params.kind as ReminderKind) : kinds[0];

  const [kind, setKind] = useState<ReminderKind>(initialKind ?? 'service');
  const [date, setDate] = useState(toDMY(todayISO()));
  const [endDate, setEndDate] = useState('');
  const [cost, setCost] = useState('');
  const [km, setKm] = useState('');
  const [note, setNote] = useState('');
  const [months, setMonths] = useState<number | null>(null); // null = default for the kind
  const [customMonths, setCustomMonths] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!vehicle) {
    return (
      <Screen back title="Νέα καταχώριση">
        <Text style={{ color: t.muted }}>Πρόσθεσε πρώτα ένα όχημα.</Text>
      </Screen>
    );
  }

  const defaultMonths = kind === 'roadTax' ? 12 : DEFAULT_INTERVAL_MONTHS[kind];
  const chosenMonths = months === -1 ? parseNumber(customMonths) : months ?? defaultMonths;

  // Builds the entry from the form; returns null and shows errors if something is invalid.
  const build = (showErrors: boolean): Entry | null => {
    const e: Record<string, string> = {};
    const iso = parseDMY(date);
    if (!iso) e.date = 'Ημερομηνία ως ΗΗ/ΜΜ/ΕΕΕΕ';
    const end = kind === 'insurance' && endDate.trim() ? parseDMY(endDate) : undefined;
    if (end === null) e.endDate = 'Ημερομηνία ως ΗΗ/ΜΜ/ΕΕΕΕ';
    const c = parseNumber(cost);
    if (c === null) e.cost = 'Μόνο αριθμός';
    const k = parseNumber(km);
    if (k === null) e.km = 'Μόνο αριθμός';
    if (INTERVAL_KINDS.includes(kind) && (chosenMonths == null || !(chosenMonths > 0))) e.months = 'Μήνες > 0';
    if (showErrors) setErrors(e);
    if (Object.keys(e).length || !iso) return null;
    return {
      id: newId(),
      vehicleId: vehicle.id,
      kind,
      date: iso,
      cost: c ?? undefined,
      km: KM_KINDS.includes(kind) ? k ?? undefined : undefined,
      note: note.trim() || undefined,
      nextDueDate: end ?? undefined,
      intervalMonths: INTERVAL_KINDS.includes(kind) ? (chosenMonths as number) : undefined,
    };
  };

  const preview = build(false);
  const reminder = preview ? nextReminder(vehicle, [...data.entries, preview], kind, todayISO()) : null;

  const save = () => {
    const entry = build(true);
    if (!entry) return;
    addEntry(entry);
    router.back();
  };

  const dateLabel = kind === 'roadTax' ? 'Ημερομηνία πληρωμής' : kind === 'insurance' ? 'Έναρξη συμβολαίου' : 'Ημερομηνία';

  return (
    <Screen back title="Νέα καταχώριση" footer={<Btn label="Αποθήκευση" onPress={save} />}>
      <Text style={[styles.vehicle, { color: t.muted }]}>{vehicle.name}</Text>
      <Row>
        {kinds.map((k) => (
          <Chip key={k} label={REMINDER_LABEL[k]} selected={k === kind} onPress={() => { setKind(k); setMonths(null); }} />
        ))}
      </Row>
      <View style={styles.gap} />

      {kind === 'insurance' ? (
        <View style={styles.scan}>
          <Btn
            variant="tonal"
            label="Σάρωση ασφαλιστηρίου"
            onPress={() =>
              needsPro('scan', data.vehicles.length, isPro)
                ? router.push('/pro')
                : router.replace({ pathname: '/scan', params: { vehicleId: vehicle.id } })
            }
          />
        </View>
      ) : null}
      <Field label={dateLabel} value={date} onChangeText={setDate} placeholder="ΗΗ/ΜΜ/ΕΕΕΕ" error={errors.date} />
      {kind === 'insurance' ? (
        <Field
          label={`Λήξη συμβολαίου (κενό = ${formatDate(addMonths(parseDMY(date) ?? todayISO(), 12))})`}
          value={endDate}
          onChangeText={setEndDate}
          placeholder="ΗΗ/ΜΜ/ΕΕΕΕ"
          error={errors.endDate}
        />
      ) : null}
      <Field label="Κόστος (€)" value={cost} onChangeText={setCost} keyboardType="decimal-pad" error={errors.cost} />
      {KM_KINDS.includes(kind) ? (
        <Field label="Χιλιόμετρα" value={km} onChangeText={setKm} keyboardType="number-pad" error={errors.km} />
      ) : null}
      <Field label="Σημείωση" value={note} onChangeText={setNote} placeholder="π.χ. συνεργείο, μάρκα λάστιχων" />

      {INTERVAL_KINDS.includes(kind) ? (
        <>
          <Section>Υπενθύμιση</Section>
          <Row>
            <Chip label="1 έτος" selected={chosenMonths === 12 && months !== -1} onPress={() => setMonths(12)} />
            <Chip label="2 έτη" selected={chosenMonths === 24 && months !== -1} onPress={() => setMonths(24)} />
            <Chip label="Άλλο" selected={months === -1} onPress={() => setMonths(-1)} />
          </Row>
          {months === -1 ? (
            <>
              <View style={styles.gap} />
              <Field label="Μήνες" value={customMonths} onChangeText={setCustomMonths} keyboardType="number-pad" error={errors.months} />
            </>
          ) : null}
        </>
      ) : null}

      {reminder ? (
        <View style={[styles.preview, { backgroundColor: t.surface }]}>
          <Text style={[styles.previewText, { color: t.text }]}>
            {kind === 'roadTax' ? 'Επόμενη προθεσμία' : 'Λήξη'} {formatDate(reminder.dueDate)}
          </Text>
          <Text style={[styles.previewSub, { color: t.muted }]}>
            Ειδοποίηση {formatDate(reminder.notifyDate)}
            {reminder.dueKm ? ` · ή στα ${reminder.dueKm.toLocaleString('el-GR')} χλμ` : ''}
          </Text>
        </View>
      ) : null}

      <Section>Χρήσιμα</Section>
      <Row>
        {actionsFor(kind, vehicle.kind).map((a) => (
          <Btn key={a.label} small variant="tonal" label={a.affiliate ? `${a.label} ↗` : a.label} onPress={() => runAction(a)} />
        ))}
      </Row>
    </Screen>
  );
}

const styles = StyleSheet.create({
  vehicle: { fontSize: 14, marginTop: -8, marginBottom: 12 },
  gap: { height: 14 },
  scan: { marginBottom: 10 },
  preview: { borderRadius: 22, padding: 16, marginTop: 16 },
  previewText: { fontSize: 16, fontWeight: '600' },
  previewSub: { fontSize: 13, marginTop: 3 },
});
