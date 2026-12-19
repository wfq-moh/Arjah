---
name: remit-balance-ba
description: Business Analyst playbook and the official PROJECT SCOPE for Arjah أرجح (formerly Awfar / Remit Balance; repo wfq-moh/Arjah, formerly wfq-moh/Awfar, local clone Reverse-currency-calculator) — product vision, users, in-scope features, business rules and formulas, known gaps, out-of-scope, open questions for the Boss. Load in BA sessions at start (with remit-balance-team), and in any session that needs to know what the product must do or whether something is in scope.
---

# Arjah (formerly Awfar / Remit Balance) — BA Playbook & Project Scope

Load `remit-balance-team` too (org chart, chain of command, GitHub rules).
**Scope status: rev 28 (2026-12-19)** — no open questions. App releases: v1.0.0 = REQ-01 → REQ-12 + NFR-01; v1.1.0 = REQ-13 (§4.0). Describes the app as-is on `main` (§4), the approved build (§4.1) and gaps. Nothing in "Proposed" is approved until the Boss says so; then move it to §4.1 and log it in §10.

## 1. BA role
- Own the scope, business rules, flows and requirements; keep this file the single source of truth.
- Answer "is this in scope?" from this file; anything new → ask the Boss (via PM if one is assigned), never decide it.
- Write requirements the Developer can build from: rule, example with numbers, acceptance criteria.
- No code edits; reading code is fine to confirm behaviour.

## 2. Product vision
- **Brand name (Boss decision, 2026-12-18, latest):** **Arjah** (Arabic: أرجح, "the one that outweighs" — the route whose scale tips). Replaces **Awfar** (أوفر, chosen earlier the same day). Checked: `arjah.vercel.app` free on 2026-12-18; no `.com` / trademark check done yet.
- **Rename scope (Boss, P-08):** the Arjah name goes into the app now, in v1.0.0 — all user-visible text, logo wordmark, manifest, Arabic slogan (REQ-11). GitHub repo renamed by the Boss to `wfq-moh/Arjah`. Unchanged: `localStorage` keys (`awfar:v1`).
- **Name history:** `Remit Balance` / "Reverse Remittance Planner" (original) → `Awfar` (built in v1.0.0, REQ-11) → `Arjah` (project name, then in the app in v1.0.0, 2026-12-18).
- **Product type (Boss decision, 2026-12-18):** a **calculation tool only**. It is **not** a money-transfer app: it never sends, holds or moves money. It helps people find which currency / route is cheapest to convert through; the user then makes the transfer themselves at their own bank.
- **Problem:** An expat (e.g. Egyptian working in Saudi Arabia) sends money home every month to cover known expenses (school fees, rent). Converting SAR→EGP can be done **directly** or **via USD**, and the cheaper route changes with bank rates.
- **Solution:** Enter the monthly expenses and today's bank rates; the tool calculates both routes and tells you which one is cheaper and by how much.
- **"Reverse":** you start from the amount that must **arrive** (expenses in destination currency) and the tool calculates how much you would need to **send**.

### Brand identity (Boss decisions, 2026-12-18, taken in the Awfar UI/UX session, relayed by PM)
- **Logo:** an equals sign whose lower line is shorter and gold (symbol unchanged, direction A) + wordmark "أرجح" / "Arjah" (Boss, P-08, 2026-12-18; was "يساوي الأوفر" with the Awfar name). Files: `workspace\uiux\assets\arjah-logo-*.svg`.
- **Slogan:** AR "قبل ما تحوّل، اعرف الأرجح" (Boss, P-08, in PM chat: «اعرف الأرجح»; was "اعرف الأوفر") — EN unchanged: "Know the cheaper route before you convert".
- **Approved design files:** go to `docs/design/` inside the repo via a PR, only after the Boss approves that step; until then they stay in `workspace\uiux\`.
- **Colours (Boss, option A "green & gold"):** green `#0B7A63` (primary), gold `#F4B740` (savings only), ink `#0F1F1C`, paper `#F7F6F2`, light green `#E3F2EC`.
- **Fonts (Boss, option A):** `Readex Pro` for headings, `IBM Plex Sans Arabic` for body text.
- **Font delivery (Boss, 2026-12-18, in PM chat: "آه، نزّلهم"):** both fonts are bundled inside the app as `woff2` files (OFL licence), not loaded from Google Fonts → NFR-01.
- **Usage rules:** gold is never used for text on white — only as a background behind dark text; load only the font weights actually used.

## 3. Users
- Primary: individual expats in the Gulf/Jordan who want to know the cheapest way to convert before sending money to family through their own bank (default corridor Saudi Arabia → Egypt).
- Single user, single device; no accounts.

## 4. In scope — current features (as-is, `main` @ `8d77db4`)
- **Corridor selection:** From / To country (Egypt, Saudi Arabia, UAE, Kuwait, Jordan) + swap button; choosing the same country on both sides swaps them.
- **Input currency:** From-currency, To-currency or USD.
- **Monthly expenses list:** add (name + amount > 0, validated), edit inline, delete; total = "Target Total".
- **Manual exchange rates:** Direct rate (SAR→EGP, default 13), USD sell rate in sending bank (USD→SAR, default 3.75), USD buy rate in receiving bank (USD→EGP, default 50).
- **Two-path comparison:** Path A "Direct" vs Path B "USD Bridge", with result, formula, "Best" badge, savings amount and %.
- **Detailed breakdown:** per-expense converted amount for the chosen path + total.
- **Persistence:** everything saved in browser `localStorage`.

### 4.0 Releases (Boss, 2026-12-18)
| Release | Contents | Status |
|---|---|---|
| **v1.0.0** | REQ-01 → REQ-12, NFR-01 (AC1–AC4, zero outside requests), P-06 tests | **Merged** into `main` at `65deb57` (Boss merged PR #4 + PR #5, 2026-12-19). Includes `400ab63` build, `b3ed0c6` Arjah rename, `ffffd3e` Egypt flag fix (pushed without a test run, Boss: «لا متختبرش ارفع ع طول»). `main` and `feature/awfar-v1` have identical content (BA verified locally). |
| **v1.1.0** | REQ-13 market rates + NFR-01 AC5 exception | Approved, no open questions (rev 22). Not started — PM to assign. |
| Later (no version yet) | P-02 fees, P-04 USD expenses (GAP-05), P-05 history | Proposals only. |

### 4.1 Approved for build (Boss, 2026-12-18) — see §4.0 for which release
All BA assumptions here were confirmed by the Boss on 2026-12-18 (Q-04..Q-08). **Delivery (Boss):** REQ-01 → REQ-12 + NFR-01 are built together in one go, not in phases.

**REQ-01 Bilingual UI, Arabic first**
- Rule: the whole UI is available in Arabic and English; Arabic is the default; an `EN` button switches to English (and an `ع` button back).
- AC1: first visit → UI in Arabic, layout right-to-left.
- AC2: tapping `EN` → every label, button, message and placeholder turns English and layout becomes left-to-right; no reload, no data lost.
- AC3: the chosen language is remembered on the next visit.
- AC4: currency codes (SAR, EGP, USD) and user-entered expense names are not translated.

**REQ-02 Number format**
- Rule: Western digits with thousands separator in both languages (e.g. `1,234.50`), never Arabic-Indic digits.
- AC1: in Arabic UI, 80000 shows as `80,000`; 6153.846 shows as `6,153.85`.
- AC2: results show at most 2 decimals; input fields accept Western digits.
- AC3 (BA detail, 2026-12-18): if the user types Arabic-Indic digits (١٢٣) or Persian digits (۱۲۳) from an Arabic keyboard, the field converts them to Western digits (123) as they type — no error. Arabic decimal mark `٫` → `.`, Arabic thousands mark `٬` is ignored.

**REQ-03 Zero / missing rate message (closes GAP-07)**
- Rule: any rate that is empty, 0 or negative is invalid.
- AC1: rate = 0 → a clear message next to that field, e.g. AR "السعر لازم يكون أكبر من صفر" / EN "Rate must be greater than zero".
- AC2: while any rate used by a path is invalid, that path shows "—" instead of a number; never `Infinity`, `NaN` or `0`; no "Best" badge and no savings banner.
- AC3: fixing the rate removes the message and results reappear immediately.
- AC4 (BA detail, 2026-12-18): no expenses (total = 0) → result shows "—" (not 0) with the hint AR "أضف مصروف عشان نحسبلك" / EN "Add an expense to calculate"; no "Best" badge, no savings banner (consistent with BR-04).

**REQ-04 Last rates update date**
- Rule: show when the rates were last updated. Rates stay manual, so the date = the last time the user changed any rate (Boss approved Q-04).
- AC1: changing any rate records the current date/time and shows it under the rates section, e.g. AR "آخر تحديث للأسعار: 18 ديسمبر 2026، 8:15 م".
- AC2: the date survives reload (stored locally).
- AC3: if rates were never edited (defaults), show AR "أسعار افتراضية، لسه ما اتحدّثتش" / EN "Default rates — not updated yet" instead of a date.
- AC5 (Q-09, BA + UI/UX, 2026-12-18): if the rates are not the defaults but there is no date (e.g. migrated old data, REQ-11 AC3), the line is never hidden — show AR "آخر تحديث للأسعار: مش معروف" / EN "Rates last updated: unknown", same place, size and colour as the date line, no warning colour. Replaced by a real date after the first edit.
- AC6 (BA detail, Tester BUG-05 via PM, 2026-12-18): a corridor with no rates entered yet (all fields empty, e.g. a never-used Jordan → Egypt, REQ-09 AC3) shows **no** date line at all — only the REQ-03 messages. AC5 applies only when rates exist (not defaults) and have no date. As soon as the user enters any rate, the real date shows (AC1).

**REQ-05 Dark mode**
- Rule: a light/dark toggle. On first visit the theme follows the device theme (Boss approved Q-05); after the user toggles, their choice wins.
- AC1: toggle switches all screens; text stays readable (contrast) in both modes.
- AC2: the choice is remembered on the next visit.

**REQ-06 Share result as image**
- Rule: a "Share" button produces an image of the comparison result.
- AC1: image contains: Arjah logo + slogan (REQ-11 AC1), corridor (From → To), total, Path A and Path B results, the best path, savings amount and %, rates used, and the rates update date (REQ-04).
- AC2: image is in the current UI language and theme.
- AC3: on devices that support sharing → native share sheet; otherwise → download as PNG. File name `arjah-result-YYYY-MM-DD.png` (UI/UX spec, follows REQ-11 AC1 — Arjah in v1.0.0).
- AC4: disabled while any rate is invalid (REQ-03).
- AC5 (BA detail, 2026-12-18): also disabled when there are no expenses (REQ-03 AC4).
- AC6 (Boss approved Q-06): expense names are NOT included in the image (privacy) — totals only.

**REQ-07 Flag instead of country name in Exchange Rates (Boss, direct, 2026-12-18)**
- Today: each rates card title is "BankName (CountryName)", e.g. "Al Rajhi (Saudi Arabia)".
- Rule: replace the country name with the country's flag: "🇸🇦 Al Rajhi".
- AC1: each rates card shows the flag + bank name; no country name text.
- AC2: the flag shows as a real flag image on Windows too (Windows browsers show emoji flags as letters like "SA"), so use flag images, not emoji.
- AC2a (Boss decision, 2026-12-18, in Developer session — replaces the earlier `flag-icons` choice; Boss: "لا متثبتش ال flag-icons"): the 5 flags are local SVG files inside the app (`src/assets/flags/`, bundled with the build, shown as `<img>`) — no package, no CDN, no external requests. Egypt's emblem and the Saudi flag's script are simplified. Look per UI spec: rectangle 28×20px, 3px corners, thin border.
- AC3: hovering/long-pressing the flag, and screen readers, still give the country name.
- AC4 (BA detail from Tester TC-FLAG-06, 2026-12-18): flags are never mirrored in the Arabic (RTL) layout.

**REQ-08 Editable bank and country in Exchange Rates; currency follows country (Boss, direct, 2026-12-18)**
- Rule: in each rates card the user can change the country and the bank name; the card's currency follows the chosen country automatically.
- AC1: a bank-name edit control (pencil → text → Save/Cancel); empty name not allowed; saved name stays after reload.
- AC2: bank name is remembered per country (Saudi Arabia → "SNB" stays for Saudi even after switching to UAE and back).
- AC3: changing the country updates the flag, the currency in every rate label (e.g. "AED → EGP", "USD → AED") and the results immediately.
- AC4: rate labels are never hard-coded to SAR/EGP; they always use the two selected currencies + USD.
- AC5: calculation works for every country pair in `COUNTRY_CONFIG` → **this requires fixing GAP-01** (today any pair other than SAR/EGP/USD returns rate 1).
- AC6 (Boss approved Q-07, 2026-12-18): the card's country is the same as the From/To selectors at the top — changing one changes the other (one source of truth).

**REQ-09 Remember settings and last rates (Boss, direct, 2026-12-18)**
- Rule: when the user opens the tool again, it shows what they left last time, not the defaults.
- Already true today on the same browser (`localStorage`): expenses, the 3 rates, From/To countries, input currency, selected path. Not saved today: bank names (not editable yet).
- AC1: close and reopen the browser → countries, bank names, currency, expenses and last rates are the same as before.
- AC2: defaults (13 / 3.75 / 50, Saudi → Egypt) appear only on a first visit or after the user clears data.
- AC3 (Boss approved Q-08, 2026-12-18): rates are saved per corridor (Saudi → Egypt keeps its own rates, UAE → Egypt its own), so switching countries never reuses another country's rates; a new corridor starts with empty rates + the REQ-03 message.
- AC4: works with REQ-04 (last update date saved with the rates).
- Limit (REQ-09): saving is per browser and device; another browser, another device, private mode or clearing browser data starts fresh. Saving across devices would need accounts/backend (out of scope §7).

**REQ-10 All 5 countries calculate correctly in v1 — fixes GAP-01 (Boss, direct, 2026-12-18; answers Q-01)**
- Rule: every From → To pair among Egypt, Saudi Arabia, UAE, Kuwait, Jordan works, using the user's 3 rates for that corridor: Direct (From → To), USD in the From bank (USD → From), USD in the To bank (USD → To). No pair may fall back silently to rate 1.
- AC1: UAE → Egypt with Direct = 13.4, USD→AED = 3.6725, USD→EGP = 50, need 80,000 EGP → A = 80,000 ÷ 13.4 = 5,970.15 AED; B = 80,000 ÷ 50 × 3.6725 = 5,876.00 AED → B best, saves 94.15 AED.
- AC2: same check passes for all 20 From → To pairs (5 × 4), in both Maximize and Minimize modes (BR-01).
- AC3: missing rate for a pair → REQ-03 message, never a wrong number.
- Depends on: P-06 unit tests for BR-02/03/04 written first.

**NFR-01 No external requests (Boss, 2026-12-18)**
- Rule: the whole app works with zero requests to any outside domain — fonts (Boss: "آه، نزّلهم"), flags (REQ-07 AC2a), styles, icons, favicon all ship inside the app.
- AC1: `Readex Pro` and `IBM Plex Sans Arabic` are local `woff2` files (OFL), only the weights actually used (§2); no `fonts.googleapis.com` / `fonts.gstatic.com` links or preconnects left in `index.html`.
- AC2: with the browser's network panel open, loading and using the app (all features incl. share) shows requests only to the app's own origin.
- AC3: the app loads and looks correct offline after the files are served (same check as TC-FLAG-04, app-wide).
- AC4: OFL licence files for the bundled fonts are kept in the repo next to the fonts.
- AC5 (exception, REQ-13 — **applies from v1.1.0 only**; v1.0.0 makes zero outside requests): the only allowed outside request is `GET https://open.er-api.com/v6/latest/USD`, at most once every 6 hours; it sends no user data. Fonts, flags and everything else stay local; with that request blocked the app still works fully (REQ-13 AC7).

**REQ-13 Market rates fetched automatically, user can edit — closes GAP-03 / approves P-03 (Boss, direct, 2026-12-18, in Developer session, relayed by Developer; final Boss words: «موافق، بلّغهم»)**
- Boss's words: «عادي نجيبه والمستخدم يعدل، بس بدل ما المستخدم يدخل كل شوية، وفي نفس اليوم، نجيبه مرة واحدة للمستخدم» and «مش في اليوم بس… لو سعر المستخدم قريب من السعر الي جبناه نسيبه، لو الفرق كبير نحدث».
- **Target release: v1.1.0** (Boss, Q-10, in PM chat: "بص اكتب تحت ال version مثلا V1.1.0"). Not in v1.0.0.
- AC1 Source: ExchangeRate-API, `https://open.er-api.com/v6/latest/USD` (free, no key, updates every 24 h). Store full precision (e.g. KWD ≈ 0.307, not 0.31).
- AC2 Attribution (source licence): a visible line, AR "أسعار السوق من ExchangeRate-API" / EN "Rates by ExchangeRate-API" (UI/UX wording). The source name is a small grey link to the provider's site (`target="_blank" rel="noopener"`, name inside `<bdi>`). A link is navigation on click only, not a request → no conflict with NFR-01. Developer to confirm on the provider's terms page whether the link is required.
- AC3 Timing: fetch only when ≥ 6 hours have passed since the last successful fetch (not tied to the calendar day); reopening the app before 6 h → no new request.
- AC4 Derivation per corridor: USD→From = `usdFrom`, USD→To = `usdTo`, Direct = `usdTo ÷ usdFrom`. Example (rates fetched 2026-12-18): Saudi → Egypt → USD→SAR 3.75, USD→EGP 54.16, Direct 14.443.
- AC5 Merge rule (Boss, Q-12, 2026-12-18: "Never, just alert"), per rate field: (a) empty or still-default value → filled with the market value, with a small chip AR "سعر سوق تقريبي" / EN "Approx. market rate"; the chip disappears as soon as the user types in the field. (b) A rate the user typed is **never** changed by the app. (c) Under a user-typed rate the current market value is shown as a reference: AR "السوق: 14.44" / EN "Market: 14.44" (same decimals as the field, number inside `<bdi>`). A field shows either the chip or the reference line, never both. (d) Gap % = |user − market| ÷ market, computed on unrounded values. Gap ≤ 3% → reference line only (AR "السوق: 14.44" / EN "Market: 14.44"). Gap > 3% → the same single line grows to hold both: AR "السوق: 14.44 · سعرك بعيد عنه بـ 5%" / EN "Market: 14.44 · Your rate is 5% off" — middle dot `·` (a period after a number jumps sides in RTL), % as a whole number, info icon shown only in this case, normal grey text, no red/gold, `aria-live="polite"` (not `role="alert"`). Always one line under the field (keeps the page scroll-free at 1024×768). (Final wording BA + UI/UX, 2026-12-18.) (e) No "رجّع سعري / Use my rate" button and no "Market rate changed from … to …" line — nothing is ever overwritten. (Q-11 rule void.)
- AC6 Hint line under the rates: AR "دي أسعار السوق. اكتب سعر بنكك عشان النتيجة تطلع مظبوطة." / EN "These are market rates. Enter your bank's rates for an exact result." (UI/UX wording).
- AC7 Offline / request failure: keep the last saved rates, no error popup, try again on the next open after 6 h.
- AC8 Date line (REQ-04): **BA detail** — show the market data time from the API, not the fetch time, AR "أسعار السوق بتاريخ 18 ديسمبر 2026" / EN "Market rates as of 18 Dec 2026" (UI/UX wording) when the shown rates came from the market; once the user edits a field the REQ-04 "last update" line uses the edit time. A market fill of an empty/default field (AC5a) counts as an update → `updatedAt` changes; user-typed rates are never auto-changed (AC5b).
- **Business note (BA, important):** with pure market rates Direct = usdTo ÷ usdFrom, so Path A and Path B always give the **same** result (A = T × usdFrom ÷ usdTo = B). The tool only shows a "Best" path once the user enters at least one real bank rate. → AC9.
- AC9 (BA detail): when all 3 rates of the corridor are untouched market values, show no "Best" badge (BR-04 already); instead of the normal tie text show a title AR "بأسعار السوق، الطريقين زي بعض" / EN "At market rates, both routes cost the same" and a small line AR "اكتب أسعار بنكك عشان تعرف الأوفر" / EN "Enter your bank's rates to see which is cheaper" (UI/UX wording).
- No open questions for REQ-13.

**REQ-12 First-run sample expenses — fixes GAP-06 (Boss, direct, 2026-12-18: "Arabic examples in EGP")**
- Rule: on a first visit (nothing saved, no old data to migrate) the list starts with 2 Arabic sample items in the To-country currency.
- AC1 (corrected 2026-12-18, Tester TC-SEED-02): the first visit is always Arabic (REQ-01 AC1; browser language is not read), so the samples are always "مصاريف المدرسة" 50,000 and "الإيجار" 30,000. Switching to EN later does NOT rename them (AC4) — they are user data like any other item.
- AC2: expense currency on first visit = To currency (EGP for the default Saudi → Egypt), i.e. Minimize mode (BR-01).
- AC3: with the default rates (13 / 3.75 / 50) the first screen shows: pay 6,000.00 SAR via USD, saves 153.85 SAR (2.5%) (§5 worked example).
- AC4: after the first visit the samples are normal user data: editable, deletable, saved (REQ-09), and not translated when the language changes (REQ-01 AC4).
- AC5: returning users and migrated old data (REQ-11 AC3) keep their own expenses — samples never replace saved data.
- Note: switching the expense currency only relabels amounts (no conversion) — this is correct behaviour, not a defect: the user states which currency their amounts are in.

**REQ-11 Rename the app in code — now to Arjah أرجح (Boss approved P-07, 2026-12-18; target name changed Awfar → Arjah by Boss, P-08, in PM chat: «دلوقتي في v1.0.0»)**
- AC1 (in v1.0.0): every user-visible text says Arjah / أرجح — page `<title>` fixed "Arjah أرجح" in both languages (does not change with the UI language), UI header shows the new Arjah logo (P-08), `manifest.json` `name` / `short_name` say Arjah, shared image (REQ-06) uses the Arjah logo + new slogan. No "Awfar" / "أوفر" brand text, and no "Remit Balance" / "Reverse Remittance Planner", left anywhere the user can see. Not changed: `localStorage` keys (Boss). The GitHub repo itself was renamed to `wfq-moh/Arjah`. `package.json` `name` is not user-visible: stays `awfar` (BA detail) unless the PM says otherwise.
- AC2: `localStorage` keys may keep the `remittance-` prefix, or be migrated — either way a returning user keeps their saved data (REQ-09). The v1.0.0 storage key `awfar:v1` stays as is after the Arjah rename (Boss: keys unchanged), so no data is lost.
- AC3 Migration of old data (Boss approved the Developer's approach, 2026-12-18: "موافق على طريقته"):
  - Old rates from the `remittance-*` keys always go to the Saudi Arabia → Egypt corridor (the old app always meant SAR/EGP/USD, whatever corridor was selected).
  - The corridor the user had selected is restored as is; if it is not Saudi → Egypt, it starts with empty rates + the REQ-03 message.
  - If the user had changed the rates, their `updatedAt` is `null` until the first edit.
  - The old `remittance-*` keys are left untouched (not deleted).

## 5. Business rules
- **BR-01 Modes.** Input = From-currency → "Maximize": result in To-currency, best = higher received. Input = To-currency → "Minimize": result in From-currency, best = lower paid. Input = USD → result in To-currency, maximize.
- **BR-02 Path A (Direct):** `result = total × rate(input→result)`.
- **BR-03 Path B (USD bridge):** `result = total × rate(input→USD) × rate(USD→result)`.
- **BR-04 Best path:** only when both results > 0 and differ by > 0.01; savings = |A − B|; % = savings ÷ max(A, B).
- **BR-04a Rounding & display (BA detail, 2026-12-18, Tester O-03/O-04):** money always 2 decimals (`6,000.00`). Percentage shows up to 2 decimals with trailing zeros dropped (`2.5%`, `12%`, `0.25%`); if a Best path exists but the % rounds below 0.01 → show `<0.01%` (e.g. 0.03 on 13,333.33). Breakdown: each item rounded on its own; the TOTAL row shows the unrounded total rounded once (same number as the result card and shared image), so it may differ from the sum of rounded items by ±0.01 — no note shown. Example: 3,846.15 + 2,307.69 = 6,153.84, TOTAL shows 6,153.85.
- **BR-05 Expense validation:** name not empty, amount > 0.
- **BR-05a Editing an existing item to an invalid amount (BA detail, 2026-12-18, Developer question via PM):** the edit is kept in the field (no snapping back while typing) and the item shows its error; an item whose amount is not > 0 is **excluded** from the total and all results until fixed; in the breakdown that item shows "—"; while any item is invalid the Share button is disabled (like REQ-06 AC4) with the hint AR "صحّح المصاريف الأول" / EN "Fix the expenses first" (same pattern as "صحّح الأسعار الأول"). If every item is invalid → total = 0 → REQ-03 AC4 ("—" + add-expense hint).
- **BR-06 Country uniqueness:** From ≠ To (auto-swap).
- **Worked example (defaults, Minimize):** need 80,000 EGP. A = 80,000 ÷ 13 = **6,153.85 SAR**. B = 80,000 ÷ 50 × 3.75 = **6,000 SAR** → B best, saves **153.85 SAR (2.5%)**.

## 6. Known gaps / defects (found 2026-12-18)
- **GAP-01 (critical):** Rates exist only for SAR/EGP/USD; every other pair silently returns 1 → wrong results for UAE, Kuwait, Jordan. → covered by approved REQ-10 (not built yet).
- **GAP-02:** No transfer fees/commissions in the comparison — can flip which path is cheaper.
- **GAP-03:** Rates are manual; no live rates. → covered by approved REQ-13 (release v1 or next: Q-10).
- **GAP-04:** Reversed corridor (Egypt → Saudi) reuses Saudi-side rates and keeps "SAR to EGP" labels. → covered by approved REQ-08 AC4 (labels follow currencies) + REQ-09 AC3 (rates per corridor) + REQ-10 (same general formula for all 20 pairs, reverse included). BA reading, 2026-12-18 (Tester O-02); not new scope.
- **GAP-05:** Input = USD → both paths identical; comparison meaningless. → NOT in v1 (P-04 still a proposal). Expected v1 behaviour: both paths show the same number, no "Best" badge, no savings banner (BR-04). (Tester O-05, 2026-12-18; Boss decided directly: "Leave it for later" — next version.)
- **GAP-06:** Default expenses (50,000 / 30,000) look like EGP but show as SAR on first run; switching currency relabels amounts without converting. → covered by approved REQ-12 (relabel-without-conversion accepted as correct).
- **GAP-07:** Rate = 0 → Infinity; no guard. → covered by approved REQ-03 (not built yet).
- **GAP-08:** Dead code (`bankNames` / bank-name editing); single-device storage, no history.

## 7. Out of scope (until the Boss decides otherwise)
- Sending, receiving or holding money, payments, transfer execution — permanently out of scope: the product is a calculation tool (see §2).
- Bank integration, user accounts, backend (until the Boss decides otherwise).

## 8. Proposed (NOT approved — Boss to decide)
- ~~P-01~~ APPROVED 2026-12-18 → REQ-10 (all 5 countries).
- P-02 Add fees (fixed + %) per path.
- ~~P-03~~ APPROVED 2026-12-18 → REQ-13 (market rates, v1.1.0).
- P-04 (deferred to next version by the Boss, 2026-12-18) Fix USD-input logic (GAP-05) — e.g. a real second route when expenses are in USD. (GAP-04 part now covered by REQ-08/09/10.)
- P-05 Monthly history of calculations/rates.
- ~~P-08~~ CLOSED 2026-12-18 — carry the Arjah name into the rest:
  - Logo: DECIDED 2026-12-18 — Boss (in UI/UX chat, «لا غير اللوجو للاسم الجديد انما الرمز سيبه», relayed by UI/UX): the wordmark becomes "أرجح" / "Arjah"; the symbol (the equals mark, gold shorter lower line) stays. Files: `workspace\uiux\assets\arjah-logo-*.svg` (not in the repo yet).
  - App code: DECIDED — Boss (in PM chat, «دلوقتي في v1.0.0», relayed by PM): Arjah in all user-visible text, logo and manifest, in v1.0.0 → REQ-11 AC1. Repo name and `localStorage` keys stay.
  - Slogan: DECIDED — Boss (in PM chat, «اعرف الأرجح», relayed by PM): AR "قبل ما تحوّل، اعرف الأرجح"; EN unchanged.
  - Repo: DONE — the Boss renamed the GitHub repo to `wfq-moh/Arjah` (relayed by PM; verified by BA, old URL redirects). Skill folder names `remit-balance-*` are team housekeeping, not scope.
- ~~P-07~~ APPROVED 2026-12-18 → REQ-11 (rename in code — first Awfar, then Arjah per P-08).
- ~~P-06~~ APPROVED 2026-12-18 — Boss confirmed directly (in PM chat): "أيوه الاختبارات جزء من الشغل" → part of the same build: formulas in their own file + unit tests for BR-02/03/04 + a `test` script in `package.json`.
- Delivery (Boss, 2026-12-18): REQ-01 → REQ-12 in one go, not phased (REQ-12 added 2026-12-18). P-06 tests included (see above). Still open as proposals: P-02 fees (GAP-02), P-04 (GAP-05, deferred to next version), P-05 history.

## 9. Open questions for the Boss
- ~~Q-01~~ ANSWERED 2026-12-18 — Boss: all 5 countries in v1 (REQ-10).
- ~~Q-02~~ ANSWERED 2026-12-18 — Boss: leave branch `codex/analyze-react-code-and-state-management` on GitHub as is; not used, never merged.
- ~~Q-03~~ ANSWERED 2026-12-18 — Boss: skills folder moves inside the repo, as its own step, after confirming skills still load from the new place.
- ~~Q-04~~ ANSWERED 2026-12-18 — Boss: update date = last time a rate was edited (REQ-04).
- ~~Q-05~~ ANSWERED 2026-12-18 — Boss: dark mode follows the device theme by default (REQ-05).
- ~~Q-06~~ ANSWERED 2026-12-18 — Boss: shared image shows totals only, no expense names (REQ-06 AC6).
- ~~Q-09~~ ANSWERED 2026-12-18 — BA + UI/UX (PM delegated as a detail): custom rates with no date show "آخر تحديث للأسعار: مش معروف" / "Rates last updated: unknown" instead of hiding the line (REQ-04 AC5).
- ~~Q-10~~ ANSWERED 2026-12-18 — Boss (in PM chat): REQ-13 goes in **v1.1.0**; current release is **v1.0.0**.
- ~~Q-11~~ ANSWERED 2026-12-18 — Boss (in Developer chat, «آه، زي ترشيحك», relayed by Developer): a restored rate stays until the source publishes new data (`time_last_update` changes), then the 3% rule applies again (REQ-13 AC5). BA recommendation "never again" not taken. Void if Q-12 = "never overwrite". → VOID 2026-12-18 by Q-12 (user rates are never overwritten, so there is nothing to restore).
- ~~Q-12~~ ANSWERED 2026-12-18 — Boss (direct, "Never, just alert"): user-typed rates are never overwritten; market value shown as reference + soft alert when > 3% away (REQ-13 AC5). Original question: REQ-13 AC5 (raised by PM, BA agrees it is a real risk): should the app auto-replace a rate the user typed when it is > 3% from market? Risk: real bank rates often differ from the market mid-rate by more than 3%, and replacing them with market values makes Path A = Path B (AC9) — the tool would erase the very difference it is meant to show. PM proposal: market values fill only empty/default fields, marked "سعر السوق، تقريبي"; a rate the user typed is never changed, the market value is shown next to it as a reference. If the Boss picks this, Q-11 is void. BA + PM middle ground (recommended): never overwrite a user-typed rate; show the market value next to it as a reference, and when the gap is > 3% show a soft alert (e.g. "سعرك بعيد عن السوق بـ 5% — اتأكد إنه لسه سعر بنكك") so a stale rate from yesterday is still caught (the Boss's original concern) without erasing a real bank rate.
- ~~Q-07~~ ANSWERED 2026-12-18 — Boss: yes, card country linked to From/To (REQ-08 AC6).
- ~~Q-08~~ ANSWERED 2026-12-18 — Boss: yes, rates saved per corridor (REQ-09 AC3).

## 10. Decisions log (scope)
- 2026-12-18 — Boss: scope is kept in this skill, not in a BRD.
- 2026-12-18 — Boss (relayed by PM): the product is a calculation tool that finds the cheapest currency/route to convert through; it is NOT a money-transfer app. Updated §2 and §7; scope → v0.2.
- 2026-12-18 — Boss (relayed by PM): brand name is **Awfar** (أوفر), spelled exactly `Awfar`. Chosen only; trademark/domain not checked; code rename pending (P-07). Scope → v0.3.
- 2026-12-18 — Boss: GitHub repo renamed to `https://github.com/wfq-moh/Awfar` (was `Reverse-currency-calculator`). Project folder still `02. Remit Balance`.
- 2026-12-18 — Boss (in Awfar UI/UX session, relayed by PM): UI is bilingual, Arabic default + `EN` toggle (REQ-01); Western digits like 1,234 in both languages (REQ-02); 4 features enter scope: zero-rate message closing GAP-07 (REQ-03), last rates update date (REQ-04), dark mode (REQ-05), share result as image (REQ-06). Identity: logo direction A "يساوي الأوفر", slogan "قبل ما تحوّل، اعرف الأوفر" / "Know the cheaper route before you convert", approved design files → `docs/design/` via PR after Boss OK (meanwhile `workspace\uiux\`); colours/fonts undecided. Scope → v0.4.
- 2026-12-18 — Boss (in Awfar UI/UX session, "أعتمد أ", after a 100% team vote for A; relayed by PM): colours option A — green `#0B7A63`, gold `#F4B740` (savings only), ink `#0F1F1C`, paper `#F7F6F2`, light green `#E3F2EC`; fonts `Readex Pro` (headings) + `IBM Plex Sans Arabic` (body); gold never as text on white; load only used font weights. Scope → v0.5.
- 2026-12-18 — Boss (direct, in Awfar BA session): Exchange Rates — show the country flag instead of its name (REQ-07); bank name and country editable, currency follows the country (REQ-08); settings and last rates remembered between visits (REQ-09). Assumptions Q-07/Q-08 pending. Scope → v0.6.
- 2026-12-18 — Boss (direct, "Approve both"): Q-07 — rates-card country linked to the From/To selectors; Q-08 — rates saved per corridor. Scope → v0.7.
- 2026-12-18 — Boss (direct, "Yes, all 5"): Q-01 — all 5 countries (Egypt, Saudi Arabia, UAE, Kuwait, Jordan) must work in v1 → REQ-10, closes GAP-01; P-01 approved. Scope → v0.8.
- 2026-12-18 — BA (details within approved REQs, asked by UI/UX via PM on UI spec v1.0): REQ-02 AC3 convert Arabic-Indic/Persian digits; REQ-03 AC4 no expenses → "—"; REQ-06 AC5 share disabled with no expenses; REQ-04 AC3 Arabic text confirmed. No new scope. Scope → v0.9.
- 2026-12-18 — Boss (in PM chat, relayed by PM; all on team recommendations): Q-02 leave the codex branch, never merge; Q-03 move skills folder into the repo as a separate step after confirming they still load; Q-04/Q-05/Q-06 assumptions confirmed as final ACs; P-07 approved → REQ-11; delivery: REQ-01 → REQ-11 all together, not phased. Scope → v1.0.
- 2026-12-18 — Boss (in UI/UX chat, chose option "نضيف مكتبة flag-icons كلها"; relayed by UI/UX): flags come from the `flag-icons` npm package (MIT, SVG), not a CDN → REQ-07 AC2a. Scope → v1.1.
- 2026-12-18 — PM (interpreting Boss's "do all phases at once", whose phase 1 included tests): P-06 approved as part of the same build (formulas file + unit tests + `test` script). Scope → v1.2.
- 2026-12-18 — Boss (direct, in PM chat, relayed by PM): "أيوه الاختبارات جزء من الشغل" — P-06 source updated from PM interpretation to direct Boss confirmation.
- 2026-12-18 — BA (Tester questions via PM): O-02 reverse pairs use the same general formula; GAP-04 covered by REQ-08/09/10 (no new scope). O-03/O-04 → BR-04a rounding & % display. O-05 GAP-05 stays out of v1 (identical results, no Best) — Boss informed via PM. Scope → v1.3.
- 2026-12-18 — Boss (in Developer session, relayed by PM): "لا متثبتش ال flag-icons" — flags become 5 inline SVGs in the code (no package, no internet; Egypt emblem and Saudi script simplified) → REQ-07 AC2a updated; AC2 (images, not emoji) unchanged. Boss also approved `npm install` of the existing dependencies only. Scope → v1.4.
- 2026-12-18 — Wording clarification (PM, agreed by UI/UX + Developer; same Boss goal, no decision change, no version bump): REQ-07 AC2a "inline SVG" → "local SVG files inside the app (`src/assets/flags/`, `<img>`), no package/CDN/external requests".
- 2026-12-18 — BA detail (from Tester TC-FLAG-06, no version bump): REQ-07 AC4 — flags never mirrored in RTL.
- 2026-12-18 — Boss (direct, "Leave it for later"): GAP-05 / P-04 (USD expenses give identical routes) stays out of v1, deferred to the next version. No scope change to v1.
- 2026-12-18 — BA detail (Tester question via PM, no version bump): REQ-11 AC1 — page title fixed "Awfar أوفر" in both languages, not switched per UI language.
- 2026-12-18 — Boss (in PM chat, "موافق على طريقته", relayed by PM): old-data migration per the Developer's approach → REQ-11 AC3 (old rates → Saudi → Egypt; selected corridor restored, empty if not Saudi → Egypt; changed rates get `updatedAt = null`; old keys kept). Raised Q-09 on the "Default rates" text for migrated custom rates. Scope → v1.5.
- 2026-12-18 — BA detail (Developer question via PM, inside BR-05, no new scope): BR-05a — invalid edited item excluded from totals until fixed, shows "—" in breakdown, Share disabled meanwhile; edit not reverted while typing (option B, not option C).
- 2026-12-18 — BA + UI/UX (Q-09, delegated by PM as a detail): REQ-04 AC5 — custom rates with no date show "آخر تحديث للأسعار: مش معروف" / "Rates last updated: unknown"; line never hidden. Scope → v1.6.
- 2026-12-18 — BA detail (Tester BUG-05 via PM, no version bump): REQ-04 AC6 — empty never-used corridor shows no date line; AC5 "unknown" only for existing non-default rates without a date.
- 2026-12-18 — Boss (direct, "Arabic examples in EGP"; raised by UI/UX design review): GAP-06 → REQ-12 — first-run samples "مصاريف المدرسة" 50,000 / "الإيجار" 30,000 in the UI language and To currency (EGP); relabel-without-conversion accepted as correct (BA). Build now covers REQ-01 → REQ-12. Scope → v1.7.
- 2026-12-18 — BA correction (Tester TC-SEED-02, no version bump): REQ-12 AC1 — first visit is always Arabic (REQ-01 AC1), so samples are always Arabic; the earlier "English UI → School Fees / Rent" line was a BA error and is removed; switching to EN does not rename samples (AC4).
- 2026-12-18 — Boss (in PM chat, "آه، نزّلهم", relayed by PM): fonts bundled as local woff2 (OFL) instead of Google Fonts; app makes no external requests → §2 Font delivery + NFR-01. Scope → v1.8.
- 2026-12-18 — Boss (direct, in Developer session, «موافق، بلّغهم», relayed by Developer): REQ-13 market rates from ExchangeRate-API every ≥ 6 h, ±3% merge rule, restore button, offline fallback, attribution; NFR-01 AC5 exception for that one request. Closes GAP-03, P-03 approved. BA added AC8/AC9 (date = API data time; market-only rates make both paths equal). Open: Q-10 release, Q-11 restore rule. Scope → v1.9.
- 2026-12-18 — Boss (in PM chat, "بص اكتب تحت ال version مثلا V1.1.0", relayed by PM): Q-10 — current release is v1.0.0 (REQ-01 → REQ-12 + NFR-01, zero outside requests); REQ-13 + NFR-01 AC5 move to v1.1.0. Added §4.0 Releases. Q-11, Q-12 (with BA+PM middle-ground recommendation) still open. Scope doc numbering switched to rev N to avoid confusion with app versions (v1.9 = rev 19). Scope → rev 20.
- 2026-12-18 — Boss (in Developer chat, «آه، زي ترشيحك», relayed by Developer): Q-11 — after "رجّع سعري" the rate is held until the source data time changes, then the 3% rule applies again → REQ-13 AC5. Q-12 still open. Scope → rev 21.
- 2026-12-18 — Boss (direct, "Never, just alert"; BA + PM recommendation): Q-12 — the app never overwrites a user-typed rate; market fills only empty/default fields ("سعر السوق، تقريبي"), shows the market value next to user rates, soft alert when > 3% away. "رجّع سعري" button and "changed from … to …" line removed; Q-11 rule void. Scope → rev 22.
- 2026-12-18 — Boss (direct, in BA session): project name changes from Awfar to **Arjah** (أرجح). Only the name for now — logo, slogan, code, repo and everything else stay as is (P-08). Team sessions rename themselves (BA → "Arjah BA"). Scope → rev 23.
- 2026-12-18 — Boss (in UI/UX chat, «لا غير اللوجو للاسم الجديد انما الرمز سيبه», relayed by UI/UX): P-08 logo — wordmark changes to أرجح / Arjah, equals symbol kept. Slogan, code, repo still open. Scope → rev 24.
- 2026-12-18 — Boss (in PM chat, relayed by PM): P-08 — app name in code: «دلوقتي في v1.0.0» → Arjah in all user-visible text, logo and manifest in v1.0.0 (REQ-11 AC1 rewritten; repo name and localStorage keys unchanged). Slogan: «اعرف الأرجح» → AR "قبل ما تحوّل، اعرف الأرجح", EN unchanged. P-08 left open: repo name only. Scope → rev 25.
- 2026-12-18 — PM (relayed): Arjah rename committed as `b3ed0c6` on `feature/awfar-v1` and pushed; the Boss renamed the GitHub repo to `wfq-moh/Arjah` (old URL redirects). BA verified both with `git ls-remote`. P-08 closed. Also REQ-06 AC3 share file name `arjah-result-YYYY-MM-DD.png` and REQ-11 AC2 key `awfar:v1` kept (UI/UX detail). Scope → rev 26.
- 2026-12-19 — Boss (in UI/UX chat, «موافق، ابعته» and «لا متختبرش ارفع ع طول», relayed by PM): new Egypt flag (REQ-07) — commit `ffffd3e` pushed to `feature/awfar-v1` without a test run. `main` now at `65deb57` (PR #4). Boss: «خلاص انا خلصت كل شئ» — end of day. Open items: none as questions; proposals P-02, P-05 open, P-04 deferred; v1.1.0 (REQ-13) not started; Q-03 (move skills into repo) approved, not done. Scope → rev 27.
- 2026-12-19 — PM (relayed, verified by BA with git): the Boss merged PR #4 and PR #5; `main` at `65deb57` contains `ffffd3e`; content identical to `feature/awfar-v1`. v1.0.0 status → Merged. Scope → rev 28.

## 11. Maintenance
- Every scope change: update §4–§8, bump the scope rev in the status line (rev N, not v-numbers — those are app releases), log it in §10 with date and reason.
