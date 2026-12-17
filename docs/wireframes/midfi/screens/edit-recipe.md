# Screen: Edit recipe / blend — mid-fi

**Lo-fi source:** `../../lofi/edit-recipe-mobile.txt`, `../../lofi/edit-recipe-desktop.txt`
**FRs:** FR-002, FR-007, FR-011
**Layout decision:** mobile uses this dedicated screen; desktop edits recipe fields inline on the calculator (S5) and opens a blend panel for shares.

## Mobile layout

1. Top bar: Back (<) · "Edit recipe" · Done.
2. Card S1 Basics: Name (text input), Base loaves (number input).
3. Card S2 Dough: Water (g), Sea salt (g), Starter (g), Starter hydration (%).
4. Card S3 Flour blend: each flour row = name, grams input, "share of added flour" % input (linked); "+ Add flour"; total added flour (375 g for Opt C: 155 + 110 + 110).
5. Footer: Cancel · Done (primary).
6. No pinned summary bar on this screen (editing base values); a compact "Base total" line shows total dough.

## Desktop layout

- Recipe fields inline in calculator left column (S5).
- "Edit blend shares" opens a dialog/panel: table Flour · Grams · Share of added flour · Share of total (incl. starter, read-only); totals row; Cancel · Apply.

## Opt C blend example

| Flour | Grams | Share of added | Share of total flour (439 g) |
|-------|-------|----------------|------------------------------|
| Bread flour | 155 g | 41.3% | 35.3% |
| AP flour | 110 g | 29.3% | 25.1% |
| Einkorn | 110 g | 29.3% | 25.1% |
| Starter flour (rye, read-only) | 64 g | — | 14.6% |

## States

- default, hover, focus on every input.
- error: negative grams ("Flour can't be negative."), empty ("Enter an amount."), total flour 0 ("Add at least one flour above 0 g."); Done disabled.
- success: Done returns to calculator with updated rows.
- loading: n/a (local).

## Accessibility

- Each input has a visible label; share and grams inputs announce flour name.
- Errors linked with `aria-describedby`; first invalid field focused on failed Done.
