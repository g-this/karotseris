import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { extractTextFromImage, isSupported } from 'expo-text-extractor';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { actionsFor, runAction } from '../actions.ts';
import { addMonths } from '../domain/dates.ts';
import { newId, parseDMY, parseNumber, toDMY } from '../domain/input.ts';
import { parseInsurance } from '../domain/insuranceParser.ts';
import { formatDate, todayISO } from '../labels.ts';
import { useData } from '../store/data.tsx';
import { useTheme } from '../theme.ts';
import { Btn, Field, Row, Screen, Section } from '../ui.tsx';

export default function Scan() {
  const t = useTheme();
  const router = useRouter();
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();
  const { data, addEntry } = useData();
  const vehicle = data.vehicles.find((v) => v.id === vehicleId) ?? data.vehicles[0];

  const [busy, setBusy] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [company, setCompany] = useState('');
  const [policy, setPolicy] = useState('');
  const [plate, setPlate] = useState('');
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [premium, setPremium] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pick = async (source: 'camera' | 'library') => {
    setMessage(undefined);
    if (!isSupported) {
      setMessage('Η σάρωση δεν υποστηρίζεται σε αυτή τη συσκευή. Συμπλήρωσε τα πεδία με το χέρι.');
      setScanned(true);
      return;
    }
    const perm =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setMessage('Χρειάζεται άδεια για την κάμερα/φωτογραφίες.');
      return;
    }
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (result.canceled || !result.assets?.length) return;

    setBusy(true);
    try {
      const lines = await extractTextFromImage(result.assets[0].uri);
      const f = parseInsurance(lines);
      setCompany(f.company ?? '');
      setPolicy(f.policyNumber ?? '');
      setPlate(f.plate ?? '');
      setStart(f.startDate ? toDMY(f.startDate) : '');
      setEnd(f.endDate ? toDMY(f.endDate) : '');
      setPremium(f.premium != null ? String(f.premium).replace('.', ',') : '');
      const found = Object.values(f).filter((v) => v != null).length;
      setMessage(found ? `Βρέθηκαν ${found} πεδία · έλεγξέ τα πριν την αποθήκευση` : 'Δεν βρέθηκαν πεδία · συμπλήρωσέ τα με το χέρι');
    } catch {
      setMessage('Η ανάγνωση απέτυχε · δοκίμασε πιο καθαρή φωτογραφία ή συμπλήρωσε με το χέρι.');
    } finally {
      setBusy(false);
      setScanned(true);
    }
  };

  const save = () => {
    const e: Record<string, string> = {};
    const s = parseDMY(start);
    if (!s) e.start = 'Έναρξη ως ΗΗ/ΜΜ/ΕΕΕΕ';
    const en = end.trim() ? parseDMY(end) : undefined;
    if (en === null) e.end = 'Λήξη ως ΗΗ/ΜΜ/ΕΕΕΕ';
    const p = parseNumber(premium);
    if (p === null) e.premium = 'Μόνο αριθμός';
    setErrors(e);
    if (Object.keys(e).length || !s || !vehicle) return;
    addEntry({
      id: newId(),
      vehicleId: vehicle.id,
      kind: 'insurance',
      date: s,
      nextDueDate: en ?? undefined,
      cost: p ?? undefined,
      note: [company.trim(), policy.trim() && `Αρ. ${policy.trim()}`, plate.trim()].filter(Boolean).join(' · ') || undefined,
    });
    router.back();
  };

  if (!vehicle) {
    return (
      <Screen back title="Σάρωση ασφαλιστηρίου">
        <Text style={{ color: t.muted }}>Πρόσθεσε πρώτα ένα όχημα.</Text>
      </Screen>
    );
  }

  return (
    <Screen
      back
      title="Σάρωση ασφαλιστηρίου"
      footer={scanned ? <Btn label="Αποθήκευση & υπενθύμιση" onPress={save} /> : undefined}
    >
      <Text style={[styles.p, { color: t.muted }]}>
        {vehicle.name} · Η ανάγνωση γίνεται μόνο στο κινητό σου. Τίποτα δεν ανεβαίνει πουθενά.
      </Text>
      <Row>
        <Btn label="Κάμερα" onPress={() => pick('camera')} />
        <Btn variant="tonal" label="Από φωτογραφίες" onPress={() => pick('library')} />
      </Row>
      {busy ? <ActivityIndicator style={styles.gap} color={t.primaryText} /> : null}
      {message ? <Text style={[styles.message, { color: t.text }]}>{message}</Text> : null}

      {scanned ? (
        <View style={styles.gap}>
          <Field label="Εταιρεία" value={company} onChangeText={setCompany} />
          <Field label="Αρ. συμβολαίου" value={policy} onChangeText={setPolicy} />
          <Field label="Πινακίδα" value={plate} onChangeText={setPlate} />
          <Field label="Έναρξη" value={start} onChangeText={setStart} placeholder="ΗΗ/ΜΜ/ΕΕΕΕ" error={errors.start} />
          <Field
            label={`Λήξη (κενό = ${formatDate(addMonths(parseDMY(start) ?? todayISO(), 12))})`}
            value={end}
            onChangeText={setEnd}
            placeholder="ΗΗ/ΜΜ/ΕΕΕΕ"
            error={errors.end}
          />
          <Field label="Ασφάλιστρο (€)" value={premium} onChangeText={setPremium} keyboardType="decimal-pad" error={errors.premium} />
          <Section>Χρήσιμα</Section>
          <Row>
            {actionsFor('insurance', vehicle.kind).map((a) => (
              <Btn key={a.label} small variant="tonal" label={a.affiliate ? `${a.label} ↗` : a.label} onPress={() => runAction(a)} />
            ))}
          </Row>
        </View>
      ) : (
        <Text style={[styles.hint, { color: t.muted }]}>
          Φωτογράφισε τη σελίδα του συμβολαίου με τις ημερομηνίες και το ποσό, σε καλό φως και ίσια.
        </Text>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  p: { fontSize: 14, lineHeight: 20, marginTop: -8, marginBottom: 16 },
  gap: { marginTop: 16 },
  message: { fontSize: 14, marginTop: 14 },
  hint: { fontSize: 14, lineHeight: 20, marginTop: 16 },
});
