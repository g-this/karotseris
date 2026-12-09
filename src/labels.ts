// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import type { ISODate } from './domain/dates.ts';
import type { DocType, EntryKind, Reminder, VehicleKind } from './domain/types.ts';

export const ENTRY_LABEL: Record<EntryKind, string> = {
  kteo: 'ΚΤΕΟ',
  emissions: 'Κάρτα καυσαερίων',
  insurance: 'Ασφάλεια',
  roadTax: 'Τέλη κυκλοφορίας',
  tires: 'Λάστιχα',
  service: 'Service',
  other: 'Άλλο',
  odometer: 'Χιλιόμετρα',
};

// Kept for existing imports.
export const REMINDER_LABEL = ENTRY_LABEL;

export const VEHICLE_KIND_LABEL: Record<VehicleKind, string> = {
  car: 'Αυτοκίνητο',
  ev: 'Ηλεκτρικό',
  moto: 'Μηχανή',
  scooter: 'Πατίνι',
};

export const DOC_TYPE_LABEL: Record<DocType, string> = {
  insurance: 'Ασφαλιστήριο',
  registration: 'Άδεια κυκλοφορίας',
  license: 'Δίπλωμα',
  greenCard: 'Πράσινη κάρτα',
  other: 'Άλλο',
};

export function reminderTitle(r: Pick<Reminder, 'kind' | 'title'>): string {
  return r.kind === 'other' && r.title ? r.title : ENTRY_LABEL[r.kind];
}

const MONTHS = ['Ιαν', 'Φεβ', 'Μαρ', 'Απρ', 'Μαΐ', 'Ιουν', 'Ιουλ', 'Αυγ', 'Σεπ', 'Οκτ', 'Νοε', 'Δεκ'];

// '2027-02-02' -> '2 Φεβ 2027'
export function formatDate(d: ISODate): string {
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
}

// Local date of a JS Date as 'YYYY-MM-DD'.
export function isoFromDate(dt: Date): ISODate {
  const mm = String(dt.getMonth() + 1).padStart(2, '0');
  const dd = String(dt.getDate()).padStart(2, '0');
  return `${dt.getFullYear()}-${mm}-${dd}`;
}

// Today on the phone, as 'YYYY-MM-DD' (local time).
export function todayISO(): ISODate {
  return isoFromDate(new Date());
}
