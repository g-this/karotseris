import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../theme.ts';
import { Screen } from '../ui.tsx';

const FEATURES = [
  'Απεριόριστα οχήματα (αυτοκίνητα, μηχανές, ηλεκτρικά, πατίνια)',
  'Σάρωση ασφαλιστηρίου στο κινητό',
  'Ιστορικό εξόδων ανά όχημα',
];

// Shown when a free user reaches a Pro feature (only once PAYWALL_ENABLED is true).
export default function Pro() {
  const t = useTheme();
  return (
    <Screen back title="Καροτσέρης Pro">
      {FEATURES.map((f) => (
        <View key={f} style={[styles.item, { backgroundColor: t.surface }]}>
          <Text style={[styles.itemText, { color: t.text }]}>✓ {f}</Text>
        </View>
      ))}
      <Text style={[styles.note, { color: t.muted }]}>
        Οι αγορές ενεργοποιούνται με την κυκλοφορία στο Play Store και στο App Store.
      </Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  item: { borderRadius: 18, padding: 16, marginBottom: 6 },
  itemText: { fontSize: 16 },
  note: { fontSize: 14, lineHeight: 20, marginTop: 16 },
});
