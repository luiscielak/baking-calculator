# Screen: General recipe — mid-fi

**Lo-fi source:** `../../lofi/general-recipe-mobile.txt`, `../../lofi/general-recipe-desktop.txt`
**FRs:** FR-008, FR-009, FR-011
Example ingredients are placeholder data, not one of Luis's recipes.

## Mobile layout

1. Top bar + mode tabs (General selected).
2. S1 Recipe: recipe picker, Name, Base yield (number + unit label, e.g. 12 cookies).
3. S2 Ingredients: rows with name, amount (g), "Flour?" checkbox (flour base for baker's %); "+ Add ingredient"; total weight (380 g).
4. S3 Scale by: radio Yield (18 cookies) · Target total weight (g) · Limiting ingredient (Select + amount); Factor ×1.50.
5. S4 Scaled: rows with scaled grams and baker's % when a flour base is marked (Flour 225 g · 100%, Egg 75 g · 33.3%).
6. Save recipe.
7. Pinned summary bar shows scaled total weight + factor.
8. Bottom nav: General current.

## Desktop layout

Two columns: left S1 + S2 entry; right S3 scale-by + S4 scaled table (Ingredient · Scaled · Baker's %). Footer Clear · Save recipe.

## Scaling example (yield 12 → 18, ×1.50)

| Ingredient | Base | Scaled | Baker's % |
|------------|------|--------|-----------|
| Butter | 100 g | 150 g | 66.7% |
| Sugar | 80 g | 120 g | 53.3% |
| Flour (base) | 150 g | 225 g | 100.0% |
| Egg | 50 g | 75 g | 33.3% |
| Total | 380 g | 570 g | |

## States

- empty: "No ingredients yet." + "+ Add ingredient"; scaled area "Add ingredients to see scaled amounts."
- error: limiting amount 0 → "Amount must be above 0."; scaled values "—".
- success: saved toast.

## Accessibility

- "Flour?" checkboxes labeled per ingredient ("Flour base: Flour").
- Scale-by radio reveals its input; hidden inputs are removed from tab order.
