// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import type { ISODate } from './dates.ts';

export type VehicleKind = 'car' | 'ev' | 'moto' | 'scooter';

// emissions = κάρτα καυσαερίων, roadTax = τέλη κυκλοφορίας, other = user-defined ("Άλλο")
export type ReminderKind = 'kteo' | 'emissions' | 'insurance' | 'roadTax' | 'tires' | 'service' | 'other';

// odometer = a km reading only (no reminder of its own)
export type EntryKind = ReminderKind | 'odometer';

export type DocType = 'insurance' | 'registration' | 'license' | 'greenCard' | 'other';

export interface Vehicle {
  id: string;
  kind: VehicleKind;
  name: string;
  plate?: string;
  year?: number;
  cc?: number;
  hp?: number;
  firstRegistration?: ISODate; // used for the first KTEO (4 years)
  roadTaxAmount?: number; // user-set yearly τέλη; 0 or empty = no reminder
}

// One thing that happened: tyres changed, KTEO passed, insurance renewed, service done, τέλη paid, km read.
export interface Entry {
  id: string;
  vehicleId: string;
  kind: EntryKind;
  date: ISODate;
  title?: string; // name of an "other" reminder, e.g. "Μπαταρία"
  cost?: number;
  km?: number;
  note?: string;
  nextDueDate?: ISODate; // explicit end date, e.g. insurance expiry read from the document
  intervalMonths?: number; // user choice on the form (1 year, 2 years, other)
}

export interface DocumentItem {
  id: string;
  vehicleId?: string; // empty = personal (e.g. driving licence)
  type: DocType;
  uri: string; // local file inside the app's storage
  date: ISODate;
  title?: string;
}

export interface AppData {
  vehicles: Vehicle[];
  entries: Entry[];
  documents?: DocumentItem[];
  licenseExpiry?: ISODate; // driving licence (person, not vehicle)
}

export interface Reminder {
  vehicleId: string;
  kind: ReminderKind;
  title?: string; // only for "other"
  startDate?: ISODate; // start of the current period (for the progress ring)
  dueDate: ISODate;
  notifyDate: ISODate;
  daysLeft: number;
  amount?: number; // τέλη amount
  dueKm?: number; // service only
  kmLeft?: number; // service only
}
