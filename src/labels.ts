import type { ISODate } from './domain/dates.ts';
import type { ReminderKind, VehicleKind } from './domain/types.ts';

export const REMINDER_LABEL: Record<ReminderKind, string> = {
  kteo: 'ΚΤΕΟ',
  emissions: 'Κάρτα καυσαερίων',
  insurance: 'Ασφάλεια',
  roadTax: 'Τέλη κυκλοφορίας',
  tires: 'Λάστιχα',
  service: 'Service',
};

export const VEHICLE_KIND_LABEL: Record<VehicleKind, string> = {
  car: 'Αυτοκίνητο',
  ev: 'Ηλεκτρικό',
  moto: 'Μηχανή',
  scooter: 'Πατίνι',
};

const MONTHS = ['Ιαν', 'Φεβ', 'Μαρ', 'Απρ', 'Μαΐ', 'Ιουν', 'Ιουλ', 'Αυγ', 'Σεπ', 'Οκτ', 'Νοε', 'Δεκ'];

// '2027-02-02' -> '2 Φεβ 2027'
export function formatDate(d: ISODate): string {
  const [y, m, day] = d.split('-').map(Number);
  return `${day} ${MONTHS[m - 1]} ${y}`;
}

// Today on the phone, as 'YYYY-MM-DD' (local time).
export function todayISO(): ISODate {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const dd = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${mm}-${dd}`;
}
