// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Icon, type IconName } from './components/Icon.tsx';
import type { ISODate } from './domain/dates.ts';
import { formatDate, isoFromDate } from './labels.ts';
import { useTheme } from './theme.ts';

export function Screen({ title, back, right, children, footer, tabs }: {
  title?: string;
  back?: boolean;
  right?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  tabs?: boolean; // screen sits above the floating tab bar
}) {
  const t = useTheme();
  const router = useRouter();
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: t.bg }]} edges={['top', 'left', 'right']}>
      {back || right ? (
        <View style={styles.header}>
          {back ? <IconButton icon="back" label="Πίσω" onPress={() => router.back()} /> : <View />}
          <View style={styles.headerRight}>{right}</View>
        </View>
      ) : null}
      <ScrollView contentContainerStyle={[styles.content, { paddingBottom: tabs || footer ? 140 : 40 }]} keyboardShouldPersistTaps="handled">
        {title ? <Text style={[styles.title, { color: t.text }]}>{title}</Text> : null}
        {children}
      </ScrollView>
      {footer ? <View style={styles.footer}>{footer}</View> : null}
    </SafeAreaView>
  );
}

export function IconButton({ icon, label, onPress, tone }: { icon: IconName; label: string; onPress: () => void; tone?: { bg: string; fg: string } }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[styles.iconBtn, { backgroundColor: tone?.bg ?? t.surfaceHigh }]}
    >
      <Icon name={icon} size={22} color={tone?.fg ?? t.text} />
    </Pressable>
  );
}

export function Btn({ label, onPress, variant = 'primary', small, icon }: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'tonal' | 'danger' | 'onPrimary';
  small?: boolean;
  icon?: IconName;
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
      {icon ? <Icon name={icon} size={small ? 16 : 20} color={colors.fg} /> : null}
      <Text style={[small ? styles.btnSmallText : styles.btnText, { color: colors.fg }]}>{label}</Text>
    </Pressable>
  );
}

export function Chip({ label, selected, onPress, icon }: { label: string; selected?: boolean; onPress: () => void; icon?: IconName }) {
  const t = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      style={[styles.chip, { backgroundColor: selected ? t.primary : t.surfaceHigh, borderRadius: selected ? 22 : 12 }]}
    >
      {icon ? <Icon name={icon} size={18} color={selected ? t.onPrimary : t.text} /> : null}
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

// Date picker field: Android opens the system dialog, iOS shows an inline calendar.
export function DateField({ label, value, onChange, placeholder = 'Επίλεξε ημερομηνία', clearable, error }: {
  label: string;
  value?: ISODate;
  onChange: (iso: ISODate | undefined) => void;
  placeholder?: string;
  clearable?: boolean;
  error?: string;
}) {
  const t = useTheme();
  const [iosOpen, setIosOpen] = useState(false);
  const current = value ? new Date(Number(value.slice(0, 4)), Number(value.slice(5, 7)) - 1, Number(value.slice(8, 10))) : new Date();

  const open = () => {
    if (Platform.OS === 'android') {
      DateTimePickerAndroid.open({
        value: current,
        mode: 'date',
        onChange: (event, date) => {
          if (event.type === 'set' && date) onChange(isoFromDate(date));
        },
      });
    } else {
      setIosOpen((o) => !o);
    }
  };

  return (
    <View style={[styles.field, { backgroundColor: t.surface }, error ? { borderColor: t.danger, borderWidth: 1.5 } : null]}>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={open} style={styles.dateRow}>
        <View style={styles.dateText}>
          <Text style={[styles.fieldLabel, { color: error ? t.danger : t.muted }]}>{error ?? label}</Text>
          <Text style={[styles.fieldInput, { color: value ? t.text : t.muted }]}>{value ? formatDate(value) : placeholder}</Text>
        </View>
        {clearable && value ? (
          <Pressable accessibilityRole="button" accessibilityLabel="Καθαρισμός" onPress={() => onChange(undefined)} hitSlop={10}>
            <Text style={[styles.clear, { color: t.muted }]}>✕</Text>
          </Pressable>
        ) : null}
      </Pressable>
      {Platform.OS === 'ios' && iosOpen ? (
        <DateTimePicker
          value={current}
          mode="date"
          display="inline"
          onChange={(_e: unknown, date?: Date) => {
            if (date) onChange(isoFromDate(date));
          }}
        />
      ) : null}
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

// Coloured rounded square with an icon (reminder or vehicle type).
export function IconTile({ icon, tone, size = 44, radius = 14 }: { icon: IconName; tone: { bg: string; fg: string }; size?: number; radius?: number }) {
  return (
    <View style={{ width: size, height: size, borderRadius: radius, backgroundColor: tone.bg, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name={icon} size={size * 0.5} color={tone.fg} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  header: { height: 60, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  headerRight: { flexDirection: 'row', gap: 8 },
  iconBtn: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 16 },
  title: { fontSize: 36, fontWeight: '300', letterSpacing: -1, marginBottom: 16 },
  footer: { position: 'absolute', left: 16, right: 16, bottom: 28 },
  btn: { height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, flexDirection: 'row', gap: 8 },
  btnText: { fontSize: 17, fontWeight: '700' },
  btnSmall: { height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 14, flexDirection: 'row', gap: 6 },
  btnSmallText: { fontSize: 14, fontWeight: '600' },
  chip: { height: 44, paddingHorizontal: 16, justifyContent: 'center', alignItems: 'center', flexDirection: 'row', gap: 8 },
  chipText: { fontSize: 15, fontWeight: '600' },
  field: { borderRadius: 18, paddingHorizontal: 16, paddingVertical: 10, marginBottom: 6 },
  fieldLabel: { fontSize: 12 },
  fieldInput: { fontSize: 17, paddingVertical: 4 },
  dateRow: { flexDirection: 'row', alignItems: 'center' },
  dateText: { flex: 1 },
  clear: { fontSize: 18, paddingHorizontal: 6 },
  section: { fontSize: 20, fontWeight: '600', marginTop: 22, marginBottom: 10 },
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
});
