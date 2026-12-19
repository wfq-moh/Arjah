# Arjah أرجح — Team docs

This folder holds the project's team knowledge and the approved design. The app itself lives in `src/` and `public/`.

## skills/
The six team skills: team rules, PM, BA (the official scope), Developer, UI/UX and Tester.

- This is a **snapshot** of the working copies kept in the project folder at `.claude/skills/`, outside this repo, which is where Claude Code loads them from.
- When a skill changes, the owner updates the working copy and the change is copied here in a PR.
- Moving the working copies into the repo (Q-03) is approved but still pending a check that skills load from there.

## design/
These are the approved design files for v1.0.0. Open the `.html` files in a browser.

| File | What it is |
|---|---|
| `awfar-ui-spec-main-screen-v1.0.html` | Main-screen UI spec and texts table, updated for Arjah |
| `awfar-identity-v1.0.html` | Approved brand identity: colours, fonts, logo direction (it still shows the interim name Awfar) |
| `awfar-layout-v1.1-proposal.html` + `layout-v1.1/` | Approved three-column desktop layout |
| `assets/` | Logo (`arjah-logo-*` is current, `awfar-logo-*` is history), icon, favicons, PNG icons, flags |
| `review-v1/` | Design review of v1 with screenshots |

- File names still say "awfar". The pages link to each other by these names, so the names are kept as they are.
- The HTML design pages load Google Fonts for preview. The app does not: it self-hosts its fonts (NFR-01).
