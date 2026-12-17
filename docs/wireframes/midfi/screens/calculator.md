# Screen: Calculator (Sourdough mode) — mid-fi

**Lo-fi source:** `../../lofi/calculator-mobile.txt`, `../../lofi/calculator-desktop.txt`
**FRs:** FR-001, FR-003, FR-004, FR-005, FR-006 (entry), FR-010 (save), FR-012 (units)
**Layout decisions applied (Luis, Stage 3 review):**
1. Mobile: **pinned bottom scaled-grams summary bar** stays visible while scrolling.
2. Desktop: **inline recipe editing** on the calculator; mobile: **dedicated Edit recipe screen**.
3. **Hybrid S3/S4:** S3 ingredient rows show a subtle inline % beside grams; S4 stays as a compact ratio/controls card below.

## Mobile layout (390 px)

Top to bottom:
1. **Top bar** (56 px): logo icon + "Baking Calculator"; Settings icon button (44×44) at right.
2. **Mode tabs**: Sourdough | General (segmented control).
3. **Card S1 Recipe**: recipe Select ("Sourdough OG") + Save (secondary); "Flour option" as a compact 3-up segmented radio group (A Bread · B Bread + einkorn · C Bread + AP + einkorn) so S3 ingredient rows stay visible above the pinned summary bar. Desktop keeps the vertical radio list.
4. **Card S2 Scale**: Stepper "Loaves" (− 1 +), "or target dough" Number Input (761 g), caption "Factor ×1.00".
5. **Card S3 Ingredients** (hybrid): header "Ingredients" + unit "(g)"; rows:
   - Water — **246 g** · 56.0%
   - Sea salt — **12 g** · 2.7%
   - Starter (100% hydration) — **128 g** · 29.2%
   - Bread flour — **375 g** · 85.4%
   - Divider; Total dough **761 g**
   - Button "Edit recipe / blend" (outline) → Edit recipe screen.
   - Inline % = each ingredient's own baker's % of total flour (439 g). See open question on the water row.
6. **Card S4 Ratios & controls** (compact): basis Switch "Include starter" (on) + caption "of total flour incl. starter" + [?]; rows: True hydration 70.6% · Salt 2.7% · Starter (inoculation) 29.2% (caption "flour from starter 14.6%"); "Flour blend" breakdown: Bread 85.4%, Starter flour (rye) 14.6%; Button "Adjust ratios".
7. **Button** "Save as new recipe" (secondary).
8. Bottom padding so content clears the pinned bar and nav.

**Pinned:**
- **Scaled-grams summary bar** (64 px), fixed above bottom nav: "Total dough **761 g**" · chips "Water 246 · Salt 12 · Starter 128 · Flour 375" · "×1.00" · expand chevron.
- **Bottom nav** (56 px): Recipes · Calculator (current) · General.

## Desktop layout (≥ 1024 px)

- **Navbar:** logo + name · mode tabs · Recipes · Settings.
- **Left column (inputs, ~44%):**
  - S1 Recipe + flour option radios.
  - S2 Scale (stepper + target dough + factor).
  - S5 Recipe ingredients (base, 1 loaf), inline editing: Water, Sea salt, Starter, Starter hydration, Base loaves, Flour rows with remove, "+ Add flour", "Edit blend shares".
- **Right column (results, ~56%):**
  - S3 Ingredients table: Ingredient · Grams · Baker's % (the hybrid inline % becomes the Baker's % column). Example shown: Opt B, 4 loaves → Water 984 g · 56.0%, Sea salt 48 g · 2.7%, Starter 512 g · 29.2%, Bread flour 960 g · 54.7%, Einkorn 540 g · 30.7%, Total dough 3,044 g.
  - S4 Ratios & controls card: basis toggle, true hydration, salt, starter, blend breakdown, "Adjust ratios".
- **Footer actions:** Reset to recipe · Save · Save as new recipe.
- No pinned bar on desktop: results column stays visible beside inputs.

## Flour option values (Sourdough OG, 1 loaf)

| Option | Flours | Total dough | True hydration | Salt | Starter |
|--------|--------|-------------|----------------|------|---------|
| A | 375 g bread | 761 g | 70.6% | 2.7% | 29.2% |
| B | 240 g bread + 135 g einkorn | 761 g | 70.6% | 2.7% | 29.2% |
| C | 155 g bread + 110 g AP + 110 g einkorn | 761 g | 70.6% | 2.7% | 29.2% |

Blend shares of total flour (439 g): A bread 85.4% + starter rye 14.6%; B bread 54.7%, einkorn 30.7%, starter rye 14.6%; C bread 35.3%, AP 25.1%, einkorn 25.1%, starter rye 14.6%.

## States

- **Default:** Sourdough OG, Opt A, 1 loaf, basis incl. starter.
- **Hover/focus:** per component specs.
- **Scaled:** loaf count or target dough changes grams and summary bar; ratios unchanged.
- **Changed ratios:** adjusted rows show "•" marker in S3/S4 and summary bar chips.
- **Basis off:** water row % becomes 65.6% (246/375) if inline % follows hydration basis for water; S4 caption "added flour only".
- **Loading:** skeleton cards on app start/restore.
- **Error:** invalid scale input → inline error; S3 values, S4 values, and summary bar show "—".
- **Empty:** new sourdough recipe → empty state with "Add ingredients".
- **Success:** toast "Saved '<name>'" after saving.

## Accessibility

- Results regions `aria-live="polite"`.
- Inline % has accessible text, e.g. "Water, 246 grams, 56.0 percent of total flour".
- Summary bar `role="status"`; does not trap focus; expand control is a button.
- Flour option radios are a single tab stop with arrow-key selection.
- Focus order: see `../components.md`.
