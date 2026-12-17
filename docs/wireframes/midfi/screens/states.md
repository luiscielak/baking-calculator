# Screen states: loading, error, empty — mid-fi

**Lo-fi source:** `../../lofi/states-mobile.txt`, `../../lofi/states-desktop.txt`
**FRs:** FR-011 (+ NFR-006)

## Loading (app start / restore last recipe)
- Skeleton blocks (#F5F5F5) in place of recipe picker, ingredient rows, ratio rows.
- Text "Loading recipe…"; container `aria-busy="true"`.
- Mobile summary bar shows skeleton chips.

## Error: invalid input
- Field: 2 px #B91C1C border, "!" + message below (e.g. "Loaves must be above 0.", "Target dough must be above 0 g.").
- Outputs: S3 grams, inline %, S4 ratios, summary bar all show "—" (never stale values).
- `aria-invalid="true"`, message via `aria-describedby`.

## Error: saved recipe unreadable
- Banner: "! Couldn't load '<name>'. It may be corrupted." Actions: "Open Sourdough OG", "Back to recipes".

## Empty
- New sourdough recipe: "No ingredients yet." + "Add ingredients"; S4 "Enter flour, water, and starter to see ratios."
- New general recipe: "No ingredients yet." + "+ Add ingredient".
- No saved recipes: message + "+ New sourdough recipe".

## Success
- Toast with check icon: "Saved '<name>'", optional Undo.

## Desktop
- Same states within the two-column layout; skeleton mirrors both columns.
