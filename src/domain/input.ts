// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import type { ISODate } from './dates.ts';

const pad = (n: number) => String(n).padStart(2, '0');

// '5/12/2026', '05.12.2026', '05-12-2026' -> '2026-12-05'; invalid -> null
export function parseDMY(s: string): ISODate | null {
  const m = s.trim().match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (!m) return null;
  const d = Number(m[1]);
  const mo = Number(m[2]);
  const y = Number(m[3]);
  if (mo < 1 || mo > 12 || d < 1) return null;
  const lastDay = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  if (d > lastDay) return null;
  return `${y}-${pad(mo)}-${pad(d)}`;
}

// '2026-12-05' -> '05/12/2026'
export function toDMY(iso: ISODate): string {
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

// Greek number input: '88.760' -> 88760, '186,40' -> 186.4, '186.40' -> 186.4.
// Empty -> undefined, invalid -> null.
export function parseNumber(s: string): number | undefined | null {
  let t = s.trim().replace(/\s/g, '').replace('€', '');
  if (!t) return undefined;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

export function newId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}
