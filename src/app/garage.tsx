import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { VEHICLE_KIND_LABEL, todayISO } from '../labels.ts';
import { needsPro, useIsPro } from '../pro.ts';
import { useData } from '../store/data.tsx';
import { useTheme } from '../theme.ts';
import { Btn, Screen } from '../ui.tsx';

export default function Garage() {
  const t = useTheme();
  const router = useRouter();
  const { data } = useData();
  const isPro = useIsPro();
  const year = todayISO().slice(0, 4);
  const costThisYear = (vehicleId: string) =>
    data.entries
      .filter((e) => e.vehicleId === vehicleId && e.date.startsWith(year))
      .reduce((sum, e) => sum + (e.cost ?? 0), 0);
  const total = data.vehicles.reduce((sum, v) => sum + costThisYear(v.id), 0);

  return (
    <Screen
      back
      title="Γκαράζ"
      right={<Btn small label="+ Όχημα" onPress={() => router.push(needsPro('vehicle', data.vehicles.length, isPro) ? '/pro' : '/vehicle/new')} />}
    >
      <Text style={[styles.sub, { color: t.muted }]}>
        {data.vehicles.length} οχήματα · €{total.toLocaleString('el-GR')} έξοδα {year}
      </Text>
      {data.vehicles.map((v) => {
        const specs = [VEHICLE_KIND_LABEL[v.kind], v.plate, v.year, v.cc && `${v.cc}cc`, v.hp && `${v.hp}hp`]
          .filter(Boolean)
          .join(' · ');
        return (
          <Pressable
            key={v.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/vehicle/[id]', params: { id: v.id } })}
            style={[styles.card, { backgroundColor: t.surface }]}
          >
            <Text style={[styles.name, { color: t.text }]}>{v.name}</Text>
            <Text style={[styles.specs, { color: t.muted }]}>{specs}</Text>
            <Text style={[styles.cost, { color: t.primaryText }]}>
              €{costThisYear(v.id).toLocaleString('el-GR')} φέτος
            </Text>
          </Pressable>
        );
      })}
      <View style={styles.backup}>
        <Btn variant="tonal" label="Αντίγραφο ασφαλείας" onPress={() => router.push('/backup')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  sub: { fontSize: 14, marginTop: -8, marginBottom: 16 },
  card: { borderRadius: 26, padding: 18, marginBottom: 10 },
  name: { fontSize: 18, fontWeight: '600' },
  specs: { fontSize: 13, marginTop: 3 },
  cost: { fontSize: 13, fontWeight: '600', marginTop: 8 },
  backup: { marginTop: 20 },
});
