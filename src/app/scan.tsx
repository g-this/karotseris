// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import * as ImagePicker from 'expo-image-picker';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { extractTextFromImage, isSupported } from 'expo-text-extractor';
import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';
import { actionsFor, runAction } from '../actions.ts';
import { Icon } from '../components/Icon.tsx';
import { addMonths } from '../domain/dates.ts';
import { newId, parseNumber } from '../domain/input.ts';
import { parseInsurance } from '../domain/insuranceParser.ts';
import { saveImage } from '../files.ts';
import { formatDate, todayISO } from '../labels.ts';
import { useData } from '../store/data.tsx';
import { useTheme } from '../theme.ts';
import { Btn, DateField, Field, Row, Screen, Section } from '../ui.tsx';

// Document graphic with the green scan corners (from the design).
function ScanIllustration({ uri }: { uri?: string }) {
  const t = useTheme();
  const corner = { borderColor: t.primaryText, width: 30, height: 30, position: 'absolute' as const };
  return (
    <View style={[styles.illu, { backgroundColor: t.surfaceHigh }]}>
      {uri ? (
        <Image source={{ uri }} style={styles.photo} resizeMode="cover" />
      ) : (
        <View style={[styles.paper, { transform: [{ rotate: '-3deg' }] }]}>
          <View style={[styles.line, { width: '46%', height: 8, backgroundColor: '#9C9A94' }]} />
          <View style={[styles.line, { width: '80%' }]} />
          <View style={[styles.line, { width: '70%' }]} />
          <View style={[styles.line, styles.hl, { width: '60%' }]} />
          <View style={[styles.line, { width: '76%' }]} />
          <View style={[styles.line, styles.hl, { width: '52%' }]} />
          <View style={[styles.line, { width: '64%' }]} />
        </View>
      )}
      <View style={[corner, { left: 24, top: 14, borderLeftWidth: 3, borderTopWidth: 3, borderTopLeftRadius: 10 }]} />
      <View style={[corner, { right: 24, top: 14, borderRightWidth: 3, borderTopWidth: 3, borderTopRightRadius: 10 }]} />
      <View style={[corner, { left: 24, bottom: 14, borderLeftWidth: 3, borderBottomWidth: 3, borderBottomLeftRadius: 10 }]} />
      <View style={[corner, { right: 24, bottom: 14, borderRightWidth: 3, borderBottomWidth: 3, borderBottomRightRadius: 10 }]} />
    </View>
  );
}

export default function Scan() {
  const t = useTheme();
  const router = useRouter();
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();
  const { data, saveEntry, addDocument } = useData();
  const vehicle = data.vehicles.find((v) => v.id === vehicleId) ?? data.vehicles[0];

  const [busy, setBusy] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [photoUri, setPhotoUri] = useState<string | undefined>(undefined);
  const [message, setMessage] = useState<string | undefined>(undefined);
  const [company, setCompany] = useState('');
  const [policy, setPolicy] = useState('');
  const [plate, setPlate] = useState('');
  const [start, setStart] = useState<string | undefined>(undefined);
  const [end, setEnd] = useState<string | undefined>(undefined);
  const [premium, setPremium] = useState('');
  const [keepPhoto, setKeepPhoto] = useState(true);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const pick = async (source: 'camera' | 'library') => {
    setMessage(undefined);
    const perm =
      source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setMessage('Χρειάζεται άδεια για την κάμερα/φωτογραφίες.');
      return;
    }
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 1 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
    if (result.canceled || !result.assets?.length) return;
    const uri = result.assets[0].uri;
    setPhotoUri(uri);

    if (!isSupported) {
      setMessage('Η ανάγνωση δεν υποστηρίζεται σε αυτή τη συσκευή · συμπλήρωσε τα πεδία με το χέρι.');
      setScanned(true);
      return;
    }
    setBusy(true);
    try {
      const f = parseInsurance(await extractTextFromImage(uri));
      setCompany(f.company ?? '');
      setPolicy(f.policyNumber ?? '');
      setPlate(f.plate ?? '');
      setStart(f.startDate);
      setEnd(f.endDate);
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
    if (!start) e.start = 'Επίλεξε ημερομηνία έναρξης';
    const p = parseNumber(premium);
    if (p === null) e.premium = 'Μόνο αριθμός';
    setErrors(e);
    if (Object.keys(e).length || !start || !vehicle) return;
    saveEntry({
      id: newId(),
      vehicleId: vehicle.id,
      kind: 'insurance',
      date: start,
      nextDueDate: end,
      cost: p ?? undefined,
      note: [company.trim(), policy.trim() && `Αρ. ${policy.trim()}`, plate.trim()].filter(Boolean).join(' · ') || undefined,
    });
    if (keepPhoto && photoUri) {
      try {
        const id = newId();
        addDocument({ id, type: 'insurance', uri: saveImage(photoUri, id), date: todayISO(), vehicleId: vehicle.id, title: company.trim() || undefined });
      } catch {
        // the entry is saved even if the photo copy fails
      }
    }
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
      right={
        <View style={[styles.badge, { backgroundColor: t.tones.tires.bg }]}>
          <Icon name="lock" size={14} color={t.tones.tires.fg} strokeWidth={2.4} />
          <Text style={[styles.badgeText, { color: t.tones.tires.fg }]}>Μόνο στη συσκευή</Text>
        </View>
      }
      footer={scanned ? <Btn label="Αποθήκευση & υπενθύμιση" onPress={save} /> : undefined}
    >
      <Text style={[styles.p, { color: t.muted }]}>{vehicle.name} · Η ανάγνωση γίνεται στο κινητό σου. Τίποτα δεν ανεβαίνει πουθενά.</Text>
      <ScanIllustration uri={photoUri} />
      <View style={styles.gap} />
      <Row>
        <Btn icon="camera" label="Κάμερα" onPress={() => pick('camera')} />
        <Btn variant="tonal" icon="image" label="Από φωτογραφίες" onPress={() => pick('library')} />
      </Row>
      {busy ? <ActivityIndicator style={styles.gap} color={t.primaryText} /> : null}
      {message ? <Text style={[styles.message, { color: t.text }]}>{message}</Text> : null}

      {scanned ? (
        <View style={styles.gap}>
          <Field label="Εταιρεία" value={company} onChangeText={setCompany} />
          <Field label="Αρ. συμβολαίου" value={policy} onChangeText={setPolicy} />
          <Field label="Πινακίδα" value={plate} onChangeText={setPlate} />
          <DateField label="Έναρξη" value={start} onChange={setStart} error={errors.start} />
          <DateField
            label="Λήξη"
            value={end}
            onChange={setEnd}
            clearable
            placeholder={`Κενό = ${formatDate(addMonths(start ?? todayISO(), 12))}`}
          />
          <Field label="Ασφάλιστρο (€)" value={premium} onChangeText={setPremium} keyboardType="decimal-pad" error={errors.premium} />
          <View style={styles.gap} />
          <Row>
            <Btn
              small
              variant={keepPhoto ? 'primary' : 'tonal'}
              icon="docs"
              label={keepPhoto ? 'Κράτα τη φωτογραφία στα Έγγραφα ✓' : 'Κράτα τη φωτογραφία στα Έγγραφα'}
              onPress={() => setKeepPhoto((k) => !k)}
            />
          </Row>
          <Section>Χρήσιμα</Section>
          <Row>
            {actionsFor('insurance', vehicle.kind).map((a) => (
              <Btn key={a.label} small variant="tonal" icon={a.mapsQuery ? 'pin' : 'compare'} label={a.label} onPress={() => runAction(a)} />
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
  p: { fontSize: 14, lineHeight: 20, marginTop: -8, marginBottom: 14 },
  illu: { height: 200, borderRadius: 28, overflow: 'hidden', alignItems: 'center', justifyContent: 'center' },
  paper: { width: '64%', height: 150, backgroundColor: '#E9E7E1', borderRadius: 6, padding: 14, gap: 8 },
  line: { height: 5, borderRadius: 3, backgroundColor: '#C5C3BC' },
  hl: { height: 14, backgroundColor: 'rgba(200,242,90,0.6)' },
  photo: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0 },
  gap: { marginTop: 14 },
  message: { fontSize: 14, marginTop: 14 },
  hint: { fontSize: 14, lineHeight: 20, marginTop: 16 },
  badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, height: 36, borderRadius: 14 },
  badgeText: { fontSize: 13, fontWeight: '600' },
});
