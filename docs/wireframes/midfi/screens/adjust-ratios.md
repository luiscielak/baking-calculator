# Screen: Adjust ratios — mid-fi

**Lo-fi source:** `../../lofi/adjust-ratios-mobile.txt`, `../../lofi/adjust-ratios-desktop.txt`
**FRs:** FR-006, FR-011

## Mobile layout (bottom sheet)

1. Header: "Adjust ratios" + close.
2. S1 Ratios: steppers for True hydration (%), Salt (%), Starter (inoculation) (%); basis switch "Include starter".
3. S2 Keep constant: radio "Total dough weight (761 g)" (default) · "Loaf count (1 loaf)".
4. S3 Preview: table Before · After; changed rows marked "•".
5. Footer: Reset · Apply (primary).

## Desktop layout (right side panel)

Two columns inside the panel: ratios + keep constant on the left, preview on the right; footer Reset · Apply.

## Preview values (Opt A, hydration 70.6% → 75.0%, hold 761 g)

| | Before | After |
|---|--------|-------|
| Water | 246 g | 259 g • |
| Sea salt | 12 g | 12 g |
| Starter | 128 g | 125 g • |
| Bread flour | 375 g | 366 g • |
| Total dough | 761 g | 761 g |

## States

- default; changed (marker); error (e.g. hydration ≤ 0 → "Hydration must be above 0%.", preview "—", Apply disabled); success (Apply closes sheet, calculator shows changed markers, toast optional).

## Accessibility

- Focus trap; Esc discards; focus returns to the ratio row / Adjust ratios button that opened it.
- Preview updates announced politely.
