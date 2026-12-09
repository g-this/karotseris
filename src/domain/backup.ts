// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import type { AppData } from './types.ts';

const VEHICLE_KINDS = ['car', 'ev', 'moto', 'scooter'];
const ENTRY_KINDS = ['kteo', 'emissions', 'insurance', 'roadTax', 'tires', 'service', 'other', 'odometer'];
const DOC_TYPES = ['insurance', 'registration', 'license', 'greenCard', 'other'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

// Note: document photos are files on the phone; the text backup keeps their list, not the images.
export function serializeBackup(data: AppData): string {
  return JSON.stringify({
    app: 'karotseris',
    version: 2,
    vehicles: data.vehicles,
    entries: data.entries,
    documents: data.documents ?? [],
    licenseExpiry: data.licenseExpiry,
  });
}

// Returns the data if the text is a valid Karotseris backup, otherwise null.
export function parseBackup(text: string): AppData | null {
  let j: any;
  try {
    j = JSON.parse(text);
  } catch {
    return null;
  }
  if (!j || !Array.isArray(j.vehicles) || !Array.isArray(j.entries)) return null;
  const vehiclesOk = j.vehicles.every(
    (v: any) => typeof v?.id === 'string' && typeof v?.name === 'string' && VEHICLE_KINDS.includes(v?.kind),
  );
  const entriesOk = j.entries.every(
    (e: any) =>
      typeof e?.id === 'string' &&
      typeof e?.vehicleId === 'string' &&
      ENTRY_KINDS.includes(e?.kind) &&
      typeof e?.date === 'string' &&
      DATE.test(e.date),
  );
  const docs = j.documents ?? [];
  const docsOk =
    Array.isArray(docs) &&
    docs.every((d: any) => typeof d?.id === 'string' && typeof d?.uri === 'string' && DOC_TYPES.includes(d?.type));
  const licenseOk = j.licenseExpiry == null || (typeof j.licenseExpiry === 'string' && DATE.test(j.licenseExpiry));
  if (!vehiclesOk || !entriesOk || !docsOk || !licenseOk) return null;
  const out: AppData = { vehicles: j.vehicles, entries: j.entries, documents: docs };
  if (j.licenseExpiry) out.licenseExpiry = j.licenseExpiry;
  return out;
}
