# Lo-Fi Wireframes: Legend and Index

**Stage:** 3 of 6 (/lofi), awaiting Luis's review · **Date:** Dec 17, 2026
**Inputs:** `../../PRD.md` (Approved, with decisions D1–D3) · **artifact_root:** `/workspace/projects/baking-calculator/docs`

Lo-fi ASCII wireframes for structure and flow only; no visual styling. Mobile frames are 40 characters wide (~390 px), desktop frames 82–98 characters (≥ 1024 px).

## Files

| Screen | Mobile | Desktop | Purpose |
|--------|--------|---------|---------|
| Calculator (Sourdough mode, primary) | `calculator-mobile.txt` | `calculator-desktop.txt` | Pick recipe and flour option, scale, see grams and baker's %, basis toggle |
| Edit recipe / blend | `edit-recipe-mobile.txt` | `edit-recipe-desktop.txt` | Enter recipe in grams, starter hydration, edit flour blend (desktop: recipe fields inline on calculator, blend in a panel) |
| Adjust ratios | `adjust-ratios-mobile.txt` | `adjust-ratios-desktop.txt` | Change hydration, salt %, inoculation with before/after preview |
| General recipe | `general-recipe-mobile.txt` | `general-recipe-desktop.txt` | Scale other baked goods by yield, target weight, or limiting ingredient; baker's % |
| Recipes | `recipes-mobile.txt` | `recipes-desktop.txt` | Built-in and saved recipes: open, rename, duplicate, delete |
| Settings | `settings-mobile.txt` | `settings-desktop.txt` | Units (g/oz), rounding, default baker's % basis |
| States | `states-mobile.txt` | `states-desktop.txt` | Loading, error, and empty states for core interactions |

## Symbols

| Symbol | Meaning |
|--------|---------|
| `+-----+` `\| content \|` | Container, screen, card, or section boundary |
| `[S1]`, `[S2]` … | Section within a screen |
| `[A1]`, `[A2]` … | Annotation, explained below each wireframe |
| `[Button: Label]` | Button or tappable action |
| `[Input: Placeholder]` | Text or number input (numeric keypad on mobile) |
| `[Select: Value  v]` | Dropdown / picker |
| `[x] Label` / `[ ] Label` | Checkbox, checked / unchecked (also used for "mark as flour" and remove) |
| `(o) Label` / `( ) Label` | Radio option, selected / unselected |
| `[-]` `[+]` | Stepper decrease / increase |
| `[*]` | Icon (logo, settings, search), or a marker on a changed value |
| `[?]` | Help / explanation of the baker's % basis |
| `[...]` | Row overflow menu |
| `[<]` Back, `[x]` Close | Navigation controls |
| `[!]` | Inline error or warning (always with text, never color alone) |
| `"—"` | No result shown (invalid input), instead of a stale value |
| `[............]` | Loading skeleton placeholder |
| `->` | Flow direction between screens or steps |
| `(g)`, `%` | Unit labels |

Not used: `[IMG:w×h]`, `(O)` avatar (no images or accounts in this product).

## FR traceability

| FR | Requirement (short) | Screen / section |
|----|---------------------|------------------|
| FR-001 | Sourdough OG with flour options A/B/C (all 761 g) | calculator [S1] flour option radios |
| FR-002 | Sourdough recipe entry in grams, starter hydration, base loaves | edit-recipe [S1][S2]; calculator-desktop [S5] |
| FR-003 | Baker's % on total flour incl. starter | calculator [S4] |
| FR-004 | Basis toggle (default incl. starter, 70.6%; off = 65.6%) | calculator [S4] "Include starter"; settings [S3] |
| FR-005 | Scale by loaf count or target dough weight | calculator [S2] |
| FR-006 | Edit hydration / salt / inoculation, hold dough or loaves | adjust-ratios [S1][S2][S3] |
| FR-007 | Edit flour blends | edit-recipe [S3]; edit-recipe-desktop blend panel |
| FR-008 | General scaling by yield, target weight, limiting ingredient | general-recipe [S3] |
| FR-009 | Baker's % for general recipes | general-recipe [S2] "Flour?" + [S4] |
| FR-010 | Save, rename, open, delete recipes locally | recipes [S1][S2]; calculator [Save] |
| FR-011 | Validation and errors | edit-recipe, adjust-ratios, general-recipe error variants; states |
| FR-012 | g/oz and rounding | settings [S1][S2] |

## User flows

| Flow | Path |
|------|------|
| F1 Read ratios | open app → calculator (Sourdough OG, Opt A) → choose Opt B or C → ingredients and baker's % update |
| F2 Scale a batch | calculator → [S2] loaf stepper or target dough → scaled grams, ratios unchanged |
| F3 Adjust ratios | calculator → tap ratio or [Adjust ratios] → adjust-ratios → preview → [Apply] → calculator |
| F4 Scale other bakes | [General] mode → enter ingredients and base yield → choose scale-by → scaled results + baker's % |
| F5 Save and reuse | calculator / general-recipe → [Save] → recipes → [Open] |
| Edit recipe | calculator → [Edit recipe / blend] → edit-recipe → [Done] |
| Settings | [*] → settings → [Done] |

## States covered

- **Empty:** new sourdough recipe (states-mobile), new general recipe (general-recipe-mobile, states-desktop), no saved recipes (recipes).
- **Loading:** app start / restoring last recipe skeleton (states-mobile, states-desktop).
- **Error:** invalid loaf count, target dough, flour amounts, hydration, limiting ingredient; saved recipe unreadable; delete confirmation.

## Baseline values used (from PRD, after decision D1)

- Sourdough OG, all options: 246 g water, 12 g salt, 128 g starter (100%), 375 g flour, 761 g dough.
  - A: 375 g bread · B: 240 g bread + 135 g einkorn · C: 155 g bread + 110 g AP + 110 g einkorn.
- Ratios: true hydration 70.6% (default basis), added-only 65.6%, salt 2.7%, starter 29.2%, flour from starter 14.6%.
- 4 loaves (Opt B shown on desktop): 984 g water, 48 g salt, 512 g starter, 960 g bread, 540 g einkorn, 3,044 g dough.
- Adjust hydration to 75% holding 761 g dough: 259 g water, 12 g salt, 125 g starter, 366 g bread.
- General recipe example uses placeholder ingredients, not one of Luis's recipes.

## Open layout questions for review

1. Mobile order: Recipe → Scale → Ingredients → Baker's %. Should scaled grams come before scaling controls, or should results be pinned at the bottom?
2. Desktop puts recipe editing inline on the left, while mobile uses a separate Edit recipe screen. OK, or keep one pattern?
3. Still open from the PRD: Q3 inoculation label (lo-fi shows starter % with "flour from starter" beneath) and Q4 loaf range (stepper 1–6, typing allowed).
