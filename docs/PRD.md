# PRD: Baking Calculator

| | |
|---|---|
| **Product** | Baking Calculator |
| **Stage** | 2 of 6 (/prd), **Approved** by Luis (Dec 17, 2026) with decisions on Opt C, hydration default, and MVP scope |
| **Date** | Dec 17, 2026 |
| **Inputs** | `DESIGN-BRIEF.md` (goal + Sourdough OG seed recipe) |
| **artifact_root** | `/workspace/projects/baking-calculator/docs` |

---

## 1. Overview

**Elevator pitch.** A mobile-first baking calculator that turns any recipe into baker's percentages and back again, so a home baker can read, adjust, and scale sourdough and other baked goods with confidence, from one loaf to a batch of six.

**Problem statement.** When Luis bakes, the ratios that matter are hidden in gram amounts. Sourdough OG lists 246 g water, 128 g starter, and 375 g flour, but the *true* hydration depends on the water and flour inside the starter, and flour-blend options change the mix of flours. Scaling for several loaves, or changing hydration, inoculation, or salt, means redoing the arithmetic by hand, often with floury hands on a phone in the kitchen. For non-sourdough bakes, scaling by yield, by a target weight, or by how much of one ingredient is left is the same chore in a different form. There is no single place that handles both.

## 2. Goals and Non-Goals

**Goals**
- G1. Show the baker's percentages behind any sourdough recipe, including true hydration, salt %, inoculation, and flour-blend split.
- G2. Let the baker scale by loaf count or target dough weight without changing ratios.
- G3. Let the baker change a ratio (hydration, salt, inoculation, blend) and get new gram amounts.
- G4. Scale general recipes (cakes, cookies, batters) by yield, target total weight, or a limiting ingredient, and show their baker's %.
- G5. Work well on a phone in a kitchen: large targets, minimal typing, grams first.

**Non-Goals (this design pass)**
- Accounts, cloud sync, or sharing between devices.
- Fermentation prediction from temperature, timers, or step-by-step bake tracking.
- Nutrition/macro calculation (handled by the macro tracker).
- Recipe discovery or a community recipe database.
- Live backend, auth, or storage beyond what a prototype needs locally.

## 3. Target Users and Personas

**Primary persona: Luis, home sourdough baker (Philadelphia area)**
- Bakes "Sourdough OG" as his go-to loaf; uses flour blends with einkorn.
- Equipment: 4 bannetons, 2 loaf pans, metal dough proofers, so batches of 1–6 loaves are realistic.
- Starter: often built from 5 g dehydrated rye starter with repeated 1:1:1 feedings (water : rye flour) until about 130 g of starter per loaf is ready (about a week); splits into several containers if it isn't ripe.
- Also bakes other goods (e.g. sourdough-discard protein cookies) where yield scaling matters.
- Context of use: phone or tablet on the counter, hands often wet or floury, mid-recipe.

**Secondary persona: general home baker**
- Bakes cakes, cookies, and quick breads from recipes written for a different yield; wants to scale and compare ratios without learning baker's math.

**Stakeholders:** Luis (owner, primary user, reviewer).

## 4. User Stories (INVEST) and Primary Flows

| ID | User story |
|----|------------|
| US-01 | As a baker, I want Sourdough OG preloaded with its three flour options, so I can start from my go-to recipe without typing it in. |
| US-02 | As a baker, I want to enter a recipe in grams (water, salt, starter with its hydration, one or more flours), so the calculator can work out its ratios. |
| US-03 | As a baker, I want to see baker's percentages: true hydration, salt %, starter % / inoculation, and each flour's share, so I understand my ratios. |
| US-04 | As a baker, I want to scale a recipe by loaf count (e.g. 1–6) or by target total dough weight, so I can bake a batch that fits my bannetons, loaf pans, and proofers. |
| US-05 | As a baker, I want to change hydration, salt %, or inoculation and see the new gram amounts, keeping my total dough weight or loaf count. |
| US-06 | As a baker, I want to adjust a flour blend (add/remove flours, change their shares), so I can try new combinations while keeping total flour constant. |
| US-07 | As a baker, I want to choose whether starter water and flour count toward total flour and hydration, so the numbers match the convention I use. |
| US-08 | As a general baker, I want to scale a recipe by yield (e.g. 12 cookies to 18), by target total weight, or by a limiting ingredient (e.g. only 90 g butter left), so every ingredient scales by the same factor. |
| US-09 | As a general baker, I want to see baker's % for any dough or batter (flour = 100%), so I can compare recipes. |
| US-10 | As a baker, I want to save and name recipes on my device, so I can reuse them next bake. |
| US-11 | As a baker, I want clear feedback when an input is missing or invalid, so I never trust a wrong number. |
| US-12 | As a baker, I want to switch between grams and ounces and round to whole grams, so results match my scale and habits. |
| US-13 | *(Post-MVP)* As a baker, I want a starter build planner from 5 g dehydrated rye with 1:1:1 feedings to about 130 g per loaf, so I know how much to feed and keep. |

**Primary flows**
1. **Read ratios:** open app → Sourdough OG loaded → pick flour option A/B/C → see baker's % table and totals.
2. **Scale a batch:** from a recipe → set loaf count or target dough weight → see scaled grams per ingredient and total dough.
3. **Adjust ratios:** from a recipe → edit hydration / salt / inoculation / blend → see recalculated grams, with the change highlighted.
4. **Scale other bakes:** switch to "General recipe" → enter ingredients and base yield → scale by yield, target weight, or limiting ingredient → see scaled amounts and baker's %.
5. **Save and reuse:** save the current recipe (with edits) → open it later from the recipe list.

## 5. Scope

### MVP
- Sourdough OG seeded with Opt A, B, C. Opt C uses the normalized 375 g flour / 761 g dough baseline (see Decisions).
- Sourdough calculator: recipe entry in grams, starter hydration, multi-flour blends.
- Baker's % output: true hydration, salt %, starter %, prefermented flour %, per-flour shares, total dough.
- Toggle for counting starter contents in total flour (default: counted).
- Scale by loaf count or target total dough weight.
- Edit ratios (hydration, salt %, inoculation) and blend shares → new grams.
- General recipe mode: scale by yield, target total weight, or limiting ingredient; baker's % when a flour base is chosen.
- Local saved recipes (device storage only).
- Input validation and error states; g/oz display; rounding setting.
- Mobile-first responsive layout.

### Post-MVP
- Starter build planner (US-13): feeding schedule from 5 g dehydrated rye to the starter needed for N loaves, including split-and-feed when not ripe.
- Levain builds with hydration other than the starter's.
- Batch planner that maps loaves to equipment (bannetons, loaf pans, proofers).
- Method steps shown alongside scaled amounts, with timers.
- Unit conversions for volume measures (cups, tbsp) using ingredient densities.
- Cost per loaf, export/print a bake sheet, sync/share.

## 6. Functional Requirements

| ID | Requirement | Story | Metric |
|----|-------------|-------|--------|
| FR-001 | Load Sourdough OG by default with flour options A (375 g bread), B (240 g bread + 135 g einkorn), C (155 g bread + 110 g AP + 110 g einkorn); totals 761 g, 761 g, 761 g. | US-01 | M1, M2 |
| FR-002 | Accept a sourdough recipe in grams: water, salt, starter + starter hydration %, one or more named flours, base loaf count. | US-02 | M3 |
| FR-003 | Compute baker's % using total flour (added flour + flour in starter) as 100%: true hydration, salt %, starter %, prefermented flour %, each flour's share (including starter flour), total dough weight. | US-03 | M1 |
| FR-004 | Offer a toggle to exclude starter contents from total flour; label clearly which basis is shown. | US-07 | M1, M5 |
| FR-005 | Scale all ingredients by loaf count (positive number, decimals allowed) or by target total dough weight; ratios stay constant. | US-04 | M1, M3 |
| FR-006 | When hydration, salt %, or inoculation is edited, recompute grams while holding loaf count or total dough weight constant (user choice, default: hold total dough weight). | US-05 | M1, M4 |
| FR-007 | Edit flour blends: add, remove, rename flours and set grams or % shares; total flour stays constant unless the user changes it. | US-06 | M1, M4 |
| FR-008 | General recipe mode: enter ingredients with amounts and a base yield; scale by new yield, target total weight, or a limiting ingredient amount. | US-08 | M1, M3 |
| FR-009 | General recipe mode: show baker's % relative to a user-chosen flour base (or sum of flours). | US-09 | M1 |
| FR-010 | Save, rename, open, and delete recipes in local device storage; Sourdough OG is always available as a built-in recipe. | US-10 | M6 |
| FR-011 | Validate inputs: reject negative or non-numeric values, zero or negative loaf count or target weight, and zero total flour; show inline messages and never display stale results as current. | US-11 | M5 |
| FR-012 | Display in grams (default) or ounces; round displayed grams to whole grams or 1 decimal (default whole grams), keeping full precision internally. | US-12 | M5 |

### Baker's percentage model (verified)

Definitions, with starter hydration `h` as a decimal (100% → 1.0):

```
starter_flour   = starter_weight / (1 + h)
starter_water   = starter_weight − starter_flour
total_flour     = Σ added_flours + starter_flour
total_water     = added_water + starter_water
true_hydration  = total_water / total_flour
salt_%          = salt / total_flour
starter_%       = starter_weight / total_flour
prefermented_%  = starter_flour / total_flour
flour_share_%   = flour_weight / total_flour
total_dough     = added_water + salt + starter_weight + Σ added_flours
```

Convention note: "inoculation" is shown as **starter %** (starter weight ÷ total flour), with prefermented flour % beside it. Bakers differ on this, so the labels name the formula.

Scaling: `factor = new_loaves / base_loaves`, or `factor = target_dough / base_dough`; every ingredient × factor.

**Sourdough OG baseline (starter 128 g at 100% → 64 g flour + 64 g water)**

| | Opt A | Opt B | Opt C |
|---|---|---|---|
| Added flour | 375 g bread | 240 g bread + 135 g einkorn = 375 g | 155 g bread + 110 g AP + 110 g einkorn = 375 g |
| Total dough | 761 g | 761 g | 761 g |
| Total flour | 439 g | 439 g | 439 g |
| Total water | 310 g | 310 g | 310 g |
| True hydration | 70.6% | 70.6% | 70.6% |
| Added water ÷ added flour (starter excluded) | 65.6% | 65.6% | 65.6% |
| Salt % | 2.7% | 2.7% | 2.7% |
| Starter % | 29.2% | 29.2% | 29.2% |
| Prefermented flour % (starter rye flour share) | 14.6% | 14.6% | 14.6% |
| Blend shares of total flour | bread 85.4% | bread 54.7%, einkorn 30.7% | bread 35.3%, AP 25.1%, einkorn 25.1% |

**Opt C normalization (decided Dec 17, 2026):** Luis's original note lists Opt C as 150 g bread + 110 g AP + 110 g einkorn = 370 g flour, 756 g dough. Luis decided to normalize Opt C with **+5 g bread flour** (150 g → 155 g), giving 375 g flour and 761 g dough, so all three options share the same ratios. `DESIGN-BRIEF.md` keeps the original note unchanged.

**Scaling checks (Opt A):** 2 loaves → 492 g water, 24 g salt, 256 g starter, 750 g flour, 1,522 g dough. 4 loaves → 984 g, 48 g, 512 g, 1,500 g, 3,044 g. Target 1,000 g dough → factor 1.3141 → 323.3 g water, 15.8 g salt, 168.2 g starter, 492.8 g flour.

## 7. Non-Functional Requirements

| ID | Requirement |
|----|-------------|
| NFR-001 | **Kitchen use:** mobile-first; tap targets ≥ 44×44 px; numeric keypads for number inputs; steppers for loaf count; readable at arm's length (body text ≥ 16 px). |
| NFR-002 | **Responsive:** works from 360 px wide phones to desktop; no horizontal scrolling. |
| NFR-003 | **Performance:** results update within 100 ms of an input change; first load under 2 s on a mid-range phone. |
| NFR-004 | **Accuracy:** calculations use full floating-point precision; rounding only for display; baseline values in section 6 reproduced exactly at 1 decimal %. |
| NFR-005 | **Offline:** core calculation works without a network connection after first load (client-side only). |
| NFR-006 | **Accessibility:** WCAG 2.2 AA contrast; all inputs labeled; full keyboard operation with visible focus; results announced to screen readers; errors not conveyed by color alone. |
| NFR-007 | **Privacy:** recipes stay on the device; no analytics or network calls with recipe data in MVP. |
| NFR-008 | **Clarity:** every percentage shows its basis (e.g. "of total flour incl. starter") via label or tooltip. |

## 8. Acceptance Criteria

**FR-001 / FR-003: baseline ratios**
```gherkin
Given the app opens with Sourdough OG loaded
When I select flour option A
Then total dough shows 761 g
And true hydration shows 70.6%, salt 2.7%, starter 29.2%
When I select flour option C
Then total dough shows 761 g
And true hydration shows 70.6%, salt 2.7%, starter 29.2%
And the flours show 155 g bread, 110 g AP, 110 g einkorn
```

**FR-004: starter basis toggle**
```gherkin
Given Sourdough OG option A with starter contents counted (default)
When I turn off "count starter in total flour"
Then hydration shows 65.6% (246 / 375) and the basis label reads "added flour only"
```

**FR-005: scaling**
```gherkin
Given Sourdough OG option A for 1 loaf
When I set loaf count to 4
Then water 984 g, salt 48 g, starter 512 g, flour 1,500 g, total dough 3,044 g
And all baker's percentages are unchanged
When I set target dough weight to 1,000 g
Then the factor is 1.314 and water shows 323 g (whole-gram rounding)
```

**FR-006: editing hydration**
```gherkin
Given Sourdough OG option A
When I change true hydration to 75% and choose "hold total dough weight"
Then total dough stays 761 g
And the displayed true hydration equals 75.0% ± 0.1
```

**FR-008: general scaling**
```gherkin
Given a general recipe with base yield 12 and butter 100 g
When I choose limiting ingredient butter = 90 g
Then the factor is 0.9 and every ingredient shows 90% of its base amount
```

**FR-011: invalid input**
```gherkin
Given a sourdough recipe
When total flour is 0 or an amount is negative
Then an inline error explains the problem
And percentage outputs show "—" instead of a stale or infinite value
```

## 9. Success Metrics

| ID | Metric | Target | Timeframe | Measurement method |
|----|--------|--------|-----------|--------------------|
| NS (north star) | Share of bakes where Luis uses the calculator to set or check ratios instead of doing it by hand | ≥ 80% of bakes | Within 4 weeks of prototype use | Luis's bake log / weekly check-in tally |
| M1 | Calculation accuracy against reference values (section 6 baseline, scaling checks, hand-computed general scaling cases) | 100% of reference cases match at displayed precision | Before each stage review and at prototype sign-off | Scripted test cases + manual spot checks |
| M2 | Time to get scaled amounts for a multi-loaf Sourdough OG batch | ≤ 30 seconds from opening the app | Usability check on the prototype | Timed task with Luis |
| M3 | Task success for the three core flows (read ratios, scale batch, scale general recipe) without help | ≥ 90% of attempts | Usability check on the prototype | Observed task attempts, pass/fail |
| M4 | Ratio-edit tasks (change hydration, salt, inoculation, or blend) completed correctly | ≥ 90% of attempts | Usability check on the prototype | Observed task attempts, pass/fail |
| M5 | Input errors or confusing basis labels reported per session | ≤ 1 per session; 0 calculation errors | First 2 weeks of use | Luis's feedback notes |
| M6 | Saved recipes reused | ≥ 3 saved recipes opened again | Within 4 weeks of use | Count of saved recipes and opens (local, checked manually) |

## 10. Dependencies and Constraints

- Design workflow: six-stage chain from ai-product-design-rules; each stage pauses for Luis's review.
- Tech scaffold: Next.js 16 + TypeScript + Tailwind 4 + shadcn/ui (Base UI, style `base-nova`) in `app/`. No design system named.
- Client-side only for MVP; local device storage for saved recipes in the prototype is acceptable as faked/local persistence.
- Weights in grams are the source of truth; the seed recipe is preserved verbatim in `DESIGN-BRIEF.md` (Opt C normalized in the app baseline per Decisions).

## 11. Assumptions and Open Questions

**Assumptions**
- A1. Starter is 100% hydration unless the user changes it.
- A2. Starter flour is rye (Luis builds his starter with rye), so it can be shown as its own line in the blend. The recipe doesn't say this.
- A3. Total flour including starter flour is the default baker's % basis.
- A4. Salt and other non-flour, non-water additions don't count toward hydration.
- A5. Whole-gram display rounding is acceptable for kitchen use.

**Open questions for Luis**
- Q1. ~~**Opt C:** keep 370 g flour / 756 g dough as written, or should it be 375 g / 761 g like A and B?~~ **Decided:** normalize Opt C to 375 g flour / 761 g dough (+5 g bread flour → 155 g).
- Q2. ~~**Hydration basis:** default to true hydration including starter (70.6%), or to added water ÷ added flour (65.6%)?~~ **Decided:** true hydration including starter (70.6%) is the default; toggle shows added-only (65.6%).
- Q3. **Inoculation label:** prefer "starter % of total flour" (29.2%), "prefermented flour %" (14.6%), or both?
- Q4. **Batch size:** is 1–6 loaves the right range for the loaf-count stepper, and should loaf pans/proofers count as "loaves" the same way bannetons do?
- Q5. ~~**Starter planner:** keep it Post-MVP, or pull it into MVP?~~ **Decided:** MVP scope stays as drafted, so the starter planner remains Post-MVP.
- Q6. ~~**General recipes:** should volume units (cups, tbsp) be supported in MVP, or grams/ounces only?~~ **Decided (MVP scope kept as drafted):** grams/ounces only in MVP; volume conversions stay Post-MVP.

### Decisions (Luis's Stage 2 review, Dec 17, 2026)

| Decision | Outcome |
|----------|---------|
| D1. Opt C baseline | Normalized to **155 g bread + 110 g AP + 110 g einkorn = 375 g flour, 761 g dough** (+5 g bread flour). True hydration 70.6%, salt 2.7%, starter 29.2%. |
| D2. Hydration default | **True hydration including starter (70.6%)** is the default; the toggle shows added water ÷ added flour (65.6%). |
| D3. MVP scope | **Kept as drafted** in section 5. Starter planner stays Post-MVP. |

Still open (not blocking lo-fi): Q3 inoculation label (lo-fi shows both starter % and prefermented flour %), Q4 batch-size range (lo-fi stepper allows 1–6 with direct entry).

## 12. Risks and Mitigations

| Risk | Impact | Mitigation |
|------|--------|------------|
| Different baker's % conventions (starter counted or not; inoculation definitions) cause confusion or distrust | High | Default stated in labels; basis toggle (FR-004); show formulas in an info view |
| Editing one ratio unexpectedly changes total dough or loaf count | Medium | Explicit "hold" choice (FR-006) and highlight changed values |
| Rounding drift when scaling back and forth | Medium | Keep full precision internally; round only for display (NFR-004) |
| Floury/wet hands cause mis-taps | Medium | Large targets, steppers, undo/reset (NFR-001) |
| Scope creep into timers, nutrition, starter planning | Medium | Post-MVP list in section 5; review gate between stages |
| Seed data typo (Opt C) propagates | Low | Resolved: Luis normalized Opt C to 375 g (Q1); original kept in `DESIGN-BRIEF.md` |

## 13. Release Plan and Milestones

| Milestone | Output | Status |
|-----------|--------|--------|
| M-1 Project setup | Scaffold, `DESIGN-BRIEF.md`, `WORKFLOW.md` | Done |
| M-2 PRD | `PRD.md` | Approved (Dec 17, 2026) |
| M-3 Lo-fi | `wireframes/lofi/` ASCII mobile + desktop | Done, awaiting review |
| M-4 Mid-fi | `wireframes/midfi/` tokens + `ui.html` | After lo-fi approval |
| M-5 Hi-fi | `ui-design/` theme + component gallery | After mid-fi approval |
| M-6 Prototype | `prototype/` clickable, core flows, verified against M1 | After hi-fi approval |

No calendar dates set; pacing depends on Luis's reviews.

---

### Traceability check

| FR | Story | Metric |
|----|-------|--------|
| FR-001 | US-01 | M1, M2 |
| FR-002 | US-02 | M3 |
| FR-003 | US-03 | M1 |
| FR-004 | US-07 | M1, M5 |
| FR-005 | US-04 | M1, M3 |
| FR-006 | US-05 | M1, M4 |
| FR-007 | US-06 | M1, M4 |
| FR-008 | US-08 | M1, M3 |
| FR-009 | US-09 | M1 |
| FR-010 | US-10 | M6 |
| FR-011 | US-11 | M5 |
| FR-012 | US-12 | M5 |
