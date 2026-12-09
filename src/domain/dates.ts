// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
// Dates are plain 'YYYY-MM-DD' strings, calculated in UTC so time zones never shift a day.
export type ISODate = string;

export function parse(d: ISODate): Date {
  const [y, m, day] = d.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, day));
}

export function format(dt: Date): ISODate {
  return dt.toISOString().slice(0, 10);
}

// Adds months; clamps to the last day of the month (31 Jan + 1 month = 28/29 Feb).
export function addMonths(d: ISODate, months: number): ISODate {
  const [y, m, day] = d.split('-').map(Number);
  const total = m - 1 + months;
  const year = y + Math.floor(total / 12);
  const month = ((total % 12) + 12) % 12;
  const lastDay = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  return format(new Date(Date.UTC(year, month, Math.min(day, lastDay))));
}

export function addDays(d: ISODate, days: number): ISODate {
  const dt = parse(d);
  dt.setUTCDate(dt.getUTCDate() + days);
  return format(dt);
}

export function daysBetween(from: ISODate, to: ISODate): number {
  return Math.round((parse(to).getTime() - parse(from).getTime()) / 86_400_000);
}
