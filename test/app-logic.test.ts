// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseBackup, serializeBackup } from '../src/domain/backup.ts';
import { parseDMY, parseNumber, toDMY } from '../src/domain/input.ts';
import { plannedNotifications } from '../src/domain/schedule.ts';
import type { AppData } from '../src/domain/types.ts';

test('parseDMY accepts Greek date formats and rejects invalid dates', () => {
  assert.equal(parseDMY('5/12/2026'), '2026-12-05');
  assert.equal(parseDMY('05.12.2026'), '2026-12-05');
  assert.equal(parseDMY('29/02/2028'), '2028-02-29');
  assert.equal(parseDMY('29/02/2027'), null);
  assert.equal(parseDMY('2026-12-05'), null);
  assert.equal(toDMY('2026-12-05'), '05/12/2026');
});

test('parseNumber handles Greek thousands and decimals', () => {
  assert.equal(parseNumber('88.760'), 88760);
  assert.equal(parseNumber('186,40'), 186.4);
  assert.equal(parseNumber('186.40'), 186.4);
  assert.equal(parseNumber('€ 210'), 210);
  assert.equal(parseNumber(''), undefined);
  assert.equal(parseNumber('abc'), null);
});

const data: AppData = {
  vehicles: [{ id: 'v1', kind: 'car', name: 'Yaris', roadTaxAmount: 210 }],
  entries: [{ id: 'e1', vehicleId: 'v1', kind: 'tires', date: '2026-12-05' }],
};

test('backup round-trips and rejects foreign JSON', () => {
  assert.deepEqual(parseBackup(serializeBackup(data)), { ...data, documents: [] });
  assert.equal(parseBackup('{"foo":1}'), null);
  assert.equal(parseBackup('not json'), null);
  assert.equal(parseBackup('{"vehicles":[{"id":"x","name":"y","kind":"truck"}],"entries":[]}'), null);
});

test('notifications are planned only from today on', () => {
  // On 5 Dec the τέλη reminder day (1 Dec) has passed; only the tyres one is planned.
  const plans = plannedNotifications(data, '2026-12-05');
  assert.deepEqual(plans, [{ title: 'Yaris: Λάστιχα', body: 'Λήγει 5 Δεκ 2028', date: '2028-11-21' }]);
  // On 20 Nov the τέλη reminder (1 Dec) is still ahead.
  const nov = plannedNotifications(data, '2026-11-20');
  assert.deepEqual(nov[0], { title: 'Yaris: Τέλη κυκλοφορίας', body: 'Προθεσμία 31 Δεκ 2026 · €210', date: '2026-12-01' });
});
