// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { useColorScheme } from 'react-native';
import type { EntryKind } from './domain/types.ts';
import { useSettings } from './store/settings.tsx';

type Tone = { bg: string; fg: string };

// Colours from the design canvas (Android dark / light).
const dark = {
  mode: 'dark' as 'dark' | 'light',
  bg: '#0F1013',
  surface: '#17191D',
  surfaceHigh: '#1D2025',
  nav: '#24272D',
  text: '#ECEDEF',
  muted: '#A3A7AF',
  primary: '#C8F25A',
  onPrimary: '#151A05',
  primaryText: '#C8F25A',
  primaryContainer: '#3A4020',
  danger: '#FF8A7A',
  dangerContainer: '#4A2420',
  onDanger: '#FFE1DC',
  tones: {
    kteo: { bg: '#3A2A20', fg: '#FFB38A' },
    emissions: { bg: '#3A2A20', fg: '#FFB38A' },
    insurance: { bg: '#2A2540', fg: '#C9B6FF' },
    roadTax: { bg: '#3A4020', fg: '#C8F25A' },
    tires: { bg: '#1F3328', fg: '#8FE3B5' },
    service: { bg: '#1F3328', fg: '#8FE3B5' },
    other: { bg: '#1D2A3A', fg: '#9CC8FF' },
    odometer: { bg: '#24272D', fg: '#ECEDEF' },
  } as Record<EntryKind, Tone>,
};

const light: typeof dark = {
  mode: 'light',
  bg: '#F7F7F2',
  surface: '#FFFFFF',
  surfaceHigh: '#ECEDE6',
  nav: '#FFFFFF',
  text: '#15171A',
  muted: '#5C6068',
  primary: '#C8F25A',
  onPrimary: '#151A05',
  primaryText: '#3B5A00',
  primaryContainer: '#E4F5B8',
  danger: '#B3261E',
  dangerContainer: '#FFDAD5',
  onDanger: '#410E0B',
  tones: {
    kteo: { bg: '#FFEDE3', fg: '#A8430F' },
    emissions: { bg: '#FFEDE3', fg: '#A8430F' },
    insurance: { bg: '#EEE9FF', fg: '#5B3FD6' },
    roadTax: { bg: '#E4F5B8', fg: '#3B5A00' },
    tires: { bg: '#E3F5EA', fg: '#1D7A45' },
    service: { bg: '#E3F5EA', fg: '#1D7A45' },
    other: { bg: '#E3EEFF', fg: '#1F5FB0' },
    odometer: { bg: '#ECEDE6', fg: '#15171A' },
  },
};

export type Palette = typeof dark;

export function useTheme(): Palette {
  const scheme = useColorScheme();
  const { theme } = useSettings();
  const mode = theme === 'system' ? (scheme === 'light' ? 'light' : 'dark') : theme;
  return mode === 'light' ? light : dark;
}
