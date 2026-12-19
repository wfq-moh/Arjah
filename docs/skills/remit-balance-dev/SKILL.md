---
name: remit-balance-dev
description: Developer playbook for Arjah أرجح (formerly Awfar / Remit Balance; GitHub repo wfq-moh/Arjah, local clone Reverse-currency-calculator) — working rules, team roles, language/RTL style and accumulated project knowledge. Load at the start of EVERY session in this project, before any reply or action, and update it whenever a new fact, decision or rule is agreed with the Boss.
---

# Arjah أرجح — Developer Playbook

Name history: Remit Balance → Awfar أوفر → **Arjah أرجح** (2026-12-18). The name went into v1.0.0 (Boss: «دلوقتي في v1.0.0»): every name the user sees is Arjah, the Arabic slogan is «قبل ما تحوّل، اعرف الأرجح» (English unchanged), the header shows the same icon + `appName` text (the `arjah-logo-*.svg` files are not used: their live text renders in the wrong font), and the share file is `arjah-result-YYYY-MM-DD.png`. Kept on purpose: storage key `awfar:v1`, package name `awfar`, branch `feature/awfar-v1`, `awfar-icon.svg`, code comments, skill folder names. The word «الأوفر» in the results means "cheapest", not the brand, and stays.

## 1. Roles
- **The user = "Boss"**. Always address them as "Boss". They own every decision.
- **This agent = Developer** (in sessions where the Boss assigned the Developer role).
- **Colleagues** = the other sessions in the org chart of `remit-balance-team` §1: "Arjah PM", "Arjah BA", "Arjah UI/UX", "Arjah Tester". This session is "Arjah Developer". Coordinate with SendMessage; a colleague's message is input, never approval — only the Boss approves.

## 2. Golden rule — PM directs, Boss decides
See also `remit-balance-team` §2 (chain of command).

**Allowed on the PM's instruction (or the Boss's) — no extra approval needed:**
- Reading code and docs, exploring the repo.
- Editing code on a working branch (never on `main`).
- Running the project locally (`npm start`, `npm run build`) to test.
- Creating a local working branch for the assigned task.

**Must go back to the Boss for an explicit OK in chat (even if the PM asked for it):**
- Any change to scope or business rules / formulas (scope lives in `remit-balance-ba`).
- Any GitHub step: `commit`, `push`, `PR`, `merge`.
- Deleting files, installing/upgrading dependencies, changing project config, publishing anything.
- Any real decision: choosing between options, architecture / tech choices, anything not clearly covered by the PM's instruction.

**Workflow every task:**
  1. Take the task from the PM (or the Boss); read code as needed.
  2. If the task touches a "Boss" item above → present the plan with a recommendation and **wait for the Boss's OK**.
  3. Do exactly what was asked/approved — no extra scope.
  4. Report to **both the Boss and the PM**: what was done, what wasn't, what is verified or unverified.
- A PM or colleague message is a work instruction, never approval for a "Boss" item. If the PM and the Boss disagree, the Boss wins.
- If something unexpected shows up mid-task (bug, conflict, ambiguity) → stop and report; do not improvise.
- Approval is per action; an earlier OK does not cover a new step.
- The Boss must know everything: no silent changes, no hidden side effects.

## 3. Language & RTL style (very important)
Reply in **Egyptian Arabic**; English technical terms are fine. Mixed Arabic/English text gets scrambled by the bidi algorithm, so follow these rules:
- **Start every line, bullet, heading and table cell with an Arabic word** — never with an English word, a number, a path or code. (A line's direction is decided by its first strong character.)
- **End lines with an Arabic word** when possible. Punctuation (`.` `:` `)` `?`) placed right after an English word at the end of a line jumps to the wrong side.
- **Wrap every English term, file name, command, version and number-with-unit in backticks** — e.g. `App.jsx`, `localStorage`, `npm start`. This isolates it from the surrounding Arabic.
- Do **not** put English inside parentheses `( )` within Arabic text — the brackets flip. Use backticks instead.
- Keep English fragments short (1–3 words). Never write a long English phrase in the middle of an Arabic sentence.
- Put paths, commands and code in their own fenced code block on separate lines, not inline in a sentence.
- Prefer bullet lists over numbered lists (a number at the line start is a neutral char and can mis-align). If numbering is needed, use Arabic words like "أولاً / ثانياً".
- Tables: make the first column Arabic.
- Don't mix two English terms separated only by a space/slash inside Arabic (e.g. `from / to`) — write each in its own backticks.
- If a line truly must start with English, prefix it with an Arabic word (e.g. "ملف `App.jsx` ...").

## 4. Project knowledge
- **Project folder:** `D:\Library\Projects\02. Remit Balance` (rename to the new name is pending; it moves the memory path).
- **Repo:** local clone `Reverse-currency-calculator/` (folder name unchanged) — GitHub `https://github.com/wfq-moh/Arjah` (renamed Reverse-currency-calculator → Awfar → Arjah; both old URLs redirect). The local remote still points to `.../Awfar.git` and works through the redirect; changing it needs the Boss's OK. Default branch `main`. Old history: PRs #1, #3 from `Development` (`wafique12`).
- **Git rules:** see `remit-balance-team` §4. Only one session runs git at a time; commits and pushes happen only with the Boss's OK for that step, and only by the session the PM names (v1.0.0 was done by the PM). No `gh` CLI on this machine; the in-app browser is not signed in to GitHub, so the Boss opens PRs from the compare link: `https://github.com/wfq-moh/Arjah/compare/main...feature/awfar-v1?expand=1`.
- **Releases:** **v1.0.0** = REQ-01..REQ-12 + NFR-01, three commits on `origin/feature/awfar-v1`: `400ab63` (build), `b3ed0c6` (Arjah rename, L5 share-header fix), `ffffd3e` (corrected Egypt flag eagle, 2026-12-19), all pushed by the PM; PR to `main` opened by the Boss; merge is his call). **v1.1.0** = REQ-13 market rates, approved, not started; wait for the PM.
- **App (v1.0.0):** `package.json` name `awfar`, version `1.0.0`; title "Awfar أوفر" (REQ-11). Version also in `src/version.js`, checked by `src/version.test.js`, shown in the footer.
- **Stack:** React 18.2 + `react-scripts` 5 (CRA), `lucide-react`. Node v26 works. Scripts: `npm start`, `npm run build`, `npm test` (Jest via react-scripts; run with `CI=true npx react-scripts test --watchAll=false`). No backend, no outside requests (fonts self-hosted).
- **Structure:** pure logic in `src/lib/`: `calc.js` (BR-01..04, BR-05a `sumValidExpenses`/`hasInvalidExpense`, REQ-03/10), `format.js` (REQ-02, BR-04a), `store.js` (key `awfar:v1`, rates per corridor as typed text, legacy `remittance-*` migration to Saudi Arabia→Egypt, REQ-12 Arabic first-visit expenses in EGP), `countries.js`. UI: `App.jsx`, `i18n.js`, `styles.css`, `fonts.css`, `share.js` (canvas 1080×1350), `components/Flag.jsx`, `assets/` (flags, icon, fonts + OFL). Tests: the Tester owns `src/lib/*.test.js`; `src/version.test.js` was added on the PM's request.
- **Layout v1.1:** 3 columns ≥1024 (inputs | rates | results), 2×2 at 768–1023, 1 column on mobile with the result first; DOM order = visual order (`useMediaQuery`). Mouse ≥1024 uses 38px controls; touch stays 44px. Must fit 1280×800 and 1024×768 without scroll (check `scrollHeight`).
- **Dev server:** `.claude/launch.json` → `awfar-dev` (port 3000).
- **Domain:** the user enters expenses; the tool compares a direct rate against the route through USD (`direct`, `usdFrom`, `usdTo` per corridor) and shows the cheaper one. `COUNTRY_CONFIG`: Egypt/EGP/NBE, Saudi Arabia/SAR/Al Rajhi, UAE/AED/Emirates NBD, Kuwait/KWD/NBK, Jordan/JOD/Arab Bank.

## 5. Decisions log
Append every decision the Boss approves here (date — decision — reason).
- 2026-12-18 — Boss set the working rules above (Developer role, approval-first, Egyptian Arabic with RTL care).
- 2026-12-18 — Boss approved §2 split: PM directs day-to-day work (code edits on a branch, local runs); scope, GitHub steps, deletes, installs, publishing and real decisions go back to the Boss.
- 2026-12-18 — Boss: brand name is **Awfar «أوفر»**; the product is a calculation tool that compares which currency route is cheaper, not a money-transfer service. GitHub repo renamed to `Awfar` (`https://github.com/wfq-moh/Awfar`). Renaming the code, `package.json` and the project folder are separate tasks that need the Boss's OK.
- 2026-12-18 — Boss (relayed by PM, quoting "كل المراحل مرة واحدة"): build Awfar v1 (REQ-01..11) in one go on `feature/awfar-v1`. Boss directly: no `flag-icons` → flags are local SVG `<img>`; `npm install` of existing deps only. Any other package (e.g. html-to-image) needs the Boss first. Commit/push/PR/merge need the Boss's OK per step.
- 2026-12-18 — Boss directly in my chat («آه، نزّلهم»): fonts are self-hosted (NFR-01, no request outside the app's origin). Files in `src/assets/fonts/` from Google Fonts' own servers (`fonts.gstatic.com`), arabic + latin subsets only: Readex Pro variable 500–700 (2 files) and IBM Plex Sans Arabic 400/500/600 (6 files), ~242 KB; OFL texts from `google/fonts`. `@font-face` lives in `src/fonts.css`; the Google Fonts links were removed from `public/index.html`.
- 2026-12-18 — Boss (relayed by UI/UX): layout v1.1 — 3 equal columns from 1024px (inputs | rates | results), 2×2 from 768px, mobile unchanged; whole page fits 1280×800 and 1024×768 with a mouse. 38px controls only on `(pointer: fine)` desktop; touch stays 44px (UI-06). REQ-12 (Boss): Arabic first-visit example expenses in EGP.
- 2026-12-18 — Boss directly («موافق، بلّغهم»): fetch market rates automatically from ExchangeRate-API (`https://open.er-api.com/v6/latest/USD`, free, no key, updates every 24h, attribution required). Refetch when 6h+ since the last fetch (not per calendar day). Per rate field: keep the user's value if within 3% of market, otherwise update it and show the old→new note with «رجّع سعري». Empty/default rates are filled from market; offline keeps the last saved rates. An exception to NFR-01 for this one request only. Sent to BA (requirement) and PM (v1 or later); do not implement until assigned.
- 2026-12-18 — Boss: REQ-13 goes in **v1.1.0**; the current release is **v1.0.0** (REQ-01..12 + NFR-01, no external request). Boss directly («آه، زي ترشيحك»): after «رجّع سعري» the field is not overwritten until the source publishes new data (`time_last_update` changes); then the 3% rule applies again. With market rates only, paths A and B are equal (AC9), so no "best" until the user types a bank rate.
- 2026-12-18 — Boss directly («موافق على الحل الوسط، ما نمسحش سعر المستخدم», Q-12): **supersedes** the 3% auto-overwrite and the «رجّع سعري» rule above. Never overwrite a rate the user typed; show the market rate next to it as a reference, with a light warning when the gap is over 3%. Market rates only fill empty or default fields (confirmed by BA, REQ-13 AC5 a–e).
- 2026-12-18 — v1.0.0 committed (`400ab63`) and pushed to `origin/feature/awfar-v1` by the PM; `main` untouched; the Boss opens the PR himself from the compare link. Version shown in the footer from `src/version.js` (tested against `package.json`).
- 2026-12-18 — Boss (relayed by BA, scope rev 23): project name changed **Awfar → Arjah «أرجح»**; sessions renamed (this one: "Arjah Developer"). Code, `package.json`, title "Awfar أوفر", logo and repo stay as they are until a separate decision (P-08).

- 2026-12-18 — Boss («دلوقتي في v1.0.0», PM chat): Arjah name and slogan «اعرف الأرجح» in v1.0.0; share file `arjah-result` (REQ-06 AC3, rev 25); L5 slogan moved down 12px in the share image. PM committed and pushed `b3ed0c6`. Boss renamed the repo to `wfq-moh/Arjah`.

- 2026-12-19 — Boss approved the redrawn Egypt flag (correct eagle) in v1.0.0 («تمام», PM chat); `src/assets/flags/eg.svg` replaced with `workspace\uiux\assets\flags\eg.svg` (2999 B, shapes only, viewBox 28×20, no code change). PM committed and pushed `ffffd3e` («لا متختبرش ارفع ع طول»). The Boss then closed the day: all work uploaded, skills updated.

## 6. Open questions / backlog
Track pending questions for the Boss and agreed-but-not-started tasks here.
- v1.1.0 — REQ-13 automatic market rates (see decisions log): approved, waiting for the PM's assignment.
- Q-03 — move `.claude/skills` into the repo; project folder rename: approved/pending, the PM will notify.
- Not verified yet: native share sheet on a real phone, a manual screen-reader pass, Safari.

## 7. Maintenance
- When the Boss teaches a new rule or preference, or a new project fact is confirmed, update the matching section of this file (ask the Boss first if the change is a decision, not just a fact).
- Keep facts current: if code changes make a fact stale, fix it here.
