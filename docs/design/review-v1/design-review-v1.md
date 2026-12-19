# Awfar v1 — Design review against UI spec v1.0 + identity v1.0

- Date: 2026-12-18 · Reviewer: UI/UX Designer
- Build: `feature/awfar-v1` (uncommitted working tree), `npm start` on localhost:3000, built-in browser pane
- Screenshots: this folder (`01`…`16`)

## Must fix before release

| # | Area | Found | Spec says | Screenshot |
|---|---|---|---|---|
| M1 | Result card — invalid rate (state د) | Headline "صحّح الأسعار عشان نحسب" is **green**, card has the normal neutral border. Green = "good" in our identity, so an error reads as success. | `.verdict.err`: surface background, **2px danger border** (`#C0392B` light / `#F07A6B` dark), ink text — headline must not be brand green. | `08` |
| M2 | Result card — best path (states أ/ب) | Card is **tint background + green border + dark text**. | Main verdict card is **solid brand green `#0B7A63` with white text** (the strongest element on the screen). Either fix, or the Boss accepts the tint look as a spec change. | `01` `02` `05` |

## Can wait (improvements)

| # | Area | Found | Suggestion | Screenshot |
|---|---|---|---|---|
| W1 | Tablet 768–1023 | The two bank cards are stacked. | Spec: side by side on tablet. | `14` |
| W2 | Share image | Content ends at ~80% of the 1350px height; bottom ~20% is empty. | Spread the sections or add a footer line (app name + slogan) at the bottom. | `11` `12` |
| W3 | Saudi flag (my asset) | At 28×20 the green flag with white lines looks close to the Awfar icon next to it in the top bar. | I redraw `sa.svg` with a bolder script shape and clearer sword; Developer swaps the file. | `06` `15` |
| W4 | Accessibility | Both pencil buttons have the same label "عدّل اسم البنك". | Add the role: "عدّل اسم بنك الإرسال" / "عدّل اسم بنك الاستلام" (EN: "Edit sending bank name" / "Edit receiving bank name"). | — |
| W5 | Country bottom sheet (mobile) | No title in the sheet. | Add "اختار الدولة" / "Choose country" at the top of the sheet. | `16` |
| W6 | Top bar EN | "ع" sits a little lower than the moon icon. | Align vertically (line-height / flex centre). | `03` `04` |
| W7 | EN slogan | "Know the cheaper route before you convert" has no final full stop. | Identity v1.0 has the full stop; add it. | — |
| W8 | First run (GAP-06, outside the spec) | Default expenses "School Fees" / "Rent" in English and in SAR, even in the Arabic UI. | First impression of the app; needs a decision (BA/Boss) whether to change defaults before release. | `01` |

## Checked and OK
- Layout: mobile (one column, result first), desktop (two columns 7:5, result sticky on the end side).
- Arabic RTL / English LTR mirroring; numbers and currency codes isolated; Western digits; date format "18 ديسمبر 2026، 9:29 م".
- Light and dark themes, all colours per identity tokens; logo in the top bar.
- Fonts: Readex Pro 500/700 + IBM Plex Sans Arabic 400/500/600 only (checked in code/CSS; the pane blocks Google Fonts, so the rendered font was not checked visually).
- Result card: equal (ج) and empty (هـ) states correct; invalid-rate disables share with "صحّح الأسعار الأول".
- Rate cards: flags as images (no emoji), country picker (popover on tablet/desktop, bottom sheet on mobile), `1 X = [n] Y` fields, zero-rate error with red border and message.
- Last-update line: default text, date after an edit, kept after reload.
- Arabic-Indic digits typed into an amount convert to Western digits (`٨٠٠٠` → `8000`).
- Comparison: "الأوفر" badge, "إزاي اتحسبت؟" formulas with ÷ for inverted rates, "—" + "محتاج سعر صحيح" for a bad rate.
- Share image: 1080×1350, current language + theme, no expense names, file name `awfar-result-YYYY-MM-DD.png`.
- Copy: all strings in `i18n.js` match the spec copy deck. New strings added to the spec copy deck today: "أضف مصروف الأول", "صحّح المصاريف الأول" (BR-05a), share-failed message, "آخر تحديث للأسعار: مش معروف" (REQ-04 AC5), share-image labels.

## Not checked
- Fonts rendered visually (pane blocks Google Fonts).
- Native share sheet (only the download path was exercised).
- Bank-name edit flow and the breakdown table expanded.
- Real phones / Safari.

---

## Re-review — 2026-12-18 (after Developer fixes)

| # | Result | Notes | Screenshot |
|---|---|---|---|
| M1 | ✅ Fixed | Invalid-rate card: surface background, 2px danger border, ink headline, share disabled. | `19` |
| M2 | ✅ Fixed | Light: solid `#0B7A63`, white text, outline share button. Dark: surface card + `#3CC3A0` route name (as spec §11). | `18` `21` |
| W1 | ✅ Fixed | Bank cards side by side from 768px (checked at 800 and 1280). | `22` `21` |
| W2 | ✅ Fixed | Share image fills the height; divider + small icon + slogan at the bottom. | `20` |
| W3 | ✅ Fixed | New Saudi flag in the app; clearly different from the Awfar icon. | `17` |
| W4 | ✅ Fixed | "عدّل اسم بنك الإرسال" / "عدّل اسم بنك الاستلام" + EN. | — |
| W5 | ✅ Fixed | Mobile sheet has the title "اختار الدولة". | `23` |
| W6 | ⚠️ Done, not confirmed | `line-height:1` applied; can't confirm visually because the pane blocks Google Fonts. | — |
| W7 | ✅ Fixed | EN slogan ends with a full stop. | — |
| W8 | ⏳ Open | With the Boss (first-run default expenses). | — |

### Spec change agreed with the Developer
- Comparison cards stay **stacked on every size** (best first). Side by side on desktop gives ~150–170px per card and large amounts like `1,066,666.67 EGP` overflow. Spec §7 updated.

### New small notes (can wait)
- N1 Share image: in the two path cards, the amount (44px) almost touches the card edges for 7-digit amounts (e.g. `1,040,000.00 EGP`). Shrink the font to fit the card width (measureText) or use ~38px.
- N2 Share image: the slogan appears twice (header and footer). Footer could show only the icon + "أوفر" / "Awfar".

---

## Review of layout v1.1 — 2026-12-18

| Check | Result | Screenshot |
|---|---|---|
| 1280×800, mouse: three columns, no vertical or horizontal scroll (scrollHeight = 800) | ✅ | `24` |
| 1024×768, mouse: three columns, no scroll (scrollHeight = 768) | ✅ | `25` |
| Changing a rate updates the result without anything moving | ✅ | — |
| 800px tablet: two columns per spec | ✅ | `26` |
| Bank cards stacked on every size | ✅ | `24` `26` |
| UI-06 / BUG-02: touch (`pointer: coarse`) — fields, segmented, buttons all 44px; mouse ≥1024 — 38px | ✅ | — |
| REQ-12 first-run "مصاريف المدرسة" / "الإيجار" in EGP, full name visible at 1024 | ✅ | `25` |
| Footer text AR/EN with isolated © year + name | ✅ | `24` |
| Share image N1 (amounts fit the small cards), N2 (footer = icon + name only) | ✅ | `27` |

### Small notes (can wait)
- L1: at 1024–1279 the empty new-expense name field cuts its placeholder from the start ("سم المصروف"). Fix: `text-overflow: ellipsis` on the input, or make "أضف" icon-only (+ with aria-label "أضف") in that range.
- L2: comparison formulas are 11px at 1024–1279. Acceptable as secondary text; don't go smaller than 11px.

### Follow-ups closed — 2026-12-18
- L1 ✅ Empty name field takes the page direction (dir="auto" only after typing) + ellipsis → "اسم المصر…" shows from its start.
- L2 ✅ Formulas 11px at 1024–1279, 12px from 1280; never smaller.
- L3 ✅ 1024–1279 amount fields: width 112px, font 13px, padding left 8px / right 38px. 50,000,000 + KWD fits with 4.7px gap; "مصاريف المدرسة" fully visible; no scroll at 1024×768 (Developer measurements).
- Accepted: an 8-digit amount wraps the comparison formulas to two lines (+17px) — rare case.

### Real fonts check — 2026-12-18
- ✅ Readex Pro 500–700 and IBM Plex Sans Arabic 400/500/600 load locally; no Google links left.
- ✅ 1280×800 and 1024×768 still no scroll (scrollHeight = viewport). "مصاريف المدرسة" fully visible at 1024 (118/118). Screenshots `28` `29`.
- ✅ W6 now confirmed visually: the "ع" button text is centred exactly in its 38×38 box (EN UI). Screenshot `30`.
- L4 ✅ closed: the add-row amount field was picking up the name-field padding rule; fixed so it gets the same code-side padding as the expense rows (field 112px from 1280). "Amount" and "EGP" separated in EN at 1024 (checked visually) and 1280; still no scroll. Using `right` is fine here because amount fields are always dir="ltr".

### Arjah rename check — 2026-12-18
- ✅ Top bar AR "أرجح" / EN "Arjah", icon unchanged; tab title "Arjah أرجح"; 1024×768 no scroll in AR and EN.
- ✅ Share file name already `arjah-result-2026-12-18.png` in the running app.
- ✅ L5 closed (slogan moved to PAD+112, checked visually, screenshot `33`). Was: share image header — the descenders of "ج" and "ح" in "أرجح" (56px) touch the slogan line under it ("تحوّل"). "أوفر" had no descenders, so the old spacing was enough. Fix: move the slogan baseline down ~12px (PAD+100 → PAD+112), or the name up by the same. Screenshots `31` `32`.
