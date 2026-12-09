// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

// Shown instead of a crash when a screen throws. Uses fixed colours (no providers needed).
export function ErrorScreen({ error, retry }: { error: Error; retry: () => void }) {
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Κάτι πήγε στραβά</Text>
      <Text style={styles.p}>Στείλε μου στιγμιότυπο αυτής της οθόνης για να το διορθώσουμε.</Text>
      <ScrollView style={styles.box}>
        <Text style={styles.err} selectable>
          {String(error?.message ?? error)}
          {'\n\n'}
          {String(error?.stack ?? '').split('\n').slice(0, 8).join('\n')}
        </Text>
      </ScrollView>
      <Pressable accessibilityRole="button" onPress={retry} style={styles.btn}>
        <Text style={styles.btnText}>Δοκίμασε ξανά</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, backgroundColor: '#0F1013', padding: 24, paddingTop: 72, gap: 14 },
  title: { color: '#ECEDEF', fontSize: 26, fontWeight: '700' },
  p: { color: '#A3A7AF', fontSize: 15, lineHeight: 21 },
  box: { maxHeight: 320, backgroundColor: '#17191D', borderRadius: 16, padding: 12 },
  err: { color: '#FFB38A', fontSize: 12, fontFamily: 'monospace' },
  btn: { height: 56, borderRadius: 28, backgroundColor: '#C8F25A', alignItems: 'center', justifyContent: 'center' },
  btnText: { color: '#151A05', fontSize: 17, fontWeight: '700' },
});
