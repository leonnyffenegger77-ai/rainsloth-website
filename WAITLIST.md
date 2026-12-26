# Waitlist (Google Sheet, no account for visitors)

Visitors only type their e-mail. The page POSTs it to a Google Apps Script web app that appends a row to a Google Sheet.

## One-time setup (about 3 minutes, Google account of the site owner)
1. Create a new Google Sheet "Rainsloth Waitlist". In row 1 write: `time`, `email`, `source`.
2. In the sheet: Extensions > Apps Script. Replace the code with the contents of `waitlist-apps-script.js` (this folder). Save.
3. Deploy > New deployment > type "Web app". Execute as: **Me**. Who has access: **Anyone**. Deploy and allow the permissions.
4. Copy the web app URL (ends with `/exec`).
5. In `index.html` set `const WAITLIST_URL='<that URL>'` and publish. Until it is set, the form says the waitlist opens soon.

## Notes
- Test: open the page, enter an address, check the sheet. Duplicates are skipped.
- Export for launch: File > Download > CSV.
- The privacy policy already describes this (section "Waitlist"). Change it if you switch tools.
