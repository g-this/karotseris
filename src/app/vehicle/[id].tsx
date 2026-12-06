import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { newId, parseDMY, parseNumber, toDMY } from '../../domain/input.ts';
import type { Vehicle, VehicleKind } from '../../domain/types.ts';
import { formatDate, REMINDER_LABEL, VEHICLE_KIND_LABEL, todayISO } from '../../labels.ts';
import { useData } from '../../store/data.tsx';
import { useTheme } from '../../theme.ts';
import { Btn, Chip, Field, Row, Screen, Section } from '../../ui.tsx';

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
  const [firstReg, setFirstReg] = useState(existing?.firstRegistration ? toDMY(existing.firstRegistration) : '');
  const [roadTax, setRoadTax] = useState(existing?.roadTaxAmount ? String(existing.roadTaxAmount) : '');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const save = () => {
    const e: Record<string, string> = {};
    if (!name.trim()) e.name = 'Δώσε ένα όνομα (π.χ. Yaris)';
    const firstRegistration = firstReg.trim() ? parseDMY(firstReg) : undefined;
    if (firstRegistration === null) e.firstReg = 'Ημερομηνία ως ΗΗ/ΜΜ/ΕΕΕΕ';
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
      cc: kind === 'scooter' ? undefined : nums.cc ?? undefined,
      hp: nums.hp ?? undefined,
      firstRegistration: firstRegistration ?? undefined,
      roadTaxAmount: kind === 'scooter' ? undefined : nums.roadTax ?? undefined,
    };
    saveVehicle(v);
    router.back();
  };

  const remove = () =>
    Alert.alert('Διαγραφή οχήματος', `Να διαγραφεί το ${existing?.name} και όλο το ιστορικό του;`, [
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
          <Chip key={k} label={VEHICLE_KIND_LABEL[k]} selected={k === kind} onPress={() => setKind(k)} />
        ))}
      </Row>
      <View style={styles.gap} />
      <Field label="Όνομα" value={name} onChangeText={setName} placeholder="π.χ. Yaris" error={errors.name} />
      <Field label="Πινακίδα" value={plate} onChangeText={setPlate} placeholder="προαιρετικό" />
      <Field label="Έτος" value={year} onChangeText={setYear} keyboardType="number-pad" error={errors.year} />
      {kind !== 'scooter' ? (
        <>
          <Field label="Κυβικά (cc)" value={cc} onChangeText={setCc} keyboardType="number-pad" error={errors.cc} />
          <Field label="Ίπποι (hp)" value={hp} onChangeText={setHp} keyboardType="number-pad" error={errors.hp} />
          <Field
            label="1η άδεια κυκλοφορίας (για το 1ο ΚΤΕΟ)"
            value={firstReg}
            onChangeText={setFirstReg}
            placeholder="ΗΗ/ΜΜ/ΕΕΕΕ"
            error={errors.firstReg}
          />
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
            €{spentYear.toLocaleString('el-GR')} φέτος · €{spentAll.toLocaleString('el-GR')} συνολικά
          </Text>
          {history.length === 0 ? <Text style={[styles.muted, { color: t.muted }]}>Καμία καταχώριση ακόμα.</Text> : null}
          {history.map((e) => (
            <View key={e.id} style={[styles.entry, { backgroundColor: t.surface }]}>
              <View style={styles.entryText}>
                <Text style={[styles.entryTitle, { color: t.text }]}>{REMINDER_LABEL[e.kind]}</Text>
                <Text style={[styles.muted, { color: t.muted }]}>
                  {[formatDate(e.date), e.cost != null && `€${e.cost}`, e.km != null && `${e.km.toLocaleString('el-GR')} χλμ`, e.note]
                    .filter(Boolean)
                    .join(' · ')}
                </Text>
              </View>
              <Btn
                small
                variant="danger"
                label="Διαγραφή"
                onPress={() =>
                  Alert.alert('Διαγραφή καταχώρισης', 'Σίγουρα;', [
                    { text: 'Άκυρο', style: 'cancel' },
                    { text: 'Διαγραφή', style: 'destructive', onPress: () => deleteEntry(e.id) },
                  ])
                }
              />
            </View>
          ))}
          <View style={styles.gap} />
          <Btn variant="danger" label="Διαγραφή οχήματος" onPress={remove} />
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  gap: { height: 14 },
  muted: { fontSize: 13, marginBottom: 6 },
  entry: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, padding: 12, marginBottom: 6, gap: 10 },
  entryText: { flex: 1 },
  entryTitle: { fontSize: 16 },
});
