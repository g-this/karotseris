import { useColorScheme } from 'react-native';
import type { ReminderKind } from './domain/types.ts';

type Tone = { bg: string; fg: string };

// Colours from the design canvas (Android dark / light).
const dark = {
  bg: '#0F1013',
  surface: '#17191D',
  surfaceHigh: '#1D2025',
  text: '#ECEDEF',
  muted: '#A3A7AF',
  primary: '#C8F25A',
  onPrimary: '#151A05',
  primaryText: '#C8F25A',
  danger: '#FF8A7A',
  tones: {
    kteo: { bg: '#3A2A20', fg: '#FFB38A' },
    emissions: { bg: '#3A2A20', fg: '#FFB38A' },
    insurance: { bg: '#2A2540', fg: '#C9B6FF' },
    roadTax: { bg: '#3A4020', fg: '#C8F25A' },
    tires: { bg: '#1F3328', fg: '#8FE3B5' },
    service: { bg: '#1F3328', fg: '#8FE3B5' },
  } as Record<ReminderKind, Tone>,
};

const light: typeof dark = {
  bg: '#F7F7F2',
  surface: '#FFFFFF',
  surfaceHigh: '#ECEDE6',
  text: '#15171A',
  muted: '#5C6068',
  primary: '#C8F25A',
  onPrimary: '#151A05',
  primaryText: '#3B5A00',
  danger: '#B3261E',
  tones: {
    kteo: { bg: '#FFEDE3', fg: '#A8430F' },
    emissions: { bg: '#FFEDE3', fg: '#A8430F' },
    insurance: { bg: '#EEE9FF', fg: '#5B3FD6' },
    roadTax: { bg: '#E4F5B8', fg: '#3B5A00' },
    tires: { bg: '#E3F5EA', fg: '#1D7A45' },
    service: { bg: '#E3F5EA', fg: '#1D7A45' },
  },
};

export type Palette = typeof dark;

export function useTheme(): Palette {
  return useColorScheme() === 'light' ? light : dark;
}
