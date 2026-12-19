# Awfar — logo & icon assets (v1.0, 2026-12-18)

Approved identity: logo direction A "يساوي الأوفر" (Boss, 2026-12-18). Source of truth for colours/sizes: `../awfar-identity-v1.0.html`.
Visual check of every file: `preview.html`.

## Files

| File | Use | Where it goes in the app |
|---|---|---|
| `awfar-icon.svg` | App icon / logo mark, rounded square | Top bar logo (`<img>` or inline), 28–32px |
| `favicon.svg` | Same as `awfar-icon.svg` | `public/favicon.svg` → `<link rel="icon" type="image/svg+xml" href="%PUBLIC_URL%/favicon.svg">` |
| `png/favicon.ico` | 16 + 32 + 48 in one ICO | `public/favicon.ico` (replace CRA default) |
| `png/logo192.png` | PWA icon | `public/logo192.png` (replace CRA default) |
| `png/logo512.png` | PWA / store icon | `public/logo512.png` (replace CRA default) |
| `png/logo512-maskable.png` | Android maskable icon (full-bleed, bars in safe zone) | `public/logo512-maskable.png`, manifest `"purpose": "maskable"` |
| `png/apple-touch-icon.png` | iOS home screen, 180px, full-bleed (iOS rounds it) | `public/apple-touch-icon.png` → `<link rel="apple-touch-icon" href="%PUBLIC_URL%/apple-touch-icon.png">` |
| `awfar-icon-maskable.svg` | Vector source of the maskable icon | Not needed at runtime |
| `awfar-mark-on-light.svg` / `-on-dark.svg` | Mark only, no square (ink or white top bar + gold bar) | Optional: share image, tight spaces |
| `awfar-logo-{ar,en}-on-{light,dark}.svg` | Full lockup (icon + wordmark) | Reference only — see note below |

## Rules
- Colours: green `#0B7A63`, white `#FFFFFF`, gold `#F4B740`, ink `#0F1F1C`. Never recolour, stretch, rotate, shadow or gradient.
- Clear space: 2× the gold bar height on every side. Minimum: icon 16px, lockup 24px tall.
- Direction: Arabic UI → icon on the right of the name; English UI → icon on the left. The mark itself never flips.

## Lockup note (important)
The lockup SVGs use live text in **Readex Pro 700**; inside an `<img>` the font does not load, so they fall back to a system font.
In the app, build the lockup in HTML: `awfar-icon.svg` + the name as text styled with `font-family: 'Readex Pro'; font-weight: 700`. This also gives correct RTL/LTR order for free (flex row with logical direction).
Outlined (path) wordmarks will be delivered before any external/store use.

## manifest.json (suggested)
```json
{
  "short_name": "Awfar",
  "name": "Awfar أوفر",
  "icons": [
    { "src": "favicon.ico", "sizes": "48x48 32x32 16x16", "type": "image/x-icon" },
    { "src": "logo192.png", "type": "image/png", "sizes": "192x192" },
    { "src": "logo512.png", "type": "image/png", "sizes": "512x512" },
    { "src": "logo512-maskable.png", "type": "image/png", "sizes": "512x512", "purpose": "maskable" }
  ],
  "theme_color": "#0B7A63",
  "background_color": "#F7F6F2",
  "display": "standalone"
}
```
`<meta name="theme-color" content="#0B7A63">` in `public/index.html`.

## Flags (`flags/`)
Boss decision: 5 simplified hand-drawn SVGs, no package, no network ("لا متثبتش ال flag-icons").

| File | Country | Notes |
|---|---|---|
| `flags/sa.svg` | Saudi Arabia | Script simplified to a wavy white line + sword line |
| `flags/eg.svg` | Egypt | Eagle simplified to a small gold shape |
| `flags/ae.svg` | UAE | Full geometry |
| `flags/kw.svg` | Kuwait | Full geometry |
| `flags/jo.svg` | Jordan | Full geometry, 7-point star |

- Per REQ-07 AC2a: local files in `src/assets/flags/`, shown with `<img width="28" height="20">` — no package, CDN or external requests.
- `viewBox="0 0 28 20"`, no width/height, shapes and paths only — no `<text>`, fonts or external links (safe inside `<img>`).
- Display 28×20px. Corners and border in CSS: `border-radius:3px; overflow:hidden; box-shadow:0 0 0 1px rgba(15,31,28,.12)` (dark mode: `rgba(232,239,236,.18)`).
- Never mirror in RTL: the hoist side stays on the left.
- Accessibility: `alt` = country name in the UI language; `alt=""` when the wrapping flag button already has the `aria-label`. Plus the tooltip, per the spec.
- Visual check: `flags/preview.html`.
