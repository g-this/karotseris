// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import type { ReactNode } from 'react';
import Svg, { Circle, G, Path, Rect } from 'react-native-svg';

export type IconName =
  | 'car' | 'ev' | 'moto' | 'scooter'
  | 'kteo' | 'emissions' | 'insurance' | 'roadTax' | 'tires' | 'service' | 'other' | 'odometer'
  | 'home' | 'docs' | 'costs' | 'plus' | 'settings' | 'sun' | 'moon' | 'auto'
  | 'camera' | 'image' | 'bell' | 'pin' | 'back' | 'trash' | 'edit' | 'lock' | 'license' | 'external' | 'compare';

const ICONS: Record<IconName, ReactNode> = {
  car: (
    <>
      <Path d="M4.8 16H3v-2.6c0-.7.4-1.2 1.1-1.4L7 11.2l2.4-3c.4-.5 1-.8 1.6-.8h4.3c.6 0 1.2.3 1.6.8l2.3 3 1.8.5c.6.2 1 .7 1 1.4V16h-1.8M9.2 16h5.6M7 11.2h12" />
      <Circle cx="7" cy="16" r="2.2" />
      <Circle cx="17" cy="16" r="2.2" />
    </>
  ),
  ev: <Path d="M13 3 5 14h6l-1 7 8-11h-6z" />,
  moto: (
    <>
      <Circle cx="5" cy="16" r="3" />
      <Circle cx="19" cy="16" r="3" />
      <Path d="M5 16l4-6h5l3 6M14 10l1-3h3" />
    </>
  ),
  scooter: (
    <>
      <Circle cx="5" cy="18" r="2.5" />
      <Circle cx="19" cy="18" r="2.5" />
      <Path d="M7.5 18h9M15 18 12 4h3" />
    </>
  ),
  kteo: (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Path d="M8 12l3 3 5-6" />
    </>
  ),
  emissions: <Path d="M7 18h10a4 4 0 0 0 0-8 6 6 0 0 0-11.5 1.5A3.3 3.3 0 0 0 7 18z" />,
  insurance: <Path d="M12 3l8 3v6c0 4.5-3.5 8-8 9-4.5-1-8-4.5-8-9V6z" />,
  roadTax: <Path d="M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6" />,
  tires: (
    <>
      <Circle cx="12" cy="12" r="9" />
      <Circle cx="12" cy="12" r="3.5" />
      <Path d="M12 3v5.5M12 15.5V21M3 12h5.5M15.5 12H21" />
    </>
  ),
  service: <Path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L3 18l3 3 6.3-6.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z" />,
  other: (
    <>
      <Path d="M3 12V4h8l10 10-8 8z" />
      <Circle cx="7.5" cy="7.5" r="1.5" />
    </>
  ),
  odometer: <Path d="M4 17a8 8 0 1 1 16 0M12 17l4-5" />,
  home: <Path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z" />,
  docs: <Path d="M6 3h8l4 4v14H6zM14 3v4h4M9 12h6M9 16h6" />,
  costs: <Path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />,
  plus: <Path d="M12 5v14M5 12h14" />,
  settings: (
    <>
      <Path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
      <Circle cx="15" cy="6" r="2" />
      <Circle cx="9" cy="12" r="2" />
      <Circle cx="17" cy="18" r="2" />
    </>
  ),
  sun: (
    <>
      <Circle cx="12" cy="12" r="4" />
      <Path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </>
  ),
  moon: <Path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z" />,
  auto: (
    <>
      <Circle cx="12" cy="12" r="8" />
      <Path d="M12 4v16" />
    </>
  ),
  camera: (
    <>
      <Path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <Circle cx="12" cy="13" r="3.5" />
    </>
  ),
  image: (
    <>
      <Rect x="3" y="5" width="18" height="14" rx="2" />
      <Circle cx="9" cy="10" r="1.5" />
      <Path d="M21 16l-5-5-8 8" />
    </>
  ),
  bell: <Path d="M6 16V11a6 6 0 1 1 12 0v5l1.5 2h-15zM10 20.5a2 2 0 0 0 4 0" />,
  pin: (
    <>
      <Path d="M12 21s-6-5.6-6-11a6 6 0 1 1 12 0c0 5.4-6 11-6 11z" />
      <Circle cx="12" cy="10" r="2.2" />
    </>
  ),
  back: <Path d="M15 5l-7 7 7 7" />,
  trash: <Path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3" />,
  edit: <Path d="M4 20h4L19 9l-4-4L4 16z" />,
  lock: (
    <>
      <Rect x="5" y="11" width="14" height="9" rx="2" />
      <Path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </>
  ),
  license: (
    <>
      <Rect x="3" y="5" width="18" height="14" rx="2" />
      <Circle cx="9" cy="12" r="2.5" />
      <Path d="M14 10h4M14 14h4" />
    </>
  ),
  external: <Path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5" />,
  compare: <Path d="M5 8h14l-3-3M19 16H5l3 3" />,
};

export function Icon({ name, size = 22, color, strokeWidth = 2 }: { name: IconName; size?: number; color: string; strokeWidth?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <G fill="none" stroke={color} strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round">
        {ICONS[name]}
      </G>
    </Svg>
  );
}

// The Karotseris cart logo.
export function Logo({ size = 40, stroke, bg, hand }: { size?: number; stroke: string; bg: string; hand: string }) {
  return (
    <Svg width={size} height={size * 0.78} viewBox="4 23 128 100">
      <G fill="none" stroke={stroke} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round">
        <G opacity={0.4}>
          <Circle cx="40" cy="79" r="14" />
          <Circle cx="94" cy="79" r="14" />
        </G>
        <Path d="M12 46H112C110 58 104 66 94 67H30C20 66 14 58 12 46Z" fill={bg} />
        <Path d="M108 60C116 59 121 55 125 47" />
        <Circle cx="32" cy="84" r="14" fill={bg} />
        <Circle cx="86" cy="84" r="14" fill={bg} />
        <Path d="M86 84L94 77" stroke={hand} />
      </G>
    </Svg>
  );
}
