// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { actionsFor, runAction } from '../../actions.ts';
import { addMonths } from '../../domain/dates.ts';
import { newId, parseNumber } from '../../domain/input.ts';
import { otherReminders, nextReminder } from '../../domain/reminders.ts';
import { DEFAULT_INTERVAL_MONTHS, REMINDERS_BY_VEHICLE } from '../../domain/rules.ts';
import type { Entry, ReminderKind } from '../../domain/types.ts';
import { ENTRY_LABEL, formatDate, todayISO } from '../../labels.ts';
import { needsPro, useIsPro } from '../../pro.ts';
import { useData } from '../../store/data.tsx';
import { useSettings } from '../../store/settings.tsx';
import { useTheme } from '../../theme.ts';
import { Btn, Chip, DateField, Field, IconButton, Row, Screen, Section } from '../../ui.tsx';

const INTERVAL_KINDS: ReminderKind[] = ['kteo', 'emissions', 'tires', 'service', 'other'];
const KM_KINDS: ReminderKind[] = ['kteo', 'tires', 'service', 'other'];

// New entry, or edit when ?entryId= is given.
export default function EntryScreen() {
  const t = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ vehicleId?: string; kind?: string; entryId?: string }>();
  const { data, saveEntry, deleteEntry } = useData();
  const { leadDays } = useSettings();
  const isPro = useIsPro();
  const editing = data.entries.find((e) => e.id === params.entryId);
  const vehicle = data.vehicles.find((v) => v.id === (editing?.vehicleId ?? params.vehicleId)) ?? data.vehicles[0];
  const kinds: ReminderKind[] = vehicle ? [...REMINDERS_BY_VEHICLE[vehicle.kind], 'other'] : [];
  const wanted = (editing?.kind ?? params.kind) as ReminderKind;
  const initialKind = kinds.includes(wanted) ? wanted : kinds[0];

  const [kind, setKind] = useState<ReminderKind>(initialKind ?? 'service');
  const [date, setDate] = useState<string | undefined>(editing?.date ?? todayISO());
  const [endDate, setEndDate] = useState<string | undefined>(editing?.nextDueDate);
  const [title, setTitle] = useState(editing?.title ?? '');
  const [cost, setCost] = useState(editing?.cost != null ? String(editing.cost).replace('.', ',') : '');
  const [km, setKm] = useState(editing?.km != null ? String(editing.km) : '');
  const [note, setNote] = useState(editing?.note ?? '');
  const [months, setMonths] = useState<number | null>(editing?.intervalMonths ?? null); // null = default for the kind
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

  const pickKind = (k: ReminderKind) => {
    if (k === 'other' && needsPro('custom', data.vehicles.length, isPro)) {
      router.push('/pro');
      return;
    }
    setKind(k);
    setMonths(null);
  };

  // Builds the entry from the form; returns null and shows errors if something is invalid.
  const build = (showErrors: boolean): Entry | null => {
    const e: Record<string, string> = {};
    if (!date) e.date = 'Επίλεξε ημερομηνία';
    if (kind === 'other' && !title.trim()) e.title = 'Δώσε όνομα (π.χ. Μπαταρία)';
    const c = parseNumber(cost);
    if (c === null) e.cost = 'Μόνο αριθμός';
    const k = parseNumber(km);
    if (k === null) e.km = 'Μόνο αριθμός';
    if (INTERVAL_KINDS.includes(kind) && (chosenMonths == null || !(chosenMonths > 0))) e.months = 'Μήνες > 0';
    if (showErrors) setErrors(e);
    if (Object.keys(e).length || !date) return null;
    return {
      id: editing?.id ?? newId(),
      vehicleId: vehicle.id,
      kind,
      date,
      title: kind === 'other' ? title.trim() : undefined,
      cost: c ?? undefined,
      km: KM_KINDS.includes(kind) ? k ?? undefined : undefined,
      note: note.trim() || undefined,
      nextDueDate: kind === 'insurance' ? endDate : undefined,
      intervalMonths: INTERVAL_KINDS.includes(kind) ? (chosenMonths as number) : undefined,
    };
  };

  const preview = build(false);
  const others = data.entries.filter((e) => e.id !== preview?.id);
  const reminder = preview
    ? kind === 'other'
      ? otherReminders(vehicle, [...others, preview], todayISO(), leadDays).find(
          (r) => (r.title ?? '').toLowerCase() === (preview.title ?? '').toLowerCase(),
        )
      : nextReminder(vehicle, [...others, preview], kind, todayISO(), leadDays)
    : null;

  const save = () => {
    const entry = build(true);
    if (!entry) return;
    saveEntry(entry);
    router.back();
  };

  const remove = () =>
    Alert.alert('Διαγραφή καταχώρισης', 'Σίγουρα;', [
      { text: 'Άκυρο', style: 'cancel' },
      {
        text: 'Διαγραφή',
        style: 'destructive',
        onPress: () => {
          deleteEntry(editing!.id);
          router.back();
        },
      },
    ]);

  const dateLabel = kind === 'roadTax' ? 'Ημερομηνία πληρωμής' : kind === 'insurance' ? 'Έναρξη συμβολαίου' : 'Ημερομηνία';
  const actions = actionsFor(kind, vehicle.kind);

  return (
    <Screen
      back
      title={editing ? 'Επεξεργασία' : 'Νέα καταχώριση'}
      right={editing ? <IconButton icon="trash" label="Διαγραφή" onPress={remove} /> : undefined}
      footer={<Btn label="Αποθήκευση" onPress={save} />}
    >
      <Text style={[styles.vehicle, { color: t.muted }]}>{vehicle.name}</Text>
      <Row>
        {kinds.map((k) => (
          <Chip key={k} icon={k} label={ENTRY_LABEL[k]} selected={k === kind} onPress={() => pickKind(k)} />
        ))}
      </Row>
      <View style={styles.gap} />

      {kind === 'insurance' && !editing ? (
        <View style={styles.scan}>
          <Btn
            variant="tonal"
            icon="camera"
            label="Σάρωση ασφαλιστηρίου"
            onPress={() =>
              needsPro('scan', data.vehicles.length, isPro)
                ? router.push('/pro')
                : router.replace({ pathname: '/scan', params: { vehicleId: vehicle.id } })
            }
          />
        </View>
      ) : null}
      {kind === 'other' ? (
        <Field label="Όνομα υπενθύμισης" value={title} onChangeText={setTitle} placeholder="π.χ. Μπαταρία, Κάρτα στάθμευσης" error={errors.title} />
      ) : null}
      <DateField label={dateLabel} value={date} onChange={setDate} error={errors.date} />
      {kind === 'insurance' ? (
        <DateField
          label="Λήξη συμβολαίου"
          value={endDate}
          onChange={setEndDate}
          clearable
          placeholder={`Κενό = ${formatDate(addMonths(date ?? todayISO(), 12))}`}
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
            <Chip label="Άλλο" selected={months === -1 || (months !== null && months !== 12 && months !== 24)} onPress={() => setMonths(-1)} />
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
        <View style={[styles.preview, { backgroundColor: t.primaryContainer }]}>
          <Text style={[styles.previewText, { color: t.text }]}>
            {kind === 'roadTax' ? 'Επόμενη προθεσμία' : 'Λήξη'} {formatDate(reminder.dueDate)}
          </Text>
          <Text style={[styles.previewSub, { color: t.text }]}>
            Ειδοποίηση {formatDate(reminder.notifyDate)}
            {reminder.dueKm ? ` · ή στα ${reminder.dueKm.toLocaleString('el-GR')} χλμ` : ''}
          </Text>
        </View>
      ) : null}

      {actions.length ? (
        <>
          <Section>Χρήσιμα</Section>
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
        </>
      ) : null}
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
