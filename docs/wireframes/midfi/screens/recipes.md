# Screen: Recipes — mid-fi

**Lo-fi source:** `../../lofi/recipes-mobile.txt`, `../../lofi/recipes-desktop.txt`
**FRs:** FR-010

## Mobile layout

1. Top bar: Back · "Recipes".
2. Search input with search icon.
3. S1 Built-in: "Sourdough OG", detail "A Bread · B +einkorn · C +AP", "761 g / loaf", Open.
4. S2 Saved: rows with name, type, last edited, overflow menu (...), Open.
5. Buttons: "+ New sourdough recipe", "+ New general recipe".
6. Bottom nav: Recipes current.

## Desktop layout

Navbar (Recipes active) · search + "+ New recipe" · table: Name · Type · Base · Last edited · Actions (Open, Rename, Delete).

## States

- empty: "No saved recipes yet. Save a recipe from the calculator to find it here." + new recipe button.
- delete confirm dialog: "Delete '<name>'? This can't be undone." Cancel · Delete (destructive); initial focus on Cancel.
- error: unreadable saved recipe → banner with "Open Sourdough OG" / "Back to recipes".
- success: toast after rename/delete.
- Built-in Sourdough OG cannot be renamed or deleted.

## Accessibility

- Overflow menu is a button with `aria-haspopup="menu"`; menu keyboard: ↑/↓, Esc.
- Search results count announced politely.
