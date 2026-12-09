// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import type { ReminderKind, VehicleKind } from './types.ts';

// Which standard reminders each vehicle type gets ("other" is added by the user per vehicle).
export const REMINDERS_BY_VEHICLE: Record<VehicleKind, ReminderKind[]> = {
  car: ['kteo', 'emissions', 'insurance', 'roadTax', 'tires', 'service'],
  ev: ['kteo', 'insurance', 'roadTax', 'tires', 'service'], // no κάρτα καυσαερίων
  moto: ['kteo', 'emissions', 'insurance', 'roadTax', 'tires', 'service'],
  scooter: ['insurance', 'service'], // πατίνι: third-party insurance only
};

// Defaults; each entry can override with intervalMonths or nextDueDate.
export const DEFAULT_INTERVAL_MONTHS: Record<Exclude<ReminderKind, 'roadTax'>, number> = {
  kteo: 24,
  emissions: 24,
  insurance: 12,
  tires: 24,
  service: 12,
  other: 12,
};

export const FIRST_KTEO_MONTHS = 48; // first KTEO 4 years after first registration
export const NOTIFY_DAYS_BEFORE = 14; // default; user can change in settings
export const LICENSE_NOTIFY_DAYS = 60; // licence renewal needs more time
export const SERVICE_INTERVAL_KM = 15_000;
