# Accessibility Checklist: Baking Calculator (Hi-Fi) · v2

**Target:** WCAG 2.2 AA · **Stage:** 5 of 6 (/hifi) · **Date:** Dec 17, 2026 · **Revision:** v2 (Mobbin-informed visual refinement)

## Perceivable
- [x] Normal text contrast ≥ 4.5:1 in light and dark. See `color-roles.md`: token pairs computed by script, plus a rendered audit of every visible text node in the gallery and all 7 mobile-design screens (0 failures after fixing a hardcoded dark-mode color on the States empty state).
- [x] Input underlines, control boundaries and focus rings ≥ 3:1 in both modes (input #8A837B: 3.32–5.00:1; ring = accent).
- [x] Selected segmented thumb is identified by a 1.5 px accent ring (≥ 4.45:1 against thumb and track), bold label, accent subtitle and `aria-checked`, not by the thumb fill alone.
- [x] Decorative hairlines (#E7E3DD / #2E2A27) are not used as the only boundary of a control. Underline inputs and outline buttons use #8A837B.
- [x] Information is not conveyed by color alone: selection has a ring or underline plus bold; errors have "!" plus text; changed values have a "•" marker.
- [ ] Body text ≥ 16 px; supports 200% zoom and 320 px reflow without horizontal scrolling. Micro-labels are 11 px but only for short uppercase section labels, and they use secondary text at ≥ 6.76:1.
- [x] Dark mode does not rely on shadows alone to separate layers (surface lightness plus hairlines).
- [x] The serif (Newsreader) is used only for titles and headings at ≥ 19 px; numbers stay in Geist with tabular figures for legibility while weighing.

## Operable
- [ ] All interactive elements are reachable by keyboard in logical order (see mid-fi `components.md` focus order).
- [x] Visible focus: 2 px accent ring + 3 px offset on `:focus-visible`; underline inputs show a 2 px accent underline.
- [ ] The recipe title picker (serif title + ▾) is a button with `aria-haspopup="listbox"` and an accessible name ("Recipe: Sourdough OG"). It must be operable with Enter/Space and arrow keys in Stage 6.
- [ ] Touch targets ≥ 44×44 px (WCAG 2.2 minimum 24 px exceeded). Stepper buttons are 38–42 px visually inside a ≥ 44 px hit area; the "Save" text action and "edit" links need ≥ 44 px hit areas in Stage 6.
- [ ] Radio groups and tabs: one tab stop; arrow keys move the selection.
- [ ] Sheets/dialogs trap focus; Esc closes; focus returns to the trigger.
- [x] The pinned summary bar does not obscure focused elements (WCAG 2.2 Focus Not Obscured): bottom padding accounts for bar + nav.
- [ ] No drag-only interactions.
- [x] Motion respects `prefers-reduced-motion` (press scaling, skeleton shimmer and spinners are disabled).

## Understandable
- [ ] Inputs have visible labels; units are visible.
- [ ] Errors are inline and specific, and linked via `aria-describedby`; invalid outputs show "—".
- [ ] The basis toggle explains its meaning ("of total flour incl. starter" / "added flour only").
- [ ] Navigation is consistent: bottom nav on mobile, top navbar on desktop.

## Robust
- [ ] Semantic elements: buttons, inputs, tables with headers.
- [ ] Results regions are `aria-live="polite"`; the summary bar is `role="status"`.
- [ ] Current nav item has `aria-current="page"`; selected tabs have `aria-selected`.
- [x] The theme toggle exposes its state (`aria-pressed`) and has an accessible name.
- [ ] Numeric inputs use `inputmode="decimal"`.

## Kitchen-specific
- [x] Large, high-contrast numbers for weighing: hero 64 px, pinned total 34 px, ingredient grams 21–22 px.
- [ ] Works with wet or floury fingers: large targets, steppers, forgiving hit areas.

Legend: [x] verified in the v2 hi-fi files or by script; [ ] to verify during Stage 6 implementation and testing.
