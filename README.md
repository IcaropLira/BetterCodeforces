# Hiraku Codeforces

<img src="brand/hiraku-codeforces.svg" width="96" alt="">

[![CI](https://github.com/IcaropLira/BetterCodeforces/actions/workflows/ci.yml/badge.svg)](https://github.com/IcaropLira/BetterCodeforces/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)

A **Chrome and Firefox** extension that gives [Codeforces](https://codeforces.com) a modern look and translates problem statements **without breaking the TeX formulas**.

🇧🇷 Português: [README.pt-BR.md](README.pt-BR.md)

> Unofficial project. Not affiliated with, endorsed by or sponsored by Codeforces, Google or DeepL.

## Features

**Look**
- **Appearance page** with a live preview: every visual option in one place (popup → *All appearance options*, or G then O).
- **32 interface styles**, from the untouched *Codeforces original* and a *Refined classic* to *Hiraku (modern)*, *Compact*, *Minimal*, *Glass*, *Terminal*, *Retro CRT*, *Windows 95/XP*, *Mac OS Classic*, *macOS*, *GNOME*, *KDE*, *VS Code*, *Material You*, *Fluent*, *Carbon*, *Linear*, *Notion*, *Dark Academia*, *Zen*, *Newspaper*, *Blueprint*, *Cockpit*, *Tactical*, *Vaporwave* and more — and a different one per page if you like.
- **Layout and components:** density, cards, corners, buttons, tags and tables; sidebar left/right/hidden, page width, sticky menu and table headers; **zen mode** and **reading mode**; **draggable blocks** (reorder, collapse, pin or hide the sidebar boxes and Analytics cards, per page); configurable keyboard shortcuts that never use Ctrl/Alt/⌘ (no clash with the browser or the OS); named profiles and `.json` theme files.
- **39 color palettes** (Dracula, Nord, Gruvbox, Catppuccin, Solarized, Tokyo Night, GitHub, Material, Fluent, Carbon, high contrast…), each in light and dark, with checked text contrast, plus *dimmed*, *AMOLED* and *high contrast* variants and a color studio for your own palette. Light, dark or automatic theme, your own accent color, and *copy / paste look* to share a combination.
- **Bundled fonts** for text (Inter, IBM Plex Sans, Atkinson Hyperlegible, Lexend, Nunito, Space Grotesk, Source Serif…) and code (JetBrains Mono, Fira Code, IBM Plex Mono), plus statement text size.
- Redesigned problem pages (readable statement, tidy sample tests with copy buttons), cards, tables, menus and forms.
- **Contrast engine for dark mode:** Codeforces has hundreds of hand-colored elements (white boxes, black text, navy links, light icons). Besides the stylesheet, a small script inspects the *computed* colors and fixes whatever is still unreadable, keeping rating colors recognizable.
- Interface in English and Portuguese.

**Quality of life**
- **College standings:** on any standings page, filter by handle/team or switch to *My institution* — every participant from your Codeforces organization with their position inside it and overall (regular contests); on gyms/groups it filters the open page.
- **Profile heatmap with modes:** color the green squares by problems solved, submissions, or the hardest / average difficulty of each day.
- **Hiraku Analytics** (`/profile/<handle>#hiraku`, "Analytics" in the top menu): your numbers and charts (difficulty, months, rating, tags, verdicts, languages, streaks), a skill radar, difficulty curve and ceiling, learning speed, training plan, plateau signals, contest insights with a rating projection, consistency and study sessions, what you are trying now, what to solve next, and a side-by-side comparison with your friends and your institution.
- **People you know on every problem:** a sidebar box with your status and the friends / institution members who solved or tried it.
- **Export** a person's solved problems or a whole group comparison as CSV or JSON.
- **Anti-spoiler:** blur tags and difficulty until you hover.
- **Hide solved problems** in the problem list.

**Translation**
- One click (or `Shift+T`, configurable) translates the statement; click again for the original.
- Formulas, code and samples are swapped for placeholders before translating and restored afterwards — the *same already-rendered* MathJax nodes are moved back, never rebuilt from text.
- The answer is validated (every placeholder present once and properly nested). If the service mangles it, the snippet is retried in "plain" mode (sentences only) and, failing that, left in the original.
- Google Translate (no key) or DeepL (your own API key); 17 target languages; local cache.

## Install

| Browser | How |
|---|---|
| Chrome / Edge / Brave | **[Chrome Web Store](https://chromewebstore.google.com/detail/hiraku-codeforces/kbjfgloamahakmngfecokkmffeakjnpk)**. Or load the zip: download `hiraku-codeforces-<version>-chrome.zip` from [Releases](../../releases), unzip, open `chrome://extensions`, enable *Developer mode* → *Load unpacked*. |
| Firefox | **[Firefox Add-ons](https://addons.mozilla.org/firefox/addon/hiraku-for-codeforces/)**. Or `about:debugging#/runtime/this-firefox` → *Load Temporary Add-on* → pick the Firefox zip (temporary until restart). |

Requires Chrome 120+ / Firefox 140+.

## Usage

Click the toolbar icon to set theme, accent, font, size, translation language/service and interface language; **All appearance options** opens the Appearance page (also `G` then `O`, or the extension's options). On a problem page, use the **Translate** bar above the statement.

## Privacy

No account, no analytics, no developer server. Statement text is sent to the translation service **you** choose, only when you translate; formulas and samples are not sent. Details: [PRIVACY.md](PRIVACY.md).

## Development

```bash
npm ci
npm test          # unit + DOM tests (node:test, jsdom)
npm run build     # dist/chrome, dist/firefox and the store zips
npm run lint      # web-ext lint on the Firefox build
npm run check     # all of the above
npm run test:e2e  # real Chromium with the extension loaded (needs Chromium; see e2e/run.mjs)
```

Load `dist/chrome` / `dist/firefox` as described above after each build.

```
manifest.base.json     base manifest (build.mjs writes one per browser)
background.js          translation requests, cache, icon analysis, shortcut
content/theme.css      the whole look, driven by CSS variables
content/contrast.js    dark-mode contrast engine
content/icons.js       light/dark icon detection
content/content.js     settings, DOM reading, translation, toolbar
content/standings.js   standings search and college standings
content/cfapi.js       Codeforces API queue (1 call / 2 s) and caches
content/heatmap.js     profile heatmap modes
content/analytics.js   Hiraku Analytics page (#hiraku on a profile)
content/solvedby.js    "People you know" box on problem pages
shared/stats.js        metrics from submissions (pure, tested)
content/mark.js        the extension mark used in the injected bars
brand/                 logo sources (SVG; the -small variant is for 16/32 px)
shared/                defaults, i18n, color math, TeX protection
popup/                 settings popup
_locales/              store name/description (en, pt_BR)
store/                 promo images and screenshots for the stores
docs/                  store listing text and publishing guide
e2e/                   end-to-end test (mock page + real Chromium)
```

### Fixing a visual glitch
Right-click the element → *Inspect*, note its class, and add a rule in the matching section of `content/theme.css`. Most one-off colors are already handled by the contrast engine, so also check `content/contrast.js` before adding special cases. Please include a screenshot and the page URL when opening an issue.

### Publishing
See [docs/PUBLISHING.md](docs/PUBLISHING.md) and [docs/STORE_LISTING.md](docs/STORE_LISTING.md).

## License

[MIT](LICENSE)
