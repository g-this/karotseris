// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { useState } from 'react';
import { Alert, Share, StyleSheet, Text } from 'react-native';
import { parseBackup, serializeBackup } from '../domain/backup.ts';
import { useData } from '../store/data.tsx';
import { useTheme } from '../theme.ts';
import { Btn, Field, Screen, Section } from '../ui.tsx';

export default function Backup() {
  const t = useTheme();
  const { data, replaceAll } = useData();
  const [text, setText] = useState('');
  const [error, setError] = useState<string | undefined>();

  const exportData = () => Share.share({ message: serializeBackup(data) }).catch(() => {});

  const importData = () => {
    const parsed = parseBackup(text);
    if (!parsed) {
      setError('Δεν είναι έγκυρο αντίγραφο Καροτσέρη');
      return;
    }
    setError(undefined);
    Alert.alert(
      'Επαναφορά',
      `Θα αντικατασταθούν όλα τα δεδομένα με ${parsed.vehicles.length} οχήματα και ${parsed.entries.length} καταχωρίσεις.`,
      [
        { text: 'Άκυρο', style: 'cancel' },
        { text: 'Επαναφορά', style: 'destructive', onPress: () => { replaceAll(parsed); setText(''); } },
      ],
    );
  };

  return (
    <Screen back title="Αντίγραφο ασφαλείας">
      <Text style={[styles.p, { color: t.muted }]}>
        Τα δεδομένα μένουν μόνο στο κινητό σου. Κράτα ένα αντίγραφο (π.χ. στο email ή στο Drive σου) για αλλαγή ή απώλεια κινητού. Οι φωτογραφίες των εγγράφων δεν περιλαμβάνονται.
      </Text>
      <Btn label="Εξαγωγή αντιγράφου" onPress={exportData} />
      <Section>Επαναφορά</Section>
      <Field label="Επικόλλησε εδώ το αντίγραφο" value={text} onChangeText={setText} multiline error={error} />
      <Btn variant="tonal" label="Επαναφορά" onPress={importData} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  p: { fontSize: 15, lineHeight: 22, marginBottom: 16 },
});
