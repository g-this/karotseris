import type { Entry, Vehicle } from '../domain/types.ts';

// Temporary sample data until local storage (next step) replaces it.
export const vehicles: Vehicle[] = [
  { id: 'yaris', kind: 'car', name: 'Yaris', firstRegistration: '2019-03-14', roadTaxAmount: 210 },
  { id: 'model3', kind: 'ev', name: 'Model 3', firstRegistration: '2023-05-20' },
  { id: 'mt07', kind: 'moto', name: 'MT-07', firstRegistration: '2021-04-02', roadTaxAmount: 66 },
  { id: 'scooter', kind: 'scooter', name: 'Πατίνι' },
];

export const entries: Entry[] = [
  { id: 'e1', vehicleId: 'yaris', kind: 'insurance', date: '2026-08-02', nextDueDate: '2027-02-02', cost: 186 },
  { id: 'e2', vehicleId: 'yaris', kind: 'kteo', date: '2025-03-14' },
  { id: 'e3', vehicleId: 'yaris', kind: 'emissions', date: '2025-03-14' },
  { id: 'e4', vehicleId: 'yaris', kind: 'service', date: '2026-06-01', km: 88_760 },
  { id: 'e5', vehicleId: 'yaris', kind: 'tires', date: '2025-11-20', km: 102_520 },
  { id: 'e6', vehicleId: 'model3', kind: 'insurance', date: '2026-05-20', nextDueDate: '2027-05-20' },
  { id: 'e9', vehicleId: 'mt07', kind: 'kteo', date: '2025-04-02' },
  { id: 'e7', vehicleId: 'mt07', kind: 'insurance', date: '2026-04-02', nextDueDate: '2027-04-02' },
  { id: 'e8', vehicleId: 'scooter', kind: 'insurance', date: '2026-07-10', nextDueDate: '2027-07-10' },
];
