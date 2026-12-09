# Security

## Reporting a vulnerability

Please do not open a public issue for security problems. Use GitHub's
private reporting instead: **Security → Report a vulnerability** on this
repository. You will get a reply within 7 days.

## How the app handles data

- No accounts, no servers, no analytics. All vehicles, entries, documents and
  photos are stored only on the user's phone (AsyncStorage and the app's own
  file storage).
- Insurance scanning runs on the device (ML Kit / Apple Vision). Images are
  never uploaded.
- The only network actions are links the user taps: maps searches, myCAR
  (mycar.aade.gov.gr) and partner websites, opened in the phone's own apps.
- Backups are plain text the user exports through the share menu; they do not
  include document photos.

## Repository rules

- Never commit signing keys, keystores, `.env` files or API keys
  (`.gitignore` blocks the common ones; GitHub secret scanning with push
  protection is on).
- Store release signing material only in GitHub Actions secrets or EAS.
- Workflows run with read-only repository permissions.
