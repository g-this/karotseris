# Karotseris — step 1: data model + reminder engine

Pure TypeScript, no dependencies. Tests run with Node's built-in test runner (Node 22.18+).

```
src/domain/dates.ts      date helpers (YYYY-MM-DD, UTC)
src/domain/types.ts      Vehicle, Entry, Reminder
src/domain/rules.ts      reminder sets per vehicle type + default intervals
src/domain/reminders.ts  nextReminder(), upcomingReminders()
test/reminders.test.ts   12 tests
.github/workflows/test.yml  runs the tests on every push
```

Run: `node --test "test/**/*.test.ts"`

## Rules encoded (all editable in rules.ts)

| Item | Default | Notify |
|---|---|---|
| ΚΤΕΟ | first at 4 years from first registration, then every 2 years | 14 days before |
| Κάρτα καυσαερίων | 2 years (not for EV / scooter) | 14 days before |
| Λάστιχα | 2 years | 14 days before |
| Ασφάλεια | end date from document, else 12 months | 14 days before |
| Service | 12 months or +15,000 km | 14 days before / km left |
| Τέλη κυκλοφορίας | 31 Dec, user-set amount (0 = off) | 1 Dec |

Per entry the user can override the interval (`intervalMonths`) or set an exact end date (`nextDueDate`).

## Using it inside the Expo app

Imports use explicit `.ts` extensions so Node can run the tests directly. In the Expo `tsconfig.json` add:

```json
{ "compilerOptions": { "allowImportingTsExtensions": true, "noEmit": true } }
```
