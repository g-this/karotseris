// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { addDays, addMonths, daysBetween, type ISODate } from './dates.ts';
import {
  DEFAULT_INTERVAL_MONTHS,
  FIRST_KTEO_MONTHS,
  NOTIFY_DAYS_BEFORE,
  REMINDERS_BY_VEHICLE,
  SERVICE_INTERVAL_KM,
} from './rules.ts';
import type { Entry, EntryKind, Reminder, ReminderKind, Vehicle } from './types.ts';

const byDateDesc = (a: Entry, b: Entry) => (a.date < b.date ? 1 : -1);

function latest(entries: Entry[], vehicleId: string, kind: EntryKind): Entry | undefined {
  return entries.filter((e) => e.vehicleId === vehicleId && e.kind === kind).sort(byDateDesc)[0];
}

export function currentKm(entries: Entry[], vehicleId: string): number | undefined {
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
    startDate: `${year - 1}-12-31`,
    dueDate,
    notifyDate: `${year}-12-01`,
    daysLeft: daysBetween(today, dueDate),
    amount: v.roadTaxAmount,
  };
}

function fromEntry(v: Vehicle, last: Entry, kind: ReminderKind, today: ISODate, leadDays: number): Reminder {
  const dueDate =
    last.nextDueDate ??
    addMonths(last.date, last.intervalMonths ?? DEFAULT_INTERVAL_MONTHS[kind as Exclude<ReminderKind, 'roadTax'>]);
  return {
    vehicleId: v.id,
    kind,
    title: kind === 'other' ? last.title : undefined,
    startDate: last.date,
    dueDate,
    notifyDate: addDays(dueDate, -leadDays),
    daysLeft: daysBetween(today, dueDate),
  };
}

export function nextReminder(
  v: Vehicle,
  entries: Entry[],
  kind: Exclude<ReminderKind, 'other'>,
  today: ISODate,
  leadDays: number = NOTIFY_DAYS_BEFORE,
): Reminder | null {
  const last = latest(entries, v.id, kind);
  if (kind === 'roadTax') return roadTaxReminder(v, last, today);

  let reminder: Reminder | null = null;
  if (last) {
    reminder = fromEntry(v, last, kind, today, leadDays);
  } else if (kind === 'kteo' && v.firstRegistration) {
    const dueDate = addMonths(v.firstRegistration, FIRST_KTEO_MONTHS);
    reminder = {
      vehicleId: v.id,
      kind,
      startDate: v.firstRegistration,
      dueDate,
      notifyDate: addDays(dueDate, -leadDays),
      daysLeft: daysBetween(today, dueDate),
    };
  }
  if (!reminder) return null; // nothing known yet for this item

  if (kind === 'service' && last?.km != null) {
    reminder.dueKm = last.km + SERVICE_INTERVAL_KM;
    const km = currentKm(entries, v.id);
    if (km != null) reminder.kmLeft = reminder.dueKm - km;
  }
  return reminder;
}

// "Άλλο" reminders: one per title (case-insensitive), from its latest entry.
export function otherReminders(v: Vehicle, entries: Entry[], today: ISODate, leadDays: number = NOTIFY_DAYS_BEFORE): Reminder[] {
  const latestByTitle = new Map<string, Entry>();
  for (const e of entries.filter((x) => x.vehicleId === v.id && x.kind === 'other').sort(byDateDesc)) {
    const key = (e.title ?? '').trim().toLowerCase();
    if (!latestByTitle.has(key)) latestByTitle.set(key, e);
  }
  return [...latestByTitle.values()].map((e) => fromEntry(v, e, 'other', today, leadDays));
}

// All reminders for one vehicle, soonest first.
export function upcomingReminders(v: Vehicle, entries: Entry[], today: ISODate, leadDays: number = NOTIFY_DAYS_BEFORE): Reminder[] {
  const standard = REMINDERS_BY_VEHICLE[v.kind]
    .filter((k): k is Exclude<ReminderKind, 'other'> => k !== 'other')
    .map((kind) => nextReminder(v, entries, kind, today, leadDays))
    .filter((r): r is Reminder => r !== null);
  return [...standard, ...otherReminders(v, entries, today, leadDays)].sort((a, b) => (a.dueDate < b.dueDate ? -1 : 1));
}

// 0..1: how much of the current period has passed (for the progress ring).
export function periodProgress(r: Reminder): number {
  if (!r.startDate) return r.daysLeft <= 0 ? 1 : 0;
  const total = daysBetween(r.startDate, r.dueDate);
  if (total <= 0) return 1;
  return Math.min(1, Math.max(0, 1 - r.daysLeft / total));
}
