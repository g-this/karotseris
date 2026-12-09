// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
// Pro features. Free: 1 vehicle, all standard reminders + notifications, licence reminder,
// nearby/myCAR buttons, editing, km updates, this year's costs, backup, theme.
// While PAYWALL_ENABLED is false (beta, before the store products exist) everything stays unlocked.
// Turn it on once the Play/App Store products and RevenueCat are set up.
export const PAYWALL_ENABLED = false;
export const FREE_VEHICLES = 1;

export type ProFeature = 'vehicle' | 'scan' | 'documents' | 'custom' | 'costsHistory';

export function needsPro(feature: ProFeature, vehicleCount: number, isPro: boolean, enabled = PAYWALL_ENABLED): boolean {
  if (!enabled || isPro) return false;
  return feature === 'vehicle' ? vehicleCount >= FREE_VEHICLES : true;
}

// Until purchases are connected nobody is Pro; with the paywall off that unlocks nothing anyway.
export function useIsPro(): boolean {
  return false;
}
