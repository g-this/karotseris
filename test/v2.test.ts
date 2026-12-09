// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBackup, serializeBackup } from '../src/domain/backup.ts';
import { periodProgress, upcomingReminders } from '../src/domain/reminders.ts';
import { plannedNotifications } from '../src/domain/schedule.ts';
import type { AppData, Entry, Vehicle } from '../src/domain/types.ts';
import { needsPro } from '../src/pro.ts';

const TODAY = '2026-12-06';
const car: Vehicle = { id: 'c', kind: 'car', name: 'Yaris' };

test('"Άλλο" reminders: one per title, latest entry wins', () => {
  const entries: Entry[] = [
    { id: '1', vehicleId: 'c', kind: 'other', title: 'Μπαταρία', date: '2024-01-10', intervalMonths: 36 },
    { id: '2', vehicleId: 'c', kind: 'other', title: 'μπαταρία', date: '2026-01-10', intervalMonths: 36 },
    { id: '3', vehicleId: 'c', kind: 'other', title: 'Κάρτα στάθμευσης', date: '2026-03-01', intervalMonths: 12 },
  ];
  const rs = upcomingReminders(car, entries, TODAY);
  assert.deepEqual(rs.map((r) => [r.title, r.dueDate]), [
    ['Κάρτα στάθμευσης', '2027-03-01'],
    ['μπαταρία', '2029-01-10'],
  ]);
});

test('odometer readings update km left but create no reminder', () => {
  const entries: Entry[] = [
    { id: '1', vehicleId: 'c', kind: 'service', date: '2026-06-01', km: 90_000 },
    { id: '2', vehicleId: 'c', kind: 'odometer', date: TODAY, km: 101_000 },
  ];
  const rs = upcomingReminders(car, entries, TODAY);
  assert.deepEqual(rs.map((r) => r.kind), ['service']);
  assert.equal(rs[0].kmLeft, 4_000);
});

test('lead days setting moves the notify date', () => {
  const entries: Entry[] = [{ id: '1', vehicleId: 'c', kind: 'tires', date: TODAY }];
  assert.equal(upcomingReminders(car, entries, TODAY, 30)[0].notifyDate, '2028-11-06');
});

test('progress ring: share of the period that has passed', () => {
  const entries: Entry[] = [{ id: '1', vehicleId: 'c', kind: 'insurance', date: '2026-06-06', nextDueDate: '2027-06-06' }];
  const p = periodProgress(upcomingReminders(car, entries, TODAY)[0]);
  assert.ok(p > 0.49 && p < 0.51, String(p));
});

test('driving licence is notified 60 days before expiry', () => {
  const data: AppData = { vehicles: [], entries: [], licenseExpiry: '2027-03-01' };
  assert.deepEqual(plannedNotifications(data, TODAY), [
    { title: 'Δίπλωμα οδήγησης', body: 'Λήγει 1 Μαρ 2027 · ξεκίνα την ανανέωση', date: '2026-12-31' },
  ]);
});

test('backup keeps documents list and licence date; old v1 backups still load', () => {
  const data: AppData = {
    vehicles: [car],
    entries: [],
    documents: [{ id: 'd', type: 'license', uri: 'file:///x.jpg', date: TODAY }],
    licenseExpiry: '2030-01-01',
  };
  assert.deepEqual(parseBackup(serializeBackup(data)), data);
  assert.deepEqual(parseBackup('{"vehicles":[],"entries":[]}'), { vehicles: [], entries: [], documents: [] });
});

test('Pro split: safety reminders free; extras need Pro when the paywall is on', () => {
  for (const f of ['scan', 'documents', 'custom', 'costsHistory'] as const) assert.equal(needsPro(f, 0, false, true), true);
  assert.equal(needsPro('vehicle', 0, false, true), false);
  assert.equal(needsPro('documents', 0, false, false), false);
});
