// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { daysBetween, type ISODate } from './dates.ts';

export interface InsuranceFields {
  company?: string;
  policyNumber?: string;
  plate?: string;
  startDate?: ISODate;
  endDate?: ISODate;
  premium?: number;
}

const pad = (n: number) => String(n).padStart(2, '0');

// Greek capitals that look like Latin ones; OCR often returns the Latin letter.
const LATIN_TO_GREEK: Record<string, string> = {
  A: 'Α', B: 'Β', E: 'Ε', Z: 'Ζ', H: 'Η', I: 'Ι', K: 'Κ', M: 'Μ', N: 'Ν', O: 'Ο', P: 'Ρ', T: 'Τ', Y: 'Υ', X: 'Χ',
};

// [canonical name, ...patterns]. Patterns are matched on upper-case text without accents.
const COMPANIES: string[][] = [
  ['Interamerican', 'INTERAMERICAN', 'ΙΝΤΕΡΑΜΕΡΙΚΑΝ'],
  ['ERGO', 'ERGO'],
  ['Allianz', 'ALLIANZ'],
  ['Generali', 'GENERALI'],
  ['Eurolife', 'EUROLIFE'],
  ['Εθνική Ασφαλιστική', 'ETHNIKI', 'ΕΘΝΙΚΗ ΑΣΦΑΛΙΣΤΙΚΗ'],
  ['Anytime', 'ANYTIME'],
  ['Hellas Direct', 'HELLAS DIRECT'],
  ['Μινέττα', 'MINETTA', 'ΜΙΝΕΤΤΑ'],
  ['Ευρώπη Ασφαλιστική', 'EUROPI', 'ΕΥΡΩΠΗ ΑΣΦΑΛΙΣΤΙΚΗ'],
  ['Υδρόγειος', 'HYDROGIOS', 'ΥΔΡΟΓΕΙΟΣ'],
  ['Interlife', 'INTERLIFE'],
  ['NN Hellas', 'NN HELLAS'],
  ['Groupama', 'GROUPAMA'],
  ['Atlantic Union', 'ATLANTIC UNION', 'ΑΤΛΑΝΤΙΚΗ ΕΝΩΣΗ'],
  ['Prime Insurance', 'PRIME INSURANCE'],
  ['Grawe', 'GRAWE'],
];

const GREEK_ACCENTS: Record<string, string> = { ά: 'α', έ: 'ε', ή: 'η', ί: 'ι', ϊ: 'ι', ΐ: 'ι', ό: 'ο', ύ: 'υ', ϋ: 'υ', ΰ: 'υ', ώ: 'ω' };

function normalize(s: string): string {
  let out: string;
  try {
    out = s.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  } catch {
    // Some JS engines lack normalize(); strip Greek accents by hand.
    out = s.toLowerCase().replace(/[άέήίϊΐόύϋΰώ]/g, (c) => GREEK_ACCENTS[c] ?? c);
  }
  return out.toUpperCase();
}

function findDates(text: string): ISODate[] {
  const out = new Set<ISODate>();
  for (const m of text.matchAll(/\b(\d{1,2})[/.-](\d{1,2})[/.-](\d{4}|\d{2})\b/g)) {
    const d = Number(m[1]);
    const mo = Number(m[2]);
    const y = m[3].length === 2 ? 2000 + Number(m[3]) : Number(m[3]);
    if (mo < 1 || mo > 12 || d < 1 || d > new Date(Date.UTC(y, mo, 0)).getUTCDate()) continue;
    out.add(`${y}-${pad(mo)}-${pad(d)}`);
  }
  return [...out].sort();
}

// Picks the start/end pair that is about 6 or 12 months apart, preferring the latest end.
function findPeriod(dates: ISODate[]): { startDate?: ISODate; endDate?: ISODate } {
  let best: { startDate: ISODate; endDate: ISODate } | undefined;
  for (let i = 0; i < dates.length; i++) {
    for (let j = i + 1; j < dates.length; j++) {
      const days = daysBetween(dates[i], dates[j]);
      const isPeriod = (days >= 179 && days <= 186) || (days >= 360 && days <= 367);
      if (isPeriod && (!best || dates[j] > best.endDate)) best = { startDate: dates[i], endDate: dates[j] };
    }
  }
  return best ?? {};
}

function findPremium(text: string): number | undefined {
  const amounts: number[] = [];
  const re = /(?:€\s*)?(\d{1,3}(?:\.\d{3})*,\d{2}|\d+\.\d{2})(?:\s*€|\s*EUR)?/g;
  for (const m of text.matchAll(re)) {
    const hasCurrency = m[0].includes('€') || m[0].includes('EUR');
    if (!hasCurrency) continue;
    const raw = m[1].includes(',') ? m[1].replace(/\./g, '').replace(',', '.') : m[1];
    const n = Number(raw);
    if (n > 0 && n < 5000) amounts.push(n);
  }
  return amounts.length ? Math.max(...amounts) : undefined;
}

function findPlate(text: string): string | undefined {
  const m = normalize(text).match(/\b([ABEZHIKMNOPTYXΑΒΕΖΗΙΚΜΝΟΡΤΥΧ]{3})\s?-?\s?(\d{3,4})\b/);
  if (!m) return undefined;
  const letters = [...m[1]].map((c) => LATIN_TO_GREEK[c] ?? c).join('');
  return `${letters}-${m[2]}`;
}

function findCompany(text: string): string | undefined {
  const t = normalize(text);
  return COMPANIES.find(([, ...patterns]) => patterns.some((p) => t.includes(p)))?.[0];
}

function findPolicyNumber(text: string): string | undefined {
  const m = normalize(text).match(/(?:ΣΥΜΒΟΛΑΙΟΥ|ΣΥΜΒΟΛΑΙΟ|POLICY)(?:\s*(?:NO|ΑΡ|ΑΡΙΘΜΟΣ|NUMBER))?[\s.:#]*([A-Z0-9][A-Z0-9/-]{5,})/);
  return m?.[1];
}

// Reads the fields from the OCR lines of an insurance document. Every field is optional:
// the user always checks and edits them before saving.
export function parseInsurance(lines: string[]): InsuranceFields {
  const text = lines.join('\n');
  return {
    company: findCompany(text),
    policyNumber: findPolicyNumber(text),
    plate: findPlate(text),
    ...findPeriod(findDates(text)),
    premium: findPremium(text),
  };
}
