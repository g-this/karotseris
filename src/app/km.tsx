// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { newId, parseNumber } from '../domain/input.ts';
import { currentKm } from '../domain/reminders.ts';
import { todayISO } from '../labels.ts';
import { useData } from '../store/data.tsx';
import { useTheme } from '../theme.ts';
import { Btn, Field, Screen } from '../ui.tsx';

// Quick odometer update: keeps the service-by-km warning accurate.
export default function KmUpdate() {
  const t = useTheme();
  const router = useRouter();
  const { vehicleId } = useLocalSearchParams<{ vehicleId: string }>();
  const { data, saveEntry } = useData();
  const vehicle = data.vehicles.find((v) => v.id === vehicleId) ?? data.vehicles[0];
  const last = vehicle ? currentKm(data.entries, vehicle.id) : undefined;
  const [km, setKm] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);

  const save = () => {
    const n = parseNumber(km);
    if (n == null) return setError('Γράψε τα χιλιόμετρα');
    if (last != null && n < last) return setError(`Λιγότερα από τα τελευταία (${last.toLocaleString('el-GR')})`);
    if (!vehicle) return;
    saveEntry({ id: newId(), vehicleId: vehicle.id, kind: 'odometer', date: todayISO(), km: n });
    router.back();
  };

  return (
    <Screen back title="Ενημέρωση χλμ" footer={<Btn label="Αποθήκευση" onPress={save} />}>
      <Text style={[styles.p, { color: t.muted }]}>
        {vehicle?.name} · τελευταία ένδειξη: {last != null ? `${last.toLocaleString('el-GR')} χλμ` : '—'}
      </Text>
      <Field label="Χιλιόμετρα τώρα" value={km} onChangeText={setKm} keyboardType="number-pad" error={error} />
    </Screen>
  );
}

const styles = StyleSheet.create({ p: { fontSize: 14, marginTop: -8, marginBottom: 12 } });
