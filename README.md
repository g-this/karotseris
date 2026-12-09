# Καροτσέρης · Karotseris

Το πορτοφόλι του οχήματός σου: ΚΤΕΟ, ασφάλεια, τέλη κυκλοφορίας, κάρτα καυσαερίων,
λάστιχα και service, με υπενθυμίσεις στην ώρα τους. Για αυτοκίνητα, ηλεκτρικά,
μηχανές και πατίνια. Όλα μένουν μόνο στο κινητό σου.

A vehicle wallet for Greece: KTEO, insurance, road tax, emissions card, tyres and
service reminders, documents and costs. Android (Material 3 Expressive) and iOS.
All data stays on the device.

<p>
  <img src="docs/screenshots/logo.png" alt="Karotseris logo and app icons" width="100%">
</p>

## Screenshots

| Αρχική | Γκαράζ | Νέα καταχώριση | Σάρωση |
|---|---|---|---|
| <img src="docs/screenshots/android-home.png" width="200"> | <img src="docs/screenshots/android-garage.png" width="200"> | <img src="docs/screenshots/android-add.png" width="200"> | <img src="docs/screenshots/android-scan.png" width="200"> |
| <img src="docs/screenshots/android-home-light.png" width="200"> | <img src="docs/screenshots/android-garage-light.png" width="200"> | <img src="docs/screenshots/android-add-light.png" width="200"> | <img src="docs/screenshots/android-scan-light.png" width="200"> |

| iOS (Liquid Glass) · ανοιχτό | iOS · σκούρο |
|---|---|
| <img src="docs/screenshots/ios-home.png" width="200"> | <img src="docs/screenshots/ios-home-dark.png" width="200"> |

_Design mockups. The app follows them closely._

## Features

- Reminders for ΚΤΕΟ (first at 4 years, then every 2), κάρτα καυσαερίων, insurance
  (end date from the policy), τέλη κυκλοφορίας (1 Dec, user-set amount), tyres and
  service (by date or km), driving licence, and custom «Άλλο» reminders.
- Local notifications at a chosen time, 7/14/30 days before.
- Home with progress ring, garage, documents wallet, costs per year/category/vehicle.
- On-device insurance scanning (photo → dates, premium, company, plate).
- «Κοντά μου» buttons (ΚΤΕΟ, συνεργεία, βουλκανιζατέρ, ΕΛΤΑ), myCAR link,
  partner links (insurancemarket.gr, Elastiko).
- Light, dark and automatic themes. Backup/restore as text.
- Pro (planned): unlimited vehicles, scanning, documents, custom reminders, cost history.

## Development

Expo (React Native) with Expo Router, TypeScript. Routes in `src/app/`, logic in
`src/domain/` (pure TypeScript, tested).

```bash
npm ci
npm run test:domain      # logic tests (Node 22.18+)
npx expo start           # dev server
```

Android test APKs are built by GitHub Actions (**Actions → Android APK → Artifacts**).

## Privacy and security

See [PRIVACY.md](PRIVACY.md) and [SECURITY.md](SECURITY.md).

## Licence

Copyright © 2026 Tzidis ([g-this](https://github.com/g-this)). All rights reserved.
This is proprietary software: no use, copying or redistribution without written
permission. See [LICENSE](LICENSE). Third-party components: [NOTICE](NOTICE).
