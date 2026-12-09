// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { useRouter } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import { useData } from '../store/data.tsx';
import { useSettings, type ThemeChoice } from '../store/settings.tsx';
import { useTheme } from '../theme.ts';
import { Btn, Chip, DateField, Row, Screen, Section } from '../ui.tsx';

const THEMES: { value: ThemeChoice; label: string; icon: 'auto' | 'moon' | 'sun' }[] = [
  { value: 'system', label: 'Αυτόματο', icon: 'auto' },
  { value: 'dark', label: 'Σκούρο', icon: 'moon' },
  { value: 'light', label: 'Ανοιχτό', icon: 'sun' },
];
const LEAD_DAYS = [7, 14, 30];
const HOURS = [8, 9, 10, 18, 20];

export default function SettingsScreen() {
  const t = useTheme();
  const router = useRouter();
  const { theme, leadDays, notifyHour, update } = useSettings();
  const { data, setLicenseExpiry } = useData();

  return (
    <Screen back title="Ρυθμίσεις">
      <Section>Θέμα</Section>
      <Row>
        {THEMES.map((o) => (
          <Chip key={o.value} icon={o.icon} label={o.label} selected={theme === o.value} onPress={() => update({ theme: o.value })} />
        ))}
      </Row>

      <Section>Υπενθυμίσεις</Section>
      <Text style={[styles.label, { color: t.muted }]}>Πόσες μέρες πριν (τα τέλη πάντα 1 Δεκεμβρίου)</Text>
      <Row>
        {LEAD_DAYS.map((d) => (
          <Chip key={d} label={`${d} μέρες`} selected={leadDays === d} onPress={() => update({ leadDays: d })} />
        ))}
      </Row>
      <Text style={[styles.label, { color: t.muted }]}>Ώρα ειδοποίησης</Text>
      <Row>
        {HOURS.map((h) => (
          <Chip key={h} label={`${String(h).padStart(2, '0')}:00`} selected={notifyHour === h} onPress={() => update({ notifyHour: h })} />
        ))}
      </Row>

      <Section>Δίπλωμα οδήγησης</Section>
      <DateField
        label="Λήξη διπλώματος (υπενθύμιση 60 μέρες πριν)"
        value={data.licenseExpiry}
        onChange={setLicenseExpiry}
        clearable
        placeholder="προαιρετικό"
      />

      <Section>Δεδομένα</Section>
      <Btn variant="tonal" icon="docs" label="Αντίγραφο ασφαλείας" onPress={() => router.push('/backup')} />

      <Section>Απόρρητο</Section>
      <View style={[styles.card, { backgroundColor: t.surface }]}>
        <Text style={[styles.p, { color: t.text }]}>
          Ο Καροτσέρης δεν έχει λογαριασμούς και δεν στέλνει τα δεδομένα σου πουθενά. Οχήματα, καταχωρίσεις, έγγραφα και φωτογραφίες
          μένουν μόνο στο κινητό σου. Η σάρωση ασφαλιστηρίου γίνεται στη συσκευή.
        </Text>
        <Text style={[styles.p, { color: t.muted }]}>
          Οι σύνδεσμοι «Σύγκρινε τιμές» και «Τιμές λάστιχα» ανοίγουν συνεργαζόμενες ιστοσελίδες (σύνδεσμοι συνεργατών). Τα κουμπιά
          «κοντά μου» ανοίγουν την εφαρμογή χαρτών του κινητού σου.
        </Text>
      </View>
      <Text style={[styles.version, { color: t.muted }]}>Καροτσέρης · έκδοση 1.0</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  label: { fontSize: 13, marginTop: 4, marginBottom: 8 },
  card: { borderRadius: 22, padding: 16, gap: 10 },
  p: { fontSize: 14, lineHeight: 21 },
  version: { fontSize: 12, textAlign: 'center', marginTop: 24 },
});
