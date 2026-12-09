// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { newId } from '../../domain/input.ts';
import type { DocType } from '../../domain/types.ts';
import { saveImage } from '../../files.ts';
import { DOC_TYPE_LABEL, formatDate, todayISO } from '../../labels.ts';
import { needsPro, useIsPro } from '../../pro.ts';
import { useData } from '../../store/data.tsx';
import { useTheme } from '../../theme.ts';
import { Btn, Chip, Row, Screen, Section } from '../../ui.tsx';

const TYPES: DocType[] = ['insurance', 'registration', 'license', 'greenCard', 'other'];

export default function Documents() {
  const t = useTheme();
  const router = useRouter();
  const { data, addDocument } = useData();
  const isPro = useIsPro();
  const [type, setType] = useState<DocType>('insurance');
  const [vehicleId, setVehicleId] = useState<string | null>(null); // null = personal / all
  const [message, setMessage] = useState<string | undefined>(undefined);
  const docs = (data.documents ?? [])
    .filter((d) => (vehicleId ? d.vehicleId === vehicleId : true))
    .sort((a, b) => (a.date < b.date ? 1 : -1));

  const add = async (source: 'camera' | 'library') => {
    if (needsPro('documents', data.vehicles.length, isPro)) {
      router.push('/pro');
      return;
    }
    setMessage(undefined);
    const perm =
      source === 'camera' ? await ImagePicker.requestCameraPermissionsAsync() : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) {
      setMessage('Χρειάζεται άδεια για την κάμερα/φωτογραφίες.');
      return;
    }
    const result =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 })
        : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
    if (result.canceled || !result.assets?.length) return;
    try {
      const id = newId();
      const uri = saveImage(result.assets[0].uri, id);
      addDocument({ id, type, uri, date: todayISO(), vehicleId: type === 'license' ? undefined : vehicleId ?? undefined });
      setMessage(`Αποθηκεύτηκε: ${DOC_TYPE_LABEL[type]}`);
    } catch {
      setMessage('Η αποθήκευση απέτυχε. Δοκίμασε ξανά.');
    }
  };

  return (
    <Screen tabs title="Έγγραφα">
      <Text style={[styles.p, { color: t.muted }]}>Φωτογραφίες εγγράφων, αποθηκευμένες μόνο στο κινητό σου.</Text>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
        <Chip label="Όλα" selected={vehicleId === null} onPress={() => setVehicleId(null)} />
        {data.vehicles.map((v) => (
          <Chip key={v.id} icon={v.kind} label={v.name} selected={v.id === vehicleId} onPress={() => setVehicleId(v.id)} />
        ))}
      </ScrollView>

      <Section>Νέο έγγραφο</Section>
      <Row>
        {TYPES.map((k) => (
          <Chip key={k} label={DOC_TYPE_LABEL[k]} selected={k === type} onPress={() => setType(k)} />
        ))}
      </Row>
      <View style={styles.gap} />
      <Row>
        <Btn icon="camera" label="Κάμερα" onPress={() => add('camera')} />
        <Btn variant="tonal" icon="image" label="Από φωτογραφίες" onPress={() => add('library')} />
      </Row>
      {message ? <Text style={[styles.message, { color: t.text }]}>{message}</Text> : null}

      <Section>Αποθηκευμένα</Section>
      {docs.length === 0 ? <Text style={[styles.p, { color: t.muted }]}>Κανένα έγγραφο ακόμα.</Text> : null}
      <View style={styles.grid}>
        {docs.map((d) => {
          const vehicle = data.vehicles.find((v) => v.id === d.vehicleId);
          return (
            <Pressable
              key={d.id}
              accessibilityRole="button"
              accessibilityLabel={DOC_TYPE_LABEL[d.type]}
              onPress={() => router.push({ pathname: '/document/[id]', params: { id: d.id } })}
              style={[styles.card, { backgroundColor: t.surface }]}
            >
              <Image source={{ uri: d.uri }} style={styles.thumb} resizeMode="cover" />
              <Text style={[styles.cardTitle, { color: t.text }]} numberOfLines={1}>{DOC_TYPE_LABEL[d.type]}</Text>
              <Text style={[styles.cardSub, { color: t.muted }]} numberOfLines={1}>
                {vehicle ? vehicle.name : 'Προσωπικό'} · {formatDate(d.date)}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  p: { fontSize: 14, lineHeight: 20, marginTop: -8, marginBottom: 12 },
  chips: { gap: 8, paddingBottom: 4 },
  gap: { height: 12 },
  message: { fontSize: 14, marginTop: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  card: { width: '48%', borderRadius: 20, padding: 8 },
  thumb: { width: '100%', aspectRatio: 0.75, borderRadius: 14, backgroundColor: '#00000022' },
  cardTitle: { fontSize: 14, fontWeight: '600', marginTop: 8, marginHorizontal: 4 },
  cardSub: { fontSize: 12, marginTop: 2, marginHorizontal: 4, marginBottom: 4 },
});
