# Baking Calculator prototype

Stage 6 clickable prototype. Client-side calculation only. Recipes and settings persist in `localStorage` under the key `bc-v1`.

## Setup

```bash
npm install
npm run dev
```

Open http://localhost:3000.

| Script | What it does |
| --- | --- |
| `npm run dev` | Next.js dev server |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run test:calc` | Node tests for the formula (`src/lib/calc.check.ts`) |
| `npm run build` | Production build |

Stack: Next.js App Router, TypeScript, Tailwind CSS v4, shadcn/ui (base-nova, `@base-ui/react`). Newsreader (recipe titles, screen headings, dialogs, recipe list titles) and Geist with `tabular-nums` (controls and live numbers) load through `next/font/google`.

## Routes

| Route | Screen |
| --- | --- |
| `/` | Sourdough calculator. Desktop edits the recipe inline. Mobile shows the scaled list, a pinned grams bar, and a link to Edit recipe. |
| `/edit` | Mobile edit recipe. Cancel restores the session from when the page opened. Done returns to `/` when the recipe is valid. |
| `/general` | General recipe mode. Scale by yield, target total weight, or a limiting ingredient. Flour? turns on baker's percentages. |
| `/recipes` | Saved recipes. Open, save as new, rename, duplicate, delete with a confirmation dialog. |

Settings, Adjust ratios, blend shares, save-as, and delete/rename are overlays, not routes.

The shell hides the top bar on mobile for `/edit` and `/recipes`. The pinned summary sits above the bottom nav on mobile `/` and `/general`.

## Components

| File | Role |
| --- | --- |
| `src/components/shell.tsx` | Skip link, header, mode tabs, bottom nav, toast, settings, loading skeleton |
| `src/components/sourdough-view.tsx` | Sourdough calculator, hero numerals, ingredient list, ratio block, summary bar, save dialog |
| `src/components/recipe-fields.tsx` | Inline and page recipe editors, blend-share dialog |
| `src/components/adjust-ratios.tsx` | Hydration, salt, and starter sheet with hold-dough / hold-loaves and a before/after preview |
| `src/components/general-view.tsx` | General recipe editor and scaled table |
| `src/components/recipes-view.tsx` | Library, search, rename, duplicate, delete |
| `src/components/controls.tsx` | Underline inputs, stepper, switch, tabs, flour options, choice groups |
| `src/components/overlay.tsx` | Dialog, sheet, and side panel with focus trap |
| `src/components/ui/button.tsx` | shadcn/Base UI button, extended with the accent variant and 44 px pills |
| `src/lib/calc.ts` | Pure formula |
| `src/lib/format.ts` | Display rounding, ounces, factors |
| `src/lib/store.ts` | `useSyncExternalStore` state and `localStorage` |
| `src/lib/recipes.ts` | Sourdough OG and the example cookie recipe |

Other controls (dialogs, the switch, underline inputs) are purpose-built to the hi-fi spec using the same tokens. The button is the scaffold shadcn component.

## Behavior notes

- Sourdough OG opens on flour option A, 1 loaf: 375 g bread, 246 g water, 12 g sea salt, 128 g starter at 100% hydration, 761 g dough, 70.6% true hydration, 2.7% salt, 29.2% starter. Water's row shows 56.0% of total flour.
- Option C is 155 g bread + 110 g AP + 110 g einkorn.
- Loaf stepper and target dough weight share one scale lock. Editing loaves derives the target weight. Editing the target derives the loaf count.
- Include starter off uses added flour only: hydration 65.6%, salt 3.2%, starter 34.1%.
- Invalid or empty numbers block the results and show `—`. They are not written into the recipe.
- Built-in Sourdough OG cannot be renamed or deleted. Save on a built-in recipe asks for a name and stores a copy.
- Appearance is System, Light, or Dark. A boot script reads `bc-v1` before paint. The default is System.
- The first load shows a short "Loading recipe…" skeleton so the loading state is visible, then restores `localStorage`.

## Known gaps

- No accounts, cloud sync, starter planner, volume units, or print layout.
- Option B einkorn is 135 / 439 = 30.75%, which displays as 30.8% with standard half-up rounding. The PRD table lists 30.7% from a largest-remainder pass. The prototype follows the approved screenshot's independent rounding (option C bread 35.3%, AP 25.1%, einkorn 25.1%, rye 14.6%).
- Ounces are display-only (`1 oz = 28.349523125 g`). Retyping a rounded ounce can shift the stored grams.
- After a ratio edit that holds dough weight, the rounded ingredient lines can sum 1 g away from the held total. The total row shows the held weight.
- The app works offline in the browser after the first load. It is not a static export.
- Changing "Include starter by default" also flips the basis on the recipe currently open.
- Opening another recipe replaces the current session. Unsaved edits on the previous recipe are discarded. The session itself is stored in `localStorage`.
