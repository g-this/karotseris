import { useRouter } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from './theme.ts';

export function Screen({ title, back, right, children, footer }: {
  title?: string;
  back?: boolean;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const t = useTheme();
  const router = useRouter();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: t.bg }]}>
      <View style={styles.header}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Πίσω"
            onPress={() => router.back()}
            style={[styles.backBtn, { backgroundColor: t.surfaceHigh }]}
          >
            <Text style={[styles.backText, { color: t.text }]}>‹</Text>
          </Pressable>
        ) : (
          <View />
        )}
        {right}
      </View>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        {title ? <Text style={[styles.title, { color: t.text }]}>{title}</Text> : null}
        {children}
      </ScrollView>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function Btn({ label, onPress, variant = 'primary', small }: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'tonal' | 'danger' | 'onPrimary';
  small?: boolean;
}) {
  const t = useTheme();
  const colors = {
    primary: { bg: t.primary, fg: t.onPrimary },
    tonal: { bg: t.surfaceHigh, fg: t.text },
    danger: { bg: t.surfaceHigh, fg: t.danger },
    onPrimary: { bg: 'rgba(21,26,5,0.12)', fg: t.onPrimary },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={[small ? styles.btnSmall : styles.btn, { backgroundColor: colors.bg }]}
    >
      <Text style={[small ? styles.btnSmallText : styles.btnText, { color: colors.fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: selected ? t.primary : t.surfaceHigh, borderRadius: selected ? 22 : 12 }]}
    >
      <Text style={[styles.chipText, { color: selected ? t.onPrimary : t.text }]}>{label}</Text>
    </Pressable>
  );
}

export function Field({ label, value, onChangeText, placeholder, keyboardType, multiline, error }: {
  label: string;
  value: string;
  onChangeText: (s: string) => void;
  placeholder?: string;
  keyboardType?: KeyboardTypeOptions;
  multiline?: boolean;
  error?: string;
}) {
  const t = useTheme();
  return (
    <View style={[styles.field, { backgroundColor: t.surface }, error ? { borderColor: t.danger, borderWidth: 1.5 } : null]}>
      <Text style={[styles.fieldLabel, { color: error ? t.danger : t.muted }]}>{error ?? label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={t.muted}
        keyboardType={keyboardType}
        multiline={multiline}
        style={[styles.fieldInput, { color: t.text }, multiline ? { minHeight: 120, textAlignVertical: 'top' } : null]}
      />
    </View>
  );
}

export function Section({ children }: { children: ReactNode }) {
  const t = useTheme();
  return <Text style={[styles.section, { color: t.text }]}>{children}</Text>;
}

export function Row({ children }: { children: ReactNode }) {
  return <View style={styles.row}>{children}</View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { height: 56, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  backBtn: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  backText: { fontSize: 30, marginTop: -4 },
  content: { padding: 16, paddingBottom: 120 },
  title: { fontSize: 34, fontWeight: '300', letterSpacing: -1, marginBottom: 16 },
  footer: { position: 'absolute', left: 16, right: 16, bottom: 24 },
  btn: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22 },
  btnText: { fontSize: 17, fontWeight: '700' },
  btnSmall: { height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14 },
  btnSmallText: { fontSize: 14, fontWeight: '600' },
  chip: { height: 44, paddingHorizontal: 16, justifyContent: 'center' },
  chipText: { fontSize: 15, fontWeight: '600' },
  field: { borderRadius: 18, paddingHorizontal: 16, paddingVertical: 10, marginBottom: 6 },
  fieldLabel: { fontSize: 12 },
  fieldInput: { fontSize: 17, paddingVertical: 4 },
  section: { fontSize: 20, fontWeight: '600', marginTop: 22, marginBottom: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
