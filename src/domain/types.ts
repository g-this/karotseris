import type { ISODate } from './dates.ts';

export type VehicleKind = 'car' | 'ev' | 'moto' | 'scooter';

// emissions = κάρτα καυσαερίων, roadTax = τέλη κυκλοφορίας
export type ReminderKind = 'kteo' | 'emissions' | 'insurance' | 'roadTax' | 'tires' | 'service';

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

// One thing that happened: tyres changed, KTEO passed, insurance renewed, service done, τέλη paid.
export interface Entry {
  id: string;
  vehicleId: string;
  kind: ReminderKind;
  date: ISODate;
  cost?: number;
  km?: number;
  note?: string;
  nextDueDate?: ISODate; // explicit end date, e.g. insurance expiry read from the document
  intervalMonths?: number; // user choice on the form (1 year, 2 years, other)
}

export interface AppData {
  vehicles: Vehicle[];
  entries: Entry[];
}

export interface Reminder {
  vehicleId: string;
  kind: ReminderKind;
  dueDate: ISODate;
  notifyDate: ISODate;
  daysLeft: number;
  amount?: number; // τέλη amount
  dueKm?: number; // service only
  kmLeft?: number; // service only
}
