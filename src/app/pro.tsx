// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { StyleSheet, Text, View } from 'react-native';
import { Icon, type IconName } from '../components/Icon.tsx';
import { useTheme } from '../theme.ts';
import { Screen, Section } from '../ui.tsx';

const PRO: { icon: IconName; text: string }[] = [
  { icon: 'car', text: 'Απεριόριστα οχήματα (αυτοκίνητα, μηχανές, ηλεκτρικά, πατίνια)' },
  { icon: 'camera', text: 'Σάρωση ασφαλιστηρίου στο κινητό' },
  { icon: 'docs', text: 'Πορτοφόλι εγγράφων (ασφαλιστήριο, άδεια, δίπλωμα, πράσινη κάρτα)' },
  { icon: 'other', text: 'Δικές σου υπενθυμίσεις «Άλλο» (μπαταρία, κάρτα στάθμευσης…)' },
  { icon: 'costs', text: 'Ιστορικό εξόδων όλων των ετών' },
];
const FREE = ['1 όχημα', 'ΚΤΕΟ, ασφάλεια, τέλη, λάστιχα, service, κάρτα καυσαερίων', 'Ειδοποιήσεις', 'Δίπλωμα οδήγησης', 'Έξοδα τρέχοντος έτους', 'Αντίγραφο ασφαλείας'];

// Shown when a free user reaches a Pro feature (only once PAYWALL_ENABLED is true).
export default function Pro() {
  const t = useTheme();
  return (
    <Screen back title="Καροτσέρης Pro">
      {PRO.map((f) => (
        <View key={f.text} style={[styles.item, { backgroundColor: t.surface }]}>
          <Icon name={f.icon} size={22} color={t.primaryText} />
          <Text style={[styles.itemText, { color: t.text }]}>{f.text}</Text>
        </View>
      ))}
      <Section>Δωρεάν για πάντα</Section>
      <Text style={[styles.free, { color: t.muted }]}>{FREE.join(' · ')}</Text>
      <Text style={[styles.note, { color: t.muted }]}>Οι αγορές ενεργοποιούνται με την κυκλοφορία στο Play Store και στο App Store.</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 18, padding: 16, marginBottom: 6 },
  itemText: { flex: 1, fontSize: 15, lineHeight: 21 },
  free: { fontSize: 14, lineHeight: 21 },
  note: { fontSize: 14, lineHeight: 20, marginTop: 16 },
});
