# Theme: Baking Calculator (Hi-Fi) · v2, Mobbin-informed

**Stage:** 5 of 6 (/hifi), awaiting Luis's review · **Date:** Dec 17, 2026 · **Revision:** v2 (visual refinement)
**Direction (Luis, Stage 4 review):** minimalist neutral palette with **one warm accent** (refined crust-amber / terracotta), **light and dark mode**, tabular numbers, high kitchen readability.
**Direction (Luis, Stage 5 review):** *"for the visual system look into mobbin for modern sleek interfaces, that are typography forward, minimal and delightful."* Then: *"i like the new york time cook app too. we also dont have to be too literal about looking fro 'cooking' apps. we can look at other verticals for inspriations"*
**Design system:** none named. Tokens extend the mid-fi tokens (`../wireframes/midfi/tokens.md`) and map to Tailwind CSS 4 + shadcn/ui CSS variables in `app/src/app/globals.css`. Flat, calm neutrals; the accent is used with restraint.
**v1 backup:** `/workspace/projects/baking-calculator/stage5-v1-backup/`

## Mobbin references

All screens below were found with the Mobbin connector (`search_screens`) on Dec 17, 2026 and inspected visually. Downloaded reference images and contact sheets are in `/workspace/projects/baking-calculator/research-mobbin/`.

### NYT Cooking (Luis's pick)
| Screen | Platform | Mobbin link | What I took from it |
|--------|----------|-------------|---------------------|
| Recipe ingredients list ("Shrimp Tacos") | iOS | https://mobbin.com/screens/fda546f1-b2d1-4554-904c-7a5506fa6c21 | Generous vertical rhythm in the ingredient list, calm off-white page, no boxes around rows |
| Ingredients + Measurement units sheet | iOS | https://mobbin.com/screens/f7bcb23c-7729-4eba-a545-e037526572b6 | Bold serif, letter-spaced section heading "INGREDIENTS"; thick rule as a section break; quiet radio rows in the sheet |
| Recipe page (ingredients / preparation) | Web | https://mobbin.com/screens/fdb3ba5f-ce1b-4eb6-a9c8-103f2c81e110 | Small bold caps column headings, hairline rules, serif ingredient lines, warm red-orange accent used only for logo, links and stars |
| Salads and dressings recipe grid | Web | https://mobbin.com/screens/f7f18f66-4ac7-4c03-a86e-85855c3682c8 | Serif recipe titles on a paper-like background; lots of whitespace between items |

### Other verticals (cross-vertical inspiration)
| App | Vertical | Screen | Mobbin link | What I took from it |
|-----|----------|--------|-------------|---------------------|
| Wealthfront | Finance | Transfer amount ("How much would you like to transfer?") | https://mobbin.com/screens/ffb6a291-db7f-4662-94ab-4923a620285c | One question, one huge numeral, airy numeric keypad, single accent CTA |
| Ladder | Fitness | Quick Calc (350 Calories) | https://mobbin.com/screens/c362be5a-2856-405b-a03f-ca26fe23dd47 | Big centered result numeral with a small unit caption under it; soft rounded keys on dark |
| Ladder | Fitness | Ingredients list | https://mobbin.com/screens/9f389d1f-8562-489a-a2d9-3e02785a298f | Ingredient rows with quantity + calories as secondary text, hairline separation |
| Open | Health tracker | Lifetime summary stats | https://mobbin.com/screens/4b007651-1507-4c44-9f28-ca99172b0723 | Grid of large numbers with tiny tracked caps labels ("LIFETIME SUMMARY") |
| WHOOP | Fitness | Strength trainer / total volume load | https://mobbin.com/screens/cc6f5d47-4cb4-4c58-b49d-fbfac86abde4 | "25 lb" hero stat, segmented period control, hairline record rows |
| Cal AI | Nutrition | Home dashboard macros | https://mobbin.com/screens/d9fc5e8b-1b52-4fd1-a408-2ee7d538a744 | "30g / 50g / 0mg" numerals with small labels; soft, tactile rounded surfaces |
| Cal AI | Nutrition | Servings picker | https://mobbin.com/screens/0bb5e65b-0ef0-4100-a9ee-3d4357231e30 | Large "2" numeral framed by − / + controls |
| Mercury | Banking | Dashboard | https://mobbin.com/screens/f7740c28-3995-422a-bc34-d10f4bc8c483 | Quiet sidebar, hairline tables, restrained single accent |
| Linear | Productivity | Issue list | https://mobbin.com/screens/fd1b4d88-f021-49a3-98af-4cd3a87e1d29 | Dense but calm lists, hairline dividers, minimal chrome |
| Wise | Finance | Send amount | https://mobbin.com/screens/fb27f401-1fd6-412f-95a9-72d4e2f044c1 | Large amount entry with currency/unit affordance, simple keypad |
| N26 | Banking | Account balance | https://mobbin.com/screens/4b3a3c49-edd3-4204-a563-8f2b17d118a1 | Balance as the typographic hero above a transaction list |
| Monarch | Finance | Confirm your information (calculator-style form) | https://mobbin.com/screens/daed7470-e77e-4713-b56c-7faa8d265b0e | Clean label/value form rows |
| Square | Commerce | Estimate form | https://mobbin.com/screens/84f13f8a-fd51-4e0b-b151-ad27d420bffa | Right-aligned numeric fields, quiet dividers |
| Plausible Analytics | Analytics | Dashboard metrics + table | https://mobbin.com/screens/731dedd2-b39a-4269-95b8-b644cad077f2 | Metric numbers above a hairline data table |

Searched but not used: Flighty returned no results for the flight-detail query; Things did not appear for the to-do query (Linear Mobile, Muse, Slack, Cursor did, and were not relevant).

## Visual principles translated from the references

1. **Editorial voice + precision numbers.** NYT Cooking pairs a serif editorial voice with small bold caps headings and generous list rhythm. The finance and tracker screens (Wealthfront, Ladder, Open, WHOOP, N26) make one big numeral the hero. So v2 pairs **Newsreader** (serif) for recipe titles and screen headings with **Geist** for UI and every live number, set in tabular figures. "NYT Cooking meets sleek modern utility."
2. **Structure from type and hairlines, not boxes.** NYT Cooking, Mercury and Linear separate content with hairline rules and whitespace instead of nested cards. v2 removes card-inside-card boxes on app screens: sections sit on the page surface, divided by 1 px hairlines and tracked micro-labels.
3. **Hero numerals for the numbers that matter.** Like Wealthfront's amount and WHOOP's "25 lb", the desktop results column opens with total dough at 64 px and true hydration at 40 px in the warm accent. The pinned mobile bar shows the total at 34 px.
4. **Tactile, delightful controls with restrained accent.** Flour options are a soft segmented track with a raised thumb; the thumb gets a 1.5 px accent ring when selected. The loaf stepper is a pill with round thumb buttons that scale slightly on press. Mode tabs are underline tabs with a 2 px accent underline. The accent appears only on selection, focus, true hydration, the active nav dot and the Adjust ratios CTA.

## Typography

| Role | Family | Notes |
|------|--------|-------|
| Editorial display | **Newsreader** (serif), fallback "Source Serif Pro", Georgia, serif | Recipe title (phone 32 px, desktop 30 px), screen headings, dialog/sheet titles, recipe names in lists. Weight 500 |
| UI + numbers | **Geist**, fallback system sans | `font-variant-numeric: tabular-nums` on all numeric output and inputs |
| Mono (optional) | Geist Mono | Not required in UI |

Prototype note: Newsreader is not in the scaffold yet. Stage 6 should load it with `next/font/google` as `--font-serif`.

| Token | Size / line-height | Weight | Use |
|-------|--------------------|--------|-----|
| hero-xl | 64 / 0.95 | 600, −0.04em | Desktop total dough |
| hero-accent | 40 / 0.95 | 600, −0.03em | Desktop true hydration (accent) |
| serif-display | 30–32 / 1.05 | 500 | Recipe title |
| pinned-total | 34 / 1 | 650, −0.03em | Pinned mobile summary total |
| grams | 21–22 / 28 | 550, −0.015em | Ingredient grams (mobile list) |
| table-grams | 19 | 550 | Desktop table grams |
| ratio | 20 / 28 | 550 | Ratio values; key ratio 24 / 650 in accent |
| body | 16 / 24 | 400–500 | Body, inputs, labels |
| secondary | 14 / 20 | 400–500 | Helper and error text |
| caption | 12 / 16 | 500 | Inline %, captions |
| micro-label | 11 / 14 | 600, uppercase, +0.12em | Section labels (RECIPE, INGREDIENTS, RATIOS & CONTROLS) |

## Spacing, radius, elevation

- Spacing: 0, 2, 4, 6, 8, 12, 16, 24, 32 px (4 px base). Sections get 14–18 px vertical padding between hairlines.
- Radius: 6 (small) · 12 (selects, option thumbs) · 16 (segmented track, gallery panels) · 20 (dialogs) · 24 (sheets) · full (buttons, steppers, switches, chips). Buttons are pills in v2.
- Elevation: none on in-page sections. `shadow-thumb` only on the selected segmented thumb and stepper buttons. Menus use `shadow-md`; sheets, dialogs and device frames use `shadow-lg`.

## Color tokens → shadcn variables

The palette is unchanged from v1 except for the hairline role. v2 renames the divider use to `--hairline`.

| shadcn variable | Light | Dark | Role |
|-----------------|-------|------|------|
| `--background` | #FAF9F7 | #141210 | App background (warm paper-like neutral) |
| `--foreground` | #1C1917 | #F5F3F0 | Primary text and numbers |
| `--card`, `--popover` | #FFFFFF | #1C1917 | Sheets, dialogs, menus, gallery panels |
| `--muted`, `--secondary` | #F3F1ED | #292524 | Segmented tracks, stepper track, skeletons |
| `--muted-foreground` | #6B6560 | #A8A29E | Inline %, captions |
| secondary text | #57534E | #C9C3BC | Labels, micro-labels, helper text |
| `--primary` | #1C1917 | #F5F3F0 | Neutral primary buttons |
| `--primary-foreground` | #FAFAF9 | #1C1917 | Text on primary |
| `--brand` (warm accent) | #B45309 | #E8A25A | Selected ring/underline, focus ring, true hydration, active nav dot, accent CTA |
| brand hover | #92400E | #F0B574 | Hover on accent fills |
| brand soft | #FBF1E6 | #3A2A1C | Selected row highlight |
| brand text on soft | #9A4508 | #F0B574 | Selected option subtitle |
| `--hairline` (`--border`) | #E7E3DD | #2E2A27 | Decorative hairline rules and dividers |
| `--input` | #8A837B | #8A837B | Input underlines, control outlines (≥ 3:1) |
| `--ring` | #B45309 | #E8A25A | Focus ring (2 px + 3 px offset) |
| selected thumb | #FFFFFF | #3A3531 | Raised thumb in segmented controls |
| `--destructive` | #B91C1C | #FCA5A5 | Errors |
| success | #166534 | #86EFAC | Saved confirmations |
| warning | #92400E | #FCD34D | Non-blocking warnings |

Note: shadcn's `--accent` is normally a subtle hover surface. Here the warm accent is a brand color, exposed as `--brand`/`--brand-soft`. Record the choice in `README-proto.md` in Stage 6.

## CSS variable starter

```css
:root {
  --background:#FAF9F7; --foreground:#1C1917;
  --card:#FFFFFF; --card-foreground:#1C1917;
  --muted:#F3F1ED; --muted-foreground:#6B6560;
  --primary:#1C1917; --primary-foreground:#FAFAF9;
  --brand:#B45309; --brand-hover:#92400E; --brand-soft:#FBF1E6; --brand-soft-foreground:#9A4508;
  --brand-foreground:#FFFFFF;
  --hairline:#E7E3DD; --border:#E7E3DD; --input:#8A837B; --ring:#B45309;
  --thumb:#FFFFFF;
  --destructive:#B91C1C; --success:#166534; --warning:#92400E;
  --font-serif:"Newsreader", Georgia, serif;
  --radius:0.75rem;
}
.dark {
  --background:#141210; --foreground:#F5F3F0;
  --card:#1C1917; --card-foreground:#F5F3F0;
  --muted:#292524; --muted-foreground:#A8A29E;
  --primary:#F5F3F0; --primary-foreground:#1C1917;
  --brand:#E8A25A; --brand-hover:#F0B574; --brand-soft:#3A2A1C; --brand-soft-foreground:#F0B574;
  --brand-foreground:#1C1917;
  --hairline:#2E2A27; --border:#2E2A27; --input:#8A837B; --ring:#E8A25A;
  --thumb:#3A3531;
  --destructive:#FCA5A5; --success:#86EFAC; --warning:#FCD34D;
}
```

Theme switching: follow `prefers-color-scheme` by default; Settings has an Appearance control (System · Light · Dark) stored locally.

## Component styling notes (v2)

- **Inputs:** underline style. A 1.5 px `--input` underline sits under right-aligned tabular values; on focus it becomes a 2 px accent underline. Text inputs (names, search) stay left-aligned.
- **Buttons:** pill shape. Primary is neutral ink; accent is reserved for Adjust ratios; outline buttons use the `--input` border. Press scales to 0.975.
- **Flour option:** muted track (radius 16) with a raised thumb for the selection, a 1.5 px accent ring, and the subtitle in accent-soft text. Selection is never shown by fill alone.
- **Mode tabs:** text tabs with a 2 px accent underline on the active tab.
- **Stepper:** pill track with round thumb − / + buttons (38–42 px) that scale to 0.92 on press.
- **Rows:** ingredient rows use hairline dividers, 21–22 px grams and a muted inline % (Water 246 g · 56.0%).

## Motion
- 120–180 ms ease-out for hover, selection, sheet open/close; 80 ms press scale.
- Value changes: no counting animation; optional 600 ms accent-soft flash on changed rows.
- Respect `prefers-reduced-motion`: disable flashes, slides and press scaling.
