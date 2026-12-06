import { useColorScheme } from 'react-native';

// Colours from the design canvas (Android dark / light).
export const palettes = {
  dark: {
    bg: '#0F1013',
    surface: '#17191D',
    surfaceHigh: '#1D2025',
    text: '#ECEDEF',
    muted: '#A3A7AF',
    primary: '#C8F25A',
    onPrimary: '#151A05',
    primaryText: '#C8F25A',
  },
  light: {
    bg: '#F7F7F2',
    surface: '#FFFFFF',
    surfaceHigh: '#ECEDE6',
    text: '#15171A',
    muted: '#5C6068',
    primary: '#C8F25A',
    onPrimary: '#151A05',
    primaryText: '#3B5A00',
  },
};

export type Palette = typeof palettes.dark;

export function useTheme(): Palette {
  return useColorScheme() === 'light' ? palettes.light : palettes.dark;
}
