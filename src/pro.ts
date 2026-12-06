// Pro features: extra vehicles and insurance scanning.
// While PAYWALL_ENABLED is false (beta, before the store products exist) everything stays unlocked.
// Turn it on once the Play/App Store products and RevenueCat are set up.
export const PAYWALL_ENABLED = false;
export const FREE_VEHICLES = 1;

export type ProFeature = 'vehicle' | 'scan';

export function needsPro(feature: ProFeature, vehicleCount: number, isPro: boolean, enabled = PAYWALL_ENABLED): boolean {
  if (!enabled || isPro) return false;
  return feature === 'scan' || vehicleCount >= FREE_VEHICLES;
}

// Until purchases are connected nobody is Pro; with the paywall off that unlocks nothing anyway.
export function useIsPro(): boolean {
  return false;
}
