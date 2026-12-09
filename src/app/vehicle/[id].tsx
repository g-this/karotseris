// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';
import { newId, parseNumber } from '../../domain/input.ts';
import type { Vehicle, VehicleKind } from '../../domain/types.ts';
import { ENTRY_LABEL, formatDate, VEHICLE_KIND_LABEL, todayISO } from '../../labels.ts';
import { useData } from '../../store/data.tsx';
import { useTheme } from '../../theme.ts';
import { Btn, Chip, DateField, Field, IconTile, Row, Screen, Section } from '../../ui.tsx';

const KINDS: VehicleKind[] = ['car', 'ev', 'moto', 'scooter'];

export default function VehicleScreen() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, saveVehicle, deleteVehicle, deleteEntry } = useData();
  const existing = data.vehicles.find((v) => v.id === id);

  const [kind, setKind] = useState<VehicleKind>(existing?.kind ?? 'car');
  const [name, setName] = useState(existing?.name ?? '');
  const [plate, setPlate] = useState(existing?.plate ?? '');
  const [year, setYear] = useState(existing?.year ? String(existing.year) : '');
  const [cc, setCc] = useState(existing?.cc ? String(existing.cc) : '');
  const [hp, setHp] = useState(existing?.hp ? String(existing.hp) : '');
  const [firstReg, setFirstReg] = useState<string | undefined>(existing?.firstRegistration);
  const [roadTax, setRoadTax] = useState(existing?.roadTaxAmount ? String(existing.roadTaxAmount) : '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Δώσε ένα όνομα (π.χ. Yaris)';
    const nums = { year: parseNumber(year), cc: parseNumber(cc), hp: parseNumber(hp), roadTax: parseNumber(roadTax) };
    for (const [k, n] of Object.entries(nums)) if (n === null) e[k] = 'Μόνο αριθμός';
    setErrors(e);
    if (Object.keys(e).length) return;

    const v: Vehicle = {
      id: existing?.id ?? newId(),
      kind,
      name: name.trim(),
      plate: plate.trim() || undefined,
      year: nums.year ?? undefined,
      cc: kind === 'scooter' || kind === 'ev' ? undefined : nums.cc ?? undefined,
      hp: nums.hp ?? undefined,
      firstRegistration: kind === 'scooter' ? undefined : firstReg,
      roadTaxAmount: kind === 'scooter' ? undefined : nums.roadTax ?? undefined,
    };
    saveVehicle(v);
    router.back();
  };

  const remove = () =>
    Alert.alert('Διαγραφή οχήματος', `Να διαγραφεί το ${existing?.name} με όλο το ιστορικό και τα έγγραφά του;`, [
      { text: 'Άκυρο', style: 'cancel' },
      {
        text: 'Διαγραφή',
        style: 'destructive',
        onPress: () => {
          deleteVehicle(existing!.id);
          router.replace('/');
        },
      },
    ]);

  const history = existing
    ? data.entries.filter((e) => e.vehicleId === existing.id).sort((a, b) => (a.date < b.date ? 1 : -1))
    : [];
  const year0 = todayISO().slice(0, 4);
  const spentYear = history.filter((e) => e.date.startsWith(year0)).reduce((s, e) => s + (e.cost ?? 0), 0);
  const spentAll = history.reduce((s, e) => s + (e.cost ?? 0), 0);

  return (
    <Screen back title={existing ? existing.name : 'Νέο όχημα'} footer={<Btn label="Αποθήκευση" onPress={save} />}>
      <Row>
        {KINDS.map((k) => (
          <Chip key={k} icon={k} label={VEHICLE_KIND_LABEL[k]} selected={k === kind} onPress={() => setKind(k)} />
        ))}
      </Row>
      <View style={styles.gap} />
      <Field label="Όνομα" value={name} onChangeText={setName} placeholder="π.χ. Yaris" error={errors.name} />
      <Field label="Πινακίδα" value={plate} onChangeText={setPlate} placeholder="προαιρετικό" />
      <Field label="Έτος" value={year} onChangeText={setYear} keyboardType="number-pad" error={errors.year} />
      {kind !== 'scooter' ? (
        <>
          {kind !== 'ev' ? (
            <Field label="Κυβικά (cc)" value={cc} onChangeText={setCc} keyboardType="number-pad" error={errors.cc} />
          ) : null}
          <Field label="Ίπποι (hp)" value={hp} onChangeText={setHp} keyboardType="number-pad" error={errors.hp} />
          <DateField label="1η άδεια κυκλοφορίας (για το 1ο ΚΤΕΟ)" value={firstReg} onChange={setFirstReg} clearable placeholder="προαιρετικό" />
          <Field
            label="Τέλη κυκλοφορίας / έτος (€) — κενό = χωρίς υπενθύμιση"
            value={roadTax}
            onChangeText={setRoadTax}
            keyboardType="decimal-pad"
            error={errors.roadTax}
          />
        </>
      ) : null}

      {existing ? (
        <>
          <Section>Ιστορικό</Section>
          <Text style={[styles.muted, { color: t.muted }]}>
            €{spentYear.toLocaleString('el-GR')} φέτος · €{spentAll.toLocaleString('el-GR')} συνολικά · πάτα για επεξεργασία
          </Text>
          {history.length === 0 ? <Text style={[styles.muted, { color: t.muted }]}>Καμία καταχώριση ακόμα.</Text> : null}
          {history.map((e) => (
            <Pressable
              key={e.id}
              accessibilityRole="button"
              onPress={() =>
                e.kind === 'odometer'
                  ? Alert.alert('Ένδειξη χιλιομέτρων', 'Διαγραφή αυτής της ένδειξης;', [
                      { text: 'Άκυρο', style: 'cancel' },
                      { text: 'Διαγραφή', style: 'destructive', onPress: () => deleteEntry(e.id) },
                    ])
                  : router.push({ pathname: '/entry/new', params: { entryId: e.id } })
              }
              style={[styles.entry, { backgroundColor: t.surface }]}
            >
              <IconTile icon={e.kind} tone={t.tones[e.kind]} size={40} radius={12} />
              <View style={styles.entryText}>
                <Text style={[styles.entryTitle, { color: t.text }]}>{e.kind === 'other' && e.title ? e.title : ENTRY_LABEL[e.kind]}</Text>
                <Text style={[styles.muted, { color: t.muted }]}>
                  {[formatDate(e.date), e.cost != null && `€${e.cost}`, e.km != null && `${e.km.toLocaleString('el-GR')} χλμ`, e.note]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </View>
            </Pressable>
          ))}
          <View style={styles.gap} />
          <Btn variant="danger" icon="trash" label="Διαγραφή οχήματος" onPress={remove} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { height: 14 },
  muted: { fontSize: 13, marginBottom: 2 },
  entry: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, padding: 12, marginBottom: 6, gap: 12 },
  entryText: { flex: 1 },
  entryTitle: { fontSize: 16, marginBottom: 2 },
});
