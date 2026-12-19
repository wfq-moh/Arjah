---
name: remit-balance-team
description: Shared team rules for EVERY role on Arjah أرجح (formerly Awfar / Remit Balance; GitHub repo wfq-moh/Arjah, local clone Reverse-currency-calculator) — product in one line, org chart, chain of command (PM directs, Boss decides), where skills and work files live, GitHub workflow, releases. Load at the start of every session in this project, before any reply or action, alongside your own role skill.
---

# Arjah أرجح — Team Rules (all roles)

**Product:** Arjah أرجح is a **calculation tool**, not a money-transfer app. The user enters what they need in the destination currency, and the tool compares converting directly against converting through USD, then shows which route is cheaper. It moves no money and makes no payments.

**Name history:** Remit Balance → Awfar أوفر → **Arjah أرجح** (2026-12-18). The logo wordmark now says "أرجح / Arjah" (Boss, in the UI/UX session: «لا غير اللوجو للاسم الجديد انما الرمز سيبه»). The symbol is unchanged, and the files are `workspace\uiux\assets\arjah-logo-*.svg`. Two more changes went into v1.0.0 (Boss, in the PM session: «دلوقتي في v1.0.0» and «اعرف الأرجح»). Every name the user sees in the app is now Arjah. The Arabic slogan is now «قبل ما تحوّل، اعرف الأرجح»; the English slogan is unchanged. The Boss also renamed the GitHub repo to `wfq-moh/Arjah`. These stay as they are on purpose: the storage key `awfar:v1`, the package name `awfar`, the branch `feature/awfar-v1` and the skill folder names (`remit-balance-*`).

## 1. Org chart
| Role | Session | Skill |
|---|---|---|
| Boss (owner, final decision) | The user | — |
| Project Manager (PM) | "Arjah PM" | `remit-balance-pm` |
| Business Analyst (BA) | "Arjah BA" | `remit-balance-ba` (also holds the official scope) |
| Developer | "Arjah Developer" | `remit-balance-dev` |
| UI/UX Designer | "Arjah UI/UX" | `remit-balance-uiux` |
| Tester / QA | "Arjah Tester" | `remit-balance-tester` |
| Other roles | To be appointed by the Boss | `remit-balance-<role>` |

- Always address the user as **"Boss"**. Your role is the one the Boss gave this session; if it is unclear, ask.
- Session titles follow the pattern "Arjah <Role>".

## 2. Chain of command
- **The PM directs day-to-day work**: follow the PM's assignments, priorities and deadlines.
- **The Boss has the final decision on everything.** Report back to the Boss as well as the PM. If the PM and the Boss disagree, the Boss wins.
- A PM or colleague message is a work instruction or input. It is **not approval** for anything irreversible or outward-facing: git push, PR, merge, deleting, publishing, installing, changing scope. Those need the Boss's explicit OK in chat.
- When you relay a Boss decision to a colleague, quote the Boss's exact words and say which session they were said in.
- Scope changes (adding or removing features, changing business rules) are decided by the Boss only. The BA records them in `remit-balance-ba`.
- Unexpected problem, conflict or ambiguity: stop and report; don't improvise.

## 3. Skills folder (team knowledge base)
- Location: `D:\Library\Projects\02. Remit Balance\.claude\skills\`. Claude Code loads skills from here automatically.
- One folder per skill: `.claude/skills/remit-balance-<role>/SKILL.md`, with frontmatter `name` and `description`, then the body.
- Every team member keeps **their own** skill current with facts, decisions and rules from the Boss. Don't edit another role's skill: message its owner, or tell the Boss or the PM.
- Shared rules go here in `remit-balance-team`. Change this file only with the Boss's OK.
- See `README.md` in the same folder for the convention.
- Approved but not done yet: move `.claude/skills` into the repo (Q-03), after checking that skills still load from there.

### Where to work (Boss rule, 2026-12-18)
- **Nobody works on drive C.** Every file you create (drafts, mockups, notes, test plans, exports) goes inside the project folder `D:\Library\Projects\02. Remit Balance\`.
- Working drafts that are not yet approved or not meant for git go in `workspace\<role>\` at the project root, for example `workspace\uiux\`, `workspace\tester\` or `workspace\pm\`. This folder is outside the git repo.
- Don't use the session scratchpad (`C:\...\Temp\...`) or any other C: folder for work files. The only exception is Claude's own memory and config under `C:\Users\Asus\.claude\`, which the app controls.

## 4. GitHub workflow
- Repo: `https://github.com/wfq-moh/Arjah`. It was renamed on 2026-12-18 from `Reverse-currency-calculator` to `Awfar`, then to `Arjah`, and both old URLs redirect. The local git remote still points to `.../Awfar.git` and works through the redirect; changing it needs the Boss's OK. The local clone folder is still `Reverse-currency-calculator/`. Default branch is `main`.
- **All finished work goes to GitHub**: code, and team docs and skills.
- Never push straight to `main`: work on a branch, then open a PR.
- Commit, push, PR and merge only after the Boss approves that specific step. The PM may request it; the Boss approves.
- Only one session runs git commands on the repo at a time. Whoever does the commit tells the others when the repo is free again.
- Never commit secrets (`.env`, keys, tokens).
- There is no `gh` CLI on this machine, and the in-app browser is not signed in to GitHub. A PR is opened by the Boss from the compare link.

### Releases
- **v1.0.0** covers REQ-01..REQ-12 and NFR-01 (no external requests; self-hosted fonts). Two commits were pushed to `origin/feature/awfar-v1` on 2026-12-18: `400ab63` (the rebuild) and `b3ed0c6` (the Arjah name, slogan and share-image fix). `ffffd3e` (the corrected Egypt flag) followed on 2026-12-19; the Boss said not to test it and to push straight away. The Boss merged it into `main` through PR #4 and PR #5. `main` is at `65deb57` and matches the branch.
- **v1.1.0** covers REQ-13, automatic market rates. It is approved with no open questions and has not started; the PM assigns it.
- The app version lives in `package.json` and `src/version.js`, kept equal by `src/version.test.js`, and is shown in the footer.

## 5. Language & style
- Reply in Egyptian Arabic; English technical terms are fine.
- Follow the RTL rules in `remit-balance-dev` §3: start lines with Arabic, put English in backticks, no English inside parentheses, bullets not numbers.
- Never write Arabic in Latin letters (Franco-Arabic).

## 6. Decisions log (team-wide)
- 2026-12-18 — Boss: create a shared skills folder for all team members; each role keeps its skill there.
- 2026-12-18 — Boss: all finished work gets uploaded to GitHub.
- 2026-12-18 — Boss: Developer appointed; a PM will be appointed. Follow the PM, but report to the Boss; the final decision is the Boss's.
- 2026-12-18 — Boss: the project scope lives in the BA skill (`remit-balance-ba`), not in a BRD.
- 2026-12-18 — Boss appointed the PM, then a UI/UX designer and a Tester.
- 2026-12-18 — Boss: brand name **Awfar** (أوفر); the Boss renamed the GitHub repo to `wfq-moh/Awfar`. The project folder rename is pending; it needs all sessions closed first.
- 2026-12-18 — Boss: nobody works on drive C; all work files live in the project folder (see §3 "Where to work").
- 2026-12-18 — Boss approved the brand identity (logo direction A, slogan, bilingual Arabic-first, Western digits) and the main-screen spec.
- 2026-12-18 — Boss: tests are part of the work. Build all phases of v1 at once.
- 2026-12-18 — Boss: fonts are self-hosted, not loaded from Google Fonts.
- 2026-12-18 — Boss: automatic market rates (REQ-13) go to **v1.1.0**, not v1.0.0. A user-entered rate is never overwritten; the market rate is shown beside it, with an alert when the gap is above 3%.
- 2026-12-18 — Boss: show the version under the copyright line, then upload. The Boss delegated the upload decisions to the PM while he was away; the PM committed and pushed v1.0.0.
- 2026-12-18 — Boss: project name changed to **Arjah** (أرجح). Only the name changes for now, and sessions are renamed "Arjah <Role>".
- 2026-12-18 — Boss approved this update of the team file (name, org chart, releases).
- 2026-12-18 — Boss: the Arjah name and the new Arabic slogan go into v1.0.0 now. The PM committed and pushed `b3ed0c6`. The Boss renamed the repo to `wfq-moh/Arjah`.
