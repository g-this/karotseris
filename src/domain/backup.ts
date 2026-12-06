import type { AppData } from './types.ts';

const VEHICLE_KINDS = ['car', 'ev', 'moto', 'scooter'];
const REMINDER_KINDS = ['kteo', 'emissions', 'insurance', 'roadTax', 'tires', 'service'];
const DATE = /^\d{4}-\d{2}-\d{2}$/;

export function serializeBackup(data: AppData): string {
  return JSON.stringify({ app: 'karotseris', version: 1, vehicles: data.vehicles, entries: data.entries });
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
      REMINDER_KINDS.includes(e?.kind) &&
      typeof e?.date === 'string' &&
      DATE.test(e.date),
  );
  if (!vehiclesOk || !entriesOk) return null;
  return { vehicles: j.vehicles, entries: j.entries };
}
