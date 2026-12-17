# Design Brief: Baking Calculator

**Source:** Luis, Dec 17, 2026: "i want a baking calculator that can help me figure out my ratios when i bake my sourdough and other bake good."

## Goal

A baking calculator that helps Luis figure out his ratios when baking sourdough and other baked goods.

## Context for scope

- Equipment: 4 bannetons, 2 loaf pans, and metal dough proofers (also used to proof sourdough when there aren't enough bannetons). Multi-loaf batches (about 1–6 loaves) are practical.
- Starter: often built from 5 g dehydrated rye starter, fed 1:1:1 with water and rye flour until about 130 g of starter is ready per loaf (about a week). If it isn't ripe, he splits it into multiple containers and keeps feeding 1:1:1.
- Sourdough needs: baker's percentages, true total hydration (counting the water and flour in the starter), flour blends, inoculation %, salt %, loaf count / target dough weight.
- Other baked goods: scale a recipe by yield, by target weight, or by a limiting ingredient, plus baker's % for general doughs and batters.

## Seed recipe (verbatim from Luis)

```
Sourdough OG (1 loaf, ~761 g dough)

Ingredients

- 246 g water
- 12 g sea salt
- 128 g active starter (100% hydration)
- Flour (pick one):
  - Opt A: 375 g high-protein / bread flour
  - Opt B: 240 g bread flour + 135 g einkorn
  - Opt C: 150 g bread flour + 110 g AP flour + 110 g einkorn

Method

1. Mix. Dissolve the salt in the water, stir in the starter, then mix in the flour by hand until it forms a shaggy dough. Cover and rest 1–2 hrs.
2. Fold. Scrape onto a clean, unfloured counter (wet fingers if sticky). Fold all 4 sides in and turn it into a tight ball. Put back in the covered bowl.
3. Bulk ferment. Let rise 4–5 hrs at room temp until puffy, domed, and bubbly (about 50–75% bigger).
4. Shape. Gently pull into a rectangle on a clean counter, fold all 4 sides in, flip seam-side down, and rest 5–20 min. Flip seam-side up, stretch gently, roll tightly into a round or batard, and place seam-side up in a well-floured banneton.
5. Proof. Cover and proof 2 hrs at room temp, or overnight in the fridge.
6. Bake. Preheat your oven and Dutch oven to 480°F (250°C). Flip the loaf onto parchment, score it, and load it into the pot. Bake 20 min covered at 480°F, then remove the lid, drop to 425°F (220°C), and bake 15–25 min until deep golden brown.
```

### Quick check on the seed numbers

- Opt A: 246 + 12 + 128 + 375 = **761 g**
- Opt B: 246 + 12 + 128 + 240 + 135 = **761 g**
- Opt C: 246 + 12 + 128 + 150 + 110 + 110 = **756 g** (370 g flour, 5 g less than Opt A/B). The title says "~761 g", so this is kept as written and flagged as an open question in the PRD.
