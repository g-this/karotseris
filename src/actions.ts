// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { Linking, Platform } from 'react-native';
import type { ReminderKind, VehicleKind } from './domain/types.ts';

// Affiliate placeholders: replace with your referral links once you join the programs.
export const INSURANCEMARKET_URL = 'https://www.insurancemarket.gr/';
export const ELASTIKO_URL = 'https://www.elastiko.com/';
export const MYCAR_URL = 'https://mycar.aade.gov.gr';

export interface Action {
  label: string;
  mapsQuery?: string; // opens the phone's maps app with this search
  url?: string;
  affiliate?: boolean;
}

export function actionsFor(kind: ReminderKind, vehicle: VehicleKind): Action[] {
  const workshop = vehicle === 'moto' ? 'συνεργείο μοτοσυκλετών' : 'συνεργείο αυτοκινήτων';
  switch (kind) {
    case 'kteo':
      return [{ label: 'ΚΤΕΟ κοντά', mapsQuery: 'ΚΤΕΟ' }];
    case 'emissions':
      return [{ label: 'Συνεργείο κοντά', mapsQuery: workshop }];
    case 'insurance':
      return [
        { label: 'Σύγκρινε τιμές', url: INSURANCEMARKET_URL, affiliate: true },
        { label: 'Ασφαλιστές κοντά', mapsQuery: 'ασφαλιστικό γραφείο' },
      ];
    case 'roadTax':
      return [
        { label: 'myCAR', url: MYCAR_URL },
        { label: 'ΕΛΤΑ / τράπεζα', mapsQuery: 'ΕΛΤΑ' },
      ];
    case 'tires':
      return [
        { label: 'Βουλκανιζατέρ κοντά', mapsQuery: 'βουλκανιζατέρ' },
        { label: 'Τιμές λάστιχα', url: ELASTIKO_URL, affiliate: true },
      ];
    case 'service':
      return [{ label: 'Συνεργείο κοντά', mapsQuery: workshop }];
    case 'other':
      return [];
  }
}

export async function runAction(a: Action): Promise<void> {
  if (a.url) {
    await Linking.openURL(a.url).catch(() => {});
    return;
  }
  const q = encodeURIComponent(a.mapsQuery ?? '');
  const native = Platform.OS === 'ios' ? `maps://?q=${q}` : `geo:0,0?q=${q}`;
  // Fall back to Google Maps in the browser if no maps app handles the link.
  await Linking.openURL(native).catch(() => Linking.openURL(`https://www.google.com/maps/search/${q}`).catch(() => {}));
}
