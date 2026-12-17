# Layout Guidelines: Baking Calculator · v2

**Stage:** 5 of 6 (/hifi) · **Date:** Dec 17, 2026 · **Revision:** v2 (Mobbin-informed) · Builds on `../wireframes/midfi/screens/*.md` and Luis's Stage 3 layout decisions.

## Breakpoints

| Name | Range | Structure |
|------|-------|-----------|
| Mobile | 360–767 px | Single column, 20 px gutters, top bar 52 px, bottom nav 56 px, pinned scaled-grams summary bar (~84 px) above the bottom nav |
| Tablet | 768–1023 px | Single column, max content width 640 px centered, same pinned bar behavior |
| Desktop | ≥ 1024 px | Top navbar 60 px; two columns: inputs ~42% / results ~58%, separated by a vertical hairline with 32 px padding on each side; content max-width 1200 px centered |

## Mobile structure (Calculator)
1. Top bar: logo + title, Settings. No bottom border; the page reads as one surface.
2. Mode tabs (Sourdough | General): underline tabs with a 2 px accent underline on the active tab.
3. **Recipe header (editorial):** micro-label "RECIPE" over the recipe name in Newsreader serif (32 px) with a ▾ picker affordance; "Save" as a quiet underlined text action on the right. A hairline closes the header.
4. Flour option: tactile 3-up segmented control (A / B / C) on a muted track; the selected thumb is raised with an accent ring.
5. **Scale row (compact):** "Loaves" with the factor caption, the pill stepper, then "or [761 g]" target dough, all on one hairline-divided row.
6. S3 Ingredients: hairline rows "name — grams · %". The grams are 21 px tabular; % is the ingredient's own share of total flour (**Water 246 g · 56.0%**). Total dough. "Edit recipe / blend".
7. S4 Ratios & controls: starter-basis toggle, **true hydration 70.6%** in accent, salt, starter, blend breakdown, Adjust ratios.
8. Save as new recipe.
9. Bottom padding = summary bar + bottom nav + safe area (~150 px), so the pinned bar never covers content or focus.
**Pinned:** scaled-grams summary bar. It shows the micro-label "TOTAL DOUGH · ×1.00 · TRUE HYDRATION 70.6%", the total at 34 px, and the per-ingredient grams on one line. Bottom nav below it, with an accent dot under the current item.

The compact recipe header and scale row let all ingredient rows (Water → Total dough) sit above the pinned bar on a 390 × 844 phone.

## Desktop structure (Calculator)
- Left: recipe select styled as a serif title (Newsreader 30 px, hairline underline), flour option, scale, and inline recipe editing (water, salt, starter, starter hydration, base loaves, flours, blend shares) as underline inputs on hairline rows.
- Right: **results hero** with total dough at 64 px ("1,522 g" for Opt C × 2 loaves; "3,044 g" for Opt B × 4) and true hydration at 40 px in accent. A 1 px foreground rule closes the hero. Below it: the S3 results table (Ingredient · Grams · Baker's %) and S4 ratios & controls.
- Footer actions: Reset · Save · Save as new, above a top hairline.

## Spacing and rhythm
- No in-page cards on app screens. Sections are separated by 1 px hairlines with 14–18 px vertical padding (mobile) and 18–22 px (desktop).
- Ingredient rows: ≥ 44 px tall. List rows (recipes): ≥ 52 px.
- Numeric columns are right-aligned with tabular figures; units are smaller and in secondary text.
- Gallery panels (the documentation chrome around component specimens) keep a light border; that border is not part of the app UI.

## Surfaces and depth
- Page: `--background`. Sections: same surface, divided by `--hairline`.
- Raised only where tactile: selected segmented thumb and stepper buttons (`shadow-thumb`).
- Floating: menus (`shadow-md`), sheets (radius 24 top), dialogs (radius 20), toasts (pill). The pinned bar uses a top hairline and no shadow.
- Dark mode: separate floating layers by surface lightness (bg #141210 → card #1C1917 → muted #292524) plus hairlines.

## Overlays
- Mobile: bottom sheets for Adjust ratios and Settings; full screen for Edit recipe. Sheet titles use the serif.
- Desktop: right side panel for Adjust ratios; dialogs for blend shares, Settings and delete confirmation.

## Content rules
- Grams are shown whole by default (Settings: 1 decimal); percentages to 1 decimal.
- Every percentage has a visible or accessible basis label. The Water row shows its own share (56.0%); true hydration (70.6%) appears in the hero/ratio summary and the pinned bar.
- Long recipe names truncate with an ellipsis; the full name is in the tooltip/accessible name.
