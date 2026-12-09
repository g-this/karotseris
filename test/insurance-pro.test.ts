// Copyright (c) 2026 Tzidis (github.com/g-this). All rights reserved. See LICENSE.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseInsurance } from '../src/domain/insuranceParser.ts';
import { needsPro } from '../src/pro.ts';

test('reads a Greek motor policy (Latin-looking OCR output)', () => {
  const lines = [
    'INTERAMERICAN',
    'ΑΣΦΑΛΙΣΤΗΡΙΟ ΣΥΜΒΟΛΑΙΟ ΟΧΗΜΑΤΟΣ',
    'Αρ. Συμβολαίου: 1234567890',
    'Αριθμός κυκλοφορίας: IKN-4521',
    'Ημ. γέννησης οδηγού 14/03/1985',
    'Διάρκεια από 02/08/2026 έως 02/02/2027',
    'Όριο κάλυψης 1.300.000 €',
    'Πληρωτέο ποσό: 186,40 €',
  ];
  assert.deepEqual(parseInsurance(lines), {
    company: 'Interamerican',
    policyNumber: '1234567890',
    plate: 'ΙΚΝ-4521',
    startDate: '2026-08-02',
    endDate: '2027-02-02',
    premium: 186.4,
  });
});

test('yearly policy, Greek company name, short years', () => {
  const r = parseInsurance(['ΕΘΝΙΚΗ ΑΣΦΑΛΙΣΤΙΚΗ', 'Ισχύς 15/01/26 - 15/01/27', 'Σύνολο € 312,00']);
  assert.equal(r.company, 'Εθνική Ασφαλιστική');
  assert.equal(r.startDate, '2026-01-15');
  assert.equal(r.endDate, '2027-01-15');
  assert.equal(r.premium, 312);
});

test('unreadable text gives empty fields instead of guesses', () => {
  assert.deepEqual(parseInsurance(['hello', 'world']), {
    company: undefined,
    policyNumber: undefined,
    plate: undefined,
    premium: undefined,
  });
});

test('paywall: off unlocks everything; on locks the 2nd vehicle and scanning', () => {
  assert.equal(needsPro('vehicle', 3, false, false), false);
  assert.equal(needsPro('vehicle', 0, false, true), false);
  assert.equal(needsPro('vehicle', 1, false, true), true);
  assert.equal(needsPro('scan', 0, false, true), true);
  assert.equal(needsPro('scan', 5, true, true), false);
});
