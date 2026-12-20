# Rainsloth website

Static site, no build step, no third-party requests, no cookies. Published by GitHub Pages (`.github/workflows/pages.yml`) after merge to `main`
(one-time: repo Settings > Pages > Source: GitHub Actions).

## Pages
`index.html` (long scroll-driven landing page), `privacy.html`, `terms.html`, `support.html`. Legal texts are drafts and need professional review.

## Scroll scenes (`js/main.js`, plain JavaScript, no libraries)
- Hero: stack of Mo scene cards that fans open on load and while scrolling, floating speech-bubble chips.
- Word-by-word text reveal, gold panel that scales in, mix cards that fan out (pinned scene), small Mo tiles that fly together around a sentence (pinned scene), Mo's tree as a horizontal strip driven by vertical scroll (pinned scene), Free/Plus tabs, three price cards, marquee band.
- Pinned scenes are `position: sticky` sections whose scroll progress sets transforms. With `prefers-reduced-motion` the script adds `.still` to `<html>` and every scene shows in a calm final layout (tree strip scrolls sideways by hand).
- Images are Mo illustrations and store screenshots from the app repo, as WebP. Fonts are self-hosted. No cookies, no third-party requests.

## Before launch
Real App Store link in the `data-store` buttons, domain and absolute `og:image` URL, social links, prices must match the final App Store prices.


## Mo images
15 plain Mo poses (waving, laughing, yawning, leaf, lantern, headphones, leaf umbrella, tea, sleepy, nightcap, heart, amazed, open arms, sitting, branch) live as cut-out WebP in `img/mo/new/`. Originals and PNG cut-outs are in the project folder `schlaf-app/maskottchen-web/`. Made with Higgsfield (nano_banana_3), cut out locally.
