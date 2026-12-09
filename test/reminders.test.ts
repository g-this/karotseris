// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMonths } from '../src/domain/dates.ts';
import { nextReminder, upcomingReminders } from '../src/domain/reminders.ts';
import type { Entry, Vehicle } from '../src/domain/types.ts';

const TODAY = '2026-12-05';
const car: Vehicle = { id: 'yaris', kind: 'car', name: 'Toyota Yaris Hybrid', firstRegistration: '2023-03-14', roadTaxAmount: 210 };

test('addMonths clamps to month end', () => {
  assert.equal(addMonths('2024-01-31', 1), '2024-02-29');
  assert.equal(addMonths('2026-12-05', 24), '2028-12-05');
});

test('tyres changed today: due in 2 years, notified 2 weeks before', () => {
  const entries: Entry[] = [{ id: '1', vehicleId: 'yaris', kind: 'tires', date: TODAY, cost: 340 }];
  const r = nextReminder(car, entries, 'tires', TODAY)!;
  assert.equal(r.dueDate, '2028-12-05');
  assert.equal(r.notifyDate, '2028-11-21');
});

test('user can pick a different interval (1 year)', () => {
  const entries: Entry[] = [{ id: '1', vehicleId: 'yaris', kind: 'tires', date: TODAY, intervalMonths: 12 }];
  assert.equal(nextReminder(car, entries, 'tires', TODAY)!.dueDate, '2027-12-05');
});

test('first KTEO is 4 years after first registration', () => {
  assert.equal(nextReminder(car, [], 'kteo', TODAY)!.dueDate, '2027-03-14');
});

test('KTEO after a passed check is every 2 years', () => {
  const entries: Entry[] = [{ id: '1', vehicleId: 'yaris', kind: 'kteo', date: '2027-03-10' }];
  assert.equal(nextReminder(car, entries, 'kteo', TODAY)!.dueDate, '2029-03-10');
});

test('insurance uses the end date from the document', () => {
  const entries: Entry[] = [{ id: '1', vehicleId: 'yaris', kind: 'insurance', date: '2026-08-02', nextDueDate: '2027-02-02', cost: 186.4 }];
  const r = nextReminder(car, entries, 'insurance', TODAY)!;
  assert.equal(r.dueDate, '2027-02-02');
  assert.equal(r.notifyDate, '2027-01-19');
});

test('τέλη not paid yet: deadline 31 Dec, reminder 1 Dec, with amount', () => {
  const r = nextReminder(car, [], 'roadTax', TODAY)!;
  assert.deepEqual([r.dueDate, r.notifyDate, r.daysLeft, r.amount], ['2026-12-31', '2026-12-01', 26, 210]);
});

test('τέλη paid in December: next deadline is next year', () => {
  const entries: Entry[] = [{ id: '1', vehicleId: 'yaris', kind: 'roadTax', date: '2026-12-10', cost: 210 }];
  assert.equal(nextReminder(car, entries, 'roadTax', TODAY)!.dueDate, '2027-12-31');
});

test('τέλη with no amount set: no reminder', () => {
  assert.equal(nextReminder({ ...car, roadTaxAmount: 0 }, [], 'roadTax', TODAY), null);
});

test('service shows km left using the latest km from any entry', () => {
  const entries: Entry[] = [
    { id: '1', vehicleId: 'yaris', kind: 'service', date: '2026-06-01', km: 88_760 },
    { id: '2', vehicleId: 'yaris', kind: 'tires', date: TODAY, km: 102_520 },
  ];
  const r = nextReminder(car, entries, 'service', TODAY)!;
  assert.equal(r.dueKm, 103_760);
  assert.equal(r.kmLeft, 1_240);
});

test('EV has no κάρτα καυσαερίων; scooter only insurance and service', () => {
  const ev: Vehicle = { id: 'ev', kind: 'ev', name: 'Model 3' };
  const scooter: Vehicle = { id: 's', kind: 'scooter', name: 'Xiaomi' };
  const entries: Entry[] = (['emissions', 'insurance', 'service', 'kteo'] as const).flatMap((kind, i) => [
    { id: `e${i}`, vehicleId: 'ev', kind, date: TODAY },
    { id: `s${i}`, vehicleId: 's', kind, date: TODAY },
  ]);
  assert.deepEqual(upcomingReminders(ev, entries, TODAY).map((r) => r.kind).sort(), ['insurance', 'kteo', 'service']);
  assert.deepEqual(upcomingReminders(scooter, entries, TODAY).map((r) => r.kind).sort(), ['insurance', 'service']);
});

test('upcoming reminders are sorted soonest first', () => {
  const entries: Entry[] = [
    { id: '1', vehicleId: 'yaris', kind: 'insurance', date: '2026-08-02', nextDueDate: '2027-02-02' },
    { id: '2', vehicleId: 'yaris', kind: 'tires', date: TODAY },
  ];
  assert.deepEqual(upcomingReminders(car, entries, TODAY).map((r) => r.kind), ['roadTax', 'insurance', 'kteo', 'tires']);
});
