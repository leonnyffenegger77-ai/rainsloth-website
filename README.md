# Rainsloth website

Static site, no build step, no third-party requests, no cookies. Published by GitHub Pages (`.github/workflows/pages.yml`) after merge to `main`
(one-time: repo Settings > Pages > Source: GitHub Actions).

## Pages
`index.html` is a single-page site (Bean hero, live sound mixer with sleep timer, FAQ, waitlist). CSS is inline, the script is `js/home.js`; sounds are in `audio/`, Bean images in `img/bean/`, clips in `media/`. `privacy.html`, `terms.html`, `support.html` use `css/style.css`. Legal texts are drafts and need professional review.

## Waitlist
E-mail only, no account. Setup of the Google Sheet and Apps Script: see `WAITLIST.md`. Set `WAITLIST_URL` in `js/home.js`.

## Old landing page
The earlier long scroll-driven page was replaced on 2026-12-26 (still in git history). `js/main.js` and the old images are still used by the legal pages.
