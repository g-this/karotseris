import { addDays, addMonths, daysBetween, type ISODate } from './dates.ts';
import {
  DEFAULT_INTERVAL_MONTHS,
  FIRST_KTEO_MONTHS,
  NOTIFY_DAYS_BEFORE,
  REMINDERS_BY_VEHICLE,
  SERVICE_INTERVAL_KM,
} from './rules.ts';
import type { Entry, Reminder, ReminderKind, Vehicle } from './types.ts';

function latest(entries: Entry[], vehicleId: string, kind: ReminderKind): Entry | undefined {
  return entries
    .filter((e) => e.vehicleId === vehicleId && e.kind === kind)
    .sort((a, b) => (a.date < b.date ? 1 : -1))[0];
}

function currentKm(entries: Entry[], vehicleId: string): number | undefined {
  const kms = entries.filter((e) => e.vehicleId === vehicleId && e.km != null).map((e) => e.km as number);
  return kms.length ? Math.max(...kms) : undefined;
}

// Τέλη: deadline 31 Dec, reminder on 1 Dec.
// A payment made in Nov/Dec covers the next year; earlier in the year (late payment) covers the same year.
function roadTaxReminder(v: Vehicle, last: Entry | undefined, today: ISODate): Reminder | null {
  if (!v.roadTaxAmount || v.roadTaxAmount <= 0) return null;
  let year = Number(today.slice(0, 4));
  if (last) {
    const paidYear = Number(last.date.slice(0, 4));
    const paidMonth = Number(last.date.slice(5, 7));
    year = paidMonth >= 11 ? paidYear + 1 : paidYear;
  }
  const dueDate = `${year}-12-31`;
  return {
    vehicleId: v.id,
    kind: 'roadTax',
    dueDate,
    notifyDate: `${year}-12-01`,
    daysLeft: daysBetween(today, dueDate),
    amount: v.roadTaxAmount,
  };
}

export function nextReminder(v: Vehicle, entries: Entry[], kind: ReminderKind, today: ISODate): Reminder | null {
  const last = latest(entries, v.id, kind);
  if (kind === 'roadTax') return roadTaxReminder(v, last, today);

  let dueDate: ISODate | undefined;
  if (last) {
    dueDate = last.nextDueDate ?? addMonths(last.date, last.intervalMonths ?? DEFAULT_INTERVAL_MONTHS[kind]);
  } else if (kind === 'kteo' && v.firstRegistration) {
    dueDate = addMonths(v.firstRegistration, FIRST_KTEO_MONTHS);
  }
  if (!dueDate) return null; // nothing known yet for this item

  const reminder: Reminder = {
    vehicleId: v.id,
    kind,
    dueDate,
    notifyDate: addDays(dueDate, -NOTIFY_DAYS_BEFORE),
    daysLeft: daysBetween(today, dueDate),
  };

  if (kind === 'service' && last?.km != null) {
    reminder.dueKm = last.km + SERVICE_INTERVAL_KM;
    const km = currentKm(entries, v.id);
    if (km != null) reminder.kmLeft = reminder.dueKm - km;
  }
  return reminder;
}

// All reminders for one vehicle, soonest first.
export function upcomingReminders(v: Vehicle, entries: Entry[], today: ISODate): Reminder[] {
  return REMINDERS_BY_VEHICLE[v.kind]
    .map((kind) => nextReminder(v, entries, kind, today))
    .filter((r): r is Reminder => r !== null)
    .sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1));
}
