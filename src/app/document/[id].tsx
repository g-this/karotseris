// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Image, StyleSheet, Text } from 'react-native';
import { DOC_TYPE_LABEL, formatDate } from '../../labels.ts';
import { useData } from '../../store/data.tsx';
import { useTheme } from '../../theme.ts';
import { IconButton, Screen } from '../../ui.tsx';

export default function DocumentViewer() {
  const t = useTheme();
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data, deleteDocument } = useData();
  const doc = (data.documents ?? []).find((d) => d.id === id);
  const vehicle = data.vehicles.find((v) => v.id === doc?.vehicleId);

  if (!doc) {
    return (
      <Screen back title="Έγγραφο">
        <Text style={{ color: t.muted }}>Το έγγραφο δεν βρέθηκε.</Text>
      </Screen>
    );
  }

  const remove = () =>
    Alert.alert('Διαγραφή εγγράφου', 'Η φωτογραφία θα διαγραφεί από το κινητό.', [
      { text: 'Άκυρο', style: 'cancel' },
      {
        text: 'Διαγραφή',
        style: 'destructive',
        onPress: () => {
          deleteDocument(doc.id);
          router.back();
        },
      },
    ]);

  return (
    <Screen back title={DOC_TYPE_LABEL[doc.type]} right={<IconButton icon="trash" label="Διαγραφή" onPress={remove} />}>
      <Text style={[styles.sub, { color: t.muted }]}>
        {vehicle ? vehicle.name : 'Προσωπικό'} · {formatDate(doc.date)}
      </Text>
      <Image source={{ uri: doc.uri }} style={styles.image} resizeMode="contain" />
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: { fontSize: 14, marginTop: -8, marginBottom: 12 },
  image: { width: '100%', aspectRatio: 0.7, borderRadius: 16 },
});
