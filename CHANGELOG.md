# Changelog

## Unreleased

## 0.8.0
- **Appearance page** (`options/appearance.html`, popup → *All appearance options*, `G O`) with a live preview that loads the real `content/*.css` over a mock Codeforces page. Sections: interfaces, colors (variants, color studio), typography, components & density, layout, effects, per-page interface, shortcuts, profiles & theme files.
- **18 new interfaces** (32 in total): Windows XP, Mac OS Classic, macOS, GNOME, KDE Plasma, VS Code / IDE, Material You, Fluent, Carbon, Linear, Notion, Dark Academia, Zen, Newspaper, Blueprint, Cockpit / HUD, Tactical, Vaporwave. The popup lists them by group.
- **18 new palettes** (39 in total) plus *dimmed*, *AMOLED* and *high contrast* variants and a custom palette built from four colors (text contrast is enforced).
- New options: heading font, line height, paragraph spacing, formula size, statement width; density, cards, corners, buttons, tags, table style and sticky table headers; sidebar left/right/hidden, page width, sticky top menu; zen mode and reading mode (with an exit pill); animations, blur and background-effect switches; a different interface per page kind.
- **Draggable blocks** (`content/widgets.js`): reorder (drag or ↑/↓), collapse, pin and hide the Codeforces sidebar boxes and the Analytics cards; one layout per page kind, applied from `document_start` with CSS `order` (no DOM moves, no flash). Entry: "⠿ Organize blocks" at the end of the sidebar, the Analytics header, or Shift+E.
- **Configurable shortcuts** (`shared/shortcuts.js`): one key with optional Shift or a two-key sequence; Ctrl/Alt/⌘, F-keys, arrows, Space, `/` and `'` are refused, duplicates and prefix clashes are rejected. Defaults: Shift+T/Z/R/D/E, G P, G A, G O. The browser-level translate command no longer has a default key (Alt+Shift+T is Chrome's "focus toolbar").
- Named appearance profiles, and `.json` theme export/import validated by `shared/appearance.js` (only known keys and values; no code, no keys).
- Architecture: `shared/appearance.js` applies theme, layout and preferences for both the content script and the preview; `content/options.css` holds the option layer.
- Fix: on tinted light palettes the Codeforces logo no longer sits in a white box — it is made transparent in light mode too, keeping its colors.
- Fix: Codeforces notices (`.alert`) and the header "You have +N! Wow!" badge follow the palette instead of a fixed light blue.
- Fix: palette glows no longer override the background of interfaces that define their own (Glass, Blueprint, Vaporwave…).

## 0.7.0
- **Interface styles:** 14 looks for Codeforces, picked in the popup with a live preview — *Codeforces original* (untouched; in dark mode only the colors change), *Refined classic*, *Hiraku (modern)*, *Compact*, *Minimal*, *Soft*, *Glass*, *Terminal*, *Retro CRT*, *Windows 95*, *Brutalist*, *Swiss/editorial*, *Academic* and *Cyberpunk*. Styles only change structure (radius, borders, shadows, type); colors come from the palette.
- **21 palettes** with light and dark variants and WCAG-checked text contrast; the accent can follow the palette or be picked. *Copy look* / *Paste look* to share a combination.
- **Fonts:** Inter, IBM Plex Sans, Atkinson Hyperlegible, Lexend, Nunito, Space Grotesk, Source Serif, Verdana, Tahoma; code in JetBrains Mono, Fira Code or IBM Plex Mono. All bundled (`fonts/`, OFL).
- **Analytics:** new *Skills* (radar per area, difficulty curve and ceiling, learning speed), *Contests* (change per contest, by division, median, streaks, projection) and *Activity* (consistency, sessions, time of day, debugging, languages) tabs; the overview gains the 30-vs-30 comparison, personal records, plateau signals and a training plan. The JSON export includes these insights.
- Fix: dark mode no longer flashes a white Codeforces logo when changing pages (the recolored logo is cached and swapped before the first paint).
- Fix: the "people you know" box no longer flashes when it is turned off (settings are mirrored for the first paint, and features wait for the stored settings).
- Fix: white background behind the gym difficulty stars in dark mode.

## 0.6.0
- **"People you know" on every problem:** a box at the top of the problem sidebar shows whether you solved or tried it, and which of your friends and institution members (the 30 most active) solved it — with the date — or tried it. Each person's solved set is cached for 12 hours, so after the first load any problem opens instantly; missing people load in the background, you and your friends first.
- **Export:** on the analytics page, download a person's solved problems as CSV (date, problem, rating, submissions until AC, tags, link) or everything on the page as JSON; on *Friends* / *Institution*, download the whole comparison table as CSV or JSON. CSVs open correctly in Excel (UTF-8 BOM) and are protected against formula injection.
- **More analytics:** problems per day (30/90/365 days and on active days), first-try rate and submissions per solved, last 365/90 days, upsolve list (tried in a contest, never solved), contest stats (best place, best gain, worst drop, average change, last 5), pace, level per month, total solved over time, strong and weak tags (success rate per tag), solved by weekday and submissions by hour.
- **Group summary** on *Friends* / *Institution*: people and active this week, total and per-person solved in 30 days, per person per day, average level, most active and longest streak; new *per day* column.

## 0.5.0
- **Profile heatmap with modes:** the green squares on your Codeforces profile can now be colored by *problems solved*, *submissions*, *hardest problem of the day* or *average difficulty of the day* (in the rank colors). Pick it right above the calendar or in the popup; a legend and a tooltip per day (solved, submissions, hardest, average) come along. Count modes adapt their scale to your busiest day, like GitHub.
- **Hiraku Analytics** (`/profile/<handle>#hiraku`, also in the top menu, on the profile and in the popup), for any handle:
  - *Overview:* solved, last 30/7 days, current and best streak, level (average of the last 50 solved), hardest solved, acceptance, active days, rated contests; a 12-month calendar; solved by difficulty and per month; rating history over the rank bands; most solved tags; verdicts; languages.
  - *Trying now:* problems you attempted in the last 30 days and have not solved yet.
  - *What to solve next:* unsolved problems just above your level, most solved by the community first, filterable by tag.
  - *Friends* and *Institution:* everyone side by side — rating, solved, last 7/30 days, level, hardest in 30 days, streak, what they are trying now, last submission — with a "vs you" column (more/fewer problems, harder/easier level), a 30-day ranking chart and sortable columns.
- Data comes from the public Codeforces API (one call every 2 s, as Codeforces asks) and from your own `/friends` page; summaries are cached for 30 minutes and the problem list for a day.

## 0.4.0
- **New identity**, in line with the other Hiraku tools: the open book from the old mark, now in the Hiraku gradient (pink → lilac → purple) on `#1a1230`, with the 開 sparkle between the pages. New icons (a simplified mark for 16/32 px), store images and popup; the mark now also appears in the bars the extension adds to Codeforces. Sources in `brand/`.
- **Hiraku palette:** plum dark theme (`#0d0817`), pink default accent, Playfair Display + Fira Code in the popup.
- **College standings:** a bar above every standings table with a search box and *Everyone / My institution*. Your organization is read from your Codeforces profile (or set in the popup). On regular contests it shows every participant from your institution with their position inside it and overall; on gyms/groups (where the API needs a key) it filters the open page.
- **Anti-spoiler:** optionally blur tags and difficulty until you hover. **Hide solved problems** in the problem list.
- Fix: dark-mode Codeforces logo — the inside of the letters (O, D, R…) stayed white and the letters had a grey outline. The logo now goes through "color to alpha", so only the ink remains.
- Fix: in multi-test samples, hovering a line painted the test in cream (`#FFFDE7`) with light text on top — unreadable. It now uses the accent tint, and the test-number marker is readable.
- Fix: focused, autofilled and placeholder text in inputs readable in the dark theme; dropdown options follow the theme.

## 0.3.1
- Problem list: solved problems (and ones with wrong attempts) now get the **same** highlight on every row — soft tint plus a side bar — instead of only every other row.
- Dark mode: the Codeforces logo keeps its original colours (no more distorted bars) and the Telegram sponsor badge no longer sits on a white square. Images are recoloured locally in the extension; nothing is sent anywhere.
- Header: logo, language flags and user box no longer touch the edges of the card (`--cfm-gutter` controls the spacing).
- One-command releases (`npm run release -- patch --push`) and a tag-triggered workflow that builds the Chrome and Firefox packages, creates the GitHub Release and, when the store secrets are set, submits the new version to the Chrome Web Store and Firefox Add-ons.
- Tests: end-to-end checks for the solved-row highlight, logo/badge recolouring and header spacing; unit tests for the release helpers.

## 0.3.0
- Dark-mode **contrast engine**: fixes white boxes, black/navy text and light backgrounds that the stylesheet can't predict.
- Detects icons with white backgrounds (or black glyphs) and adapts them to the dark theme.
- Menu "lava" highlight, search box, table corners, rating first-letters and other glitches fixed.
- Interface in English and Portuguese (auto-detected, selectable in the popup).
- Store-ready: `_locales`, Firefox `data_collection_permissions`, privacy policy, listing text, promo images.
- Tests: color math, icon analysis, i18n; end-to-end test in real Chromium; CI and release workflows.

## 0.2.0
- Renamed to Hiraku Codeforces. MathJax readable in dark mode, sidebar tables, rating colors, many visual improvements.

## 0.1.0
- First version: theme, popup, translation with TeX protection (Google/DeepL).
