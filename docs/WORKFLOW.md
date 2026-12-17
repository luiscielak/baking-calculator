# Workflow: Baking Calculator

- **Mode:** Greenfield product (new app, no existing codebase).
- **artifact_root:** `/workspace/projects/baking-calculator/docs`
- **Stage order:** design-then-build: scaffold → /prd → /lofi → /midfi → /hifi → /ui-proto
- **Design system:** none named; later stages use sub-skill defaults (Tailwind + shadcn/ui).
- **Review policy:** pause for Luis's review between stages unless he asks for a full piped pass.

## Stage status

| # | Stage | Skill | Output (under artifact_root) | Status |
|---|-------|-------|------------------------------|--------|
| 1 | scaffold | ai-product-design-new-project | folder tree, `WORKFLOW.md`, `DESIGN-BRIEF.md`, `app/` | Done (Dec 17, 2026) |
| 2 | /prd | ai-product-design-prd | `PRD.md` | **Approved** by Luis (Dec 17, 2026). Decisions: Opt C normalized to 375 g / 761 g; true hydration incl. starter is default; MVP scope kept as drafted |
| 3 | /lofi | ai-product-design-lofi | `wireframes/lofi/` | **Approved** by Luis (Dec 17, 2026). Layout decisions: pinned mobile scaled-grams bar; desktop inline editing + mobile Edit recipe screen; hybrid S3 inline % + S4 ratio card |
| 4 | /midfi | ai-product-design-midfi | `wireframes/midfi/` | **Approved** by Luis (Dec 17, 2026). Decisions: Water row % = its own share of total flour (56.0%), true hydration 70.6% in S4 + pinned bar; light + dark mode; minimalist neutral palette with one warm accent |
| 5 | /hifi | ai-product-design-hifi | `ui-design/` | **Approved** (Dec 17, 2026). v2 visual system (Newsreader + Geist, warm neutrals, crust-amber accent, light and dark) is the source for the prototype |
| 6 | /ui-proto | ai-product-design-ui-proto | repository root + `prototype/README.md` | **Done** (Dec 17, 2026). Next.js app at the repo root. See `README-proto.md` |

## Stage 5 v2: Mobbin-informed visual refinement (Dec 17, 2026)

Luis's direction: "for the visual system look into mobbin for modern sleek interfaces, that are typography forward, minimal and delightful." Then: "i like the new york time cook app too. we also dont have to be too literal about looking fro 'cooking' apps. we can look at other verticals for inspriations"

- Research: Mobbin screens from NYT Cooking (iOS + web) and from other verticals: Wealthfront, Ladder, Open, WHOOP, Cal AI, Mercury, Linear, Wise, N26, Monarch, Square, Plausible. References and takeaways are listed in `ui-design/theme.md`.
- Changes: editorial pairing of Newsreader serif (recipe titles, headings) with Geist tabular numerals; hero numerals (desktop total dough 64 px, true hydration 40 px in accent; pinned total 34 px); app sections use hairlines instead of boxed cards; tactile segmented flour control with an accent ring on the selected thumb; pill stepper; underline tabs and underline inputs; compact mobile recipe header and scale row.
- Locked decisions kept: Water row 246 g · 56.0%; true hydration 70.6% in the ratio summary and pinned bar; Opt C = 375 g / 761 g; pinned mobile grams bar; desktop inline editing; light + dark.
- Contrast re-verified by script in light and dark, including a rendered text-node audit (`color-roles.md`).
- v1 files backed up to `/workspace/projects/baking-calculator/stage5-v1-backup/`.
- Status: **Approved**. The light and dark hi-fi previews in `ui-design/` are the visual source for Stage 6.

## Stage 6: clickable prototype (Dec 17, 2026)

- The Next.js app lives at the repository root (`src/app`, `src/components`, `src/lib`) so it can be published from that root.
- It implements the sourdough calculator, edit recipe, adjust ratios, general mode, saved recipes, and settings, with System / Light / Dark.
- Formula checks: `npm run test:calc`. Setup and gaps: `README-proto.md`. Pointer: `docs/prototype/README.md`.
- Status: **Done**.

## Handoffs

- scaffold → /prd: `DESIGN-BRIEF.md` holds the goal and the Sourdough OG seed recipe verbatim; /prd reads it.
- /prd → /lofi: `PRD.md` defines FR-001…FR-012, user stories, and flows; /lofi must give every FR a screen and show empty/loading/error states.
- /lofi → /midfi: `wireframes/lofi/` has 7 screens × mobile/desktop plus `legend.md` (symbols, FR traceability, flows, states); /midfi starts after Luis approves lo-fi.
- /midfi → /hifi: `wireframes/midfi/` has `tokens.md`, `components.md`, `screens/*.md`, `ui.html` (+ preview PNGs); /hifi starts after Luis approves mid-fi.
- /hifi → /ui-proto: `ui-design/` has `theme.md`, `color-roles.md`, `layout-guidelines.md`, `accessibility-checklist.md`, `component-gallery.html`, `mobile-ui-design.html` (+ light/dark preview PNGs); /ui-proto starts after Luis approves hi-fi.

## Scope boundary

This design pass produces documents, wireframes, a visual kit, and a clickable prototype with client-side calculation only. It does **not** ship live auth, accounts, cloud storage/sync, databases, public APIs, payments, or deployment unless Luis explicitly extends scope.
