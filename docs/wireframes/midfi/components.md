# Mid-Fi Components: Baking Calculator

**Stage:** 4 of 6 (/midfi), awaiting Luis's review · **Date:** Dec 17, 2026
Tokens referenced here are defined in `tokens.md`. Components map to shadcn/ui (`base-nova`) where one exists.

## Global rules

- **Focus style (all interactive elements):** 2 px solid #171717 ring, 2 px offset, never removed. Visible on keyboard focus (`:focus-visible`).
- **Touch targets:** minimum 44×44 px on mobile; desktop minimum 36 px high for dense table actions, 40 px elsewhere.
- **States every interactive component defines:** default, hover, focus, active/pressed, disabled, loading (where async), error (where it takes input), success (where it confirms).
- **Disabled:** 50% opacity **plus** `aria-disabled` and, where useful, helper text; never the only cue for why an action is unavailable.
- **Live updates:** results regions use `aria-live="polite"` so screen readers hear updated grams/percentages after changes settle.
- **Reduced motion:** skeleton shimmer and sheet transitions respect `prefers-reduced-motion`.

### Contrast summary (WCAG AA)

| Pair | Ratio | Pass |
|------|-------|------|
| #171717 text on #FFFFFF | 17.93:1 | AAA |
| #525252 secondary text on #FFFFFF | 7.81:1 | AAA |
| #737373 muted text on #FFFFFF | 4.74:1 | AA (normal text) |
| #737373 muted text on #F5F5F5 | 4.35:1 | Fails AA: use #525252 on muted surfaces |
| #FAFAFA on #171717 (primary button) | ~17.9:1 | AAA |
| #B91C1C error on #FFFFFF / #FEF2F2 | 6.47 / 5.91:1 | AA |
| #166534 success on #FFFFFF | 7.13:1 | AA |
| #1D4ED8 changed marker on #FFFFFF | 6.70:1 | AA |
| #D4D4D4 border on #FFFFFF | 1.48:1 | Decorative only; control outlines use ≥ #737373 (≥ 3:1) |

---

## 1. Button (shadcn `Button`)

- **Anatomy:** container · optional leading icon · label · optional trailing icon / spinner.
- **Variants:** primary (filled #171717), secondary (filled #F5F5F5, text #171717), outline (1 px #737373 border), ghost (text only), destructive (outline/filled #B91C1C), icon (44×44).
- **Sizes:** md 44 px high (mobile default), sm 36 px (desktop table actions), lg 48 px (pinned bar / sheet primary).
- **States:**
  - default: variant colors as above
  - hover: primary → #404040; secondary/ghost → #F5F5F5 background
  - focus: global focus ring
  - active: pressed, 1 px translate or darker fill
  - disabled: 50% opacity, `aria-disabled="true"`, no hover
  - loading: spinner replaces leading icon, label stays, `aria-busy="true"`
  - error: n/a (errors shown by message components)
  - success: optional check icon + "Saved" label for 2 s after save
- **Props:** `variant`, `size`, `disabled`, `loading`, `icon`, `aria-label` (icon-only).
- **Interactions:** click/tap, Enter/Space activate.
- **Keyboard:** Tab to focus; Enter or Space activates.

## 2. Number Input (shadcn `Input`, `type="text" inputmode="decimal"`)

- **Anatomy:** label (above) · field · unit suffix inside field (g, %, loaves) · helper text · error message with "!" icon.
- **States:**
  - default: white background, 1 px #737373 border, text #171717, tabular numerals, right-aligned numbers
  - hover: border #525252
  - focus: focus ring; content selected for quick overwrite
  - disabled: #F5F5F5 background, text #525252
  - loading: skeleton field (only on restore)
  - error: border #B91C1C (2 px), `aria-invalid="true"`, message linked via `aria-describedby`
  - success: subtle check at trailing edge after valid commit (optional)
- **Props:** `label`, `value`, `unit`, `min`, `step`, `error`, `helper`, `disabled`, `required`.
- **Interactions:** typing replaces; blur commits and recalculates; invalid values do not update results (outputs show "—").
- **Keyboard:** Tab/Shift+Tab; ↑/↓ nudge by `step`; numeric keypad on mobile.

## 3. Stepper (loaf count, ratio %)

- **Anatomy:** [−] button · Number Input · [+] button · optional unit.
- **States:** as Button + Number Input; − becomes disabled only when the next step down would reach 0 or below (loaves may be decimals; must be > 0).
- **Props:** `value`, `min` (> 0), `max` (none; quick range 1–6), `step` (1 loaf, 0.1 %).
- **Interactions:** tap −/+ changes by step; long-press repeats; direct typing allowed.
- **Keyboard:** focus order − → input → +; ↑/↓ in input; Enter/Space on buttons.

## 4. Select / Recipe Picker (shadcn `Select`)

- **Anatomy:** label · trigger (value + chevron) · listbox (groups: Built-in, Saved) · option (name, type, base).
- **States:** default, hover (trigger border darker), focus (ring), open (listbox visible, `aria-expanded="true"`), disabled, loading (skeleton trigger on restore), error (recipe failed to load → error banner), success n/a.
- **Props:** `value`, `options`, `groups`, `placeholder`.
- **Keyboard:** Enter/Space/↓ opens; ↑/↓ moves; Enter selects; Esc closes and returns focus to trigger; typeahead.

## 5. Radio Group: Flour Option / Scale By / Keep Constant (shadcn `RadioGroup`)

- **Anatomy:** group label · radio items (circle + label + optional detail line, e.g. "B · Bread + einkorn").
- **States:** unselected, selected (filled dot + bold label), hover, focus (ring on item), disabled, error (group-level message).
- **Props:** `options`, `value`, `orientation` (vertical on mobile).
- **Keyboard:** one Tab stop for the group; ↑/↓/←/→ move and select; Space selects.

## 6. Segmented Control / Tabs: Sourdough | General (shadcn `Tabs`)

- **Anatomy:** track (#F5F5F5) · segments · selected segment (white or #171717 fill with light text).
- **States:** default, hover, focus, selected (`aria-selected="true"`), disabled.
- **Props:** `value`, `tabs`.
- **Keyboard:** Tab into selected tab; ←/→ switch; each mode keeps its last state.

## 7. Switch / Checkbox: Basis Toggle "Include starter" (shadcn `Switch`, `Checkbox`)

- **Anatomy:** control · label · basis caption ("of total flour incl. starter" / "added flour only") · [?] help button.
- **States:** on (default, per decision D2), off, hover, focus, disabled.
- **Props:** `checked`, `label`, `caption`.
- **Interactions:** toggling updates hydration and basis captions everywhere; announces new value via live region.
- **Keyboard:** Space toggles; [?] opens help popover with Enter.

## 8. Card (shadcn `Card`)

- **Anatomy:** header (title + optional action) · content · optional footer.
- **Variants:** Recipe, Scale, Ingredients (S3, hybrid rows), Ratios & controls (S4), Preview (before/after).
- **States:** default; loading (skeleton rows); error (inline banner at top of card); success (saved check in header). Cards are not interactive themselves; children are.

## 9. Ingredient Row (S3 hybrid) — custom

- **Anatomy:** ingredient name · optional sub-label (e.g. "100% hydration", flour type) · grams (right-aligned, tabular, text-lg semibold) · inline ratio "· 70.6%" (text-xs, #525252) · changed marker "•" when adjusted.
- **Inline % rule (mid-fi proposal):** each row shows that ingredient's own baker's % of total flour: water 56.0%, salt 2.7%, starter 29.2%, each flour its share (e.g. bread 85.4%). True hydration (70.6%) appears in the S4 card and summary bar. The layout decision's example wrote `Water 246 g · 70.6%`; confirm which meaning Luis wants (see open question).
- **States:** default, changed (marker + "changed" in accessible name), error (row values "—"), loading (skeleton bar).
- **Total row:** "Total dough" bold, text-2xl on mobile summary.
- **Props:** `name`, `sublabel`, `grams`, `percent`, `changed`, `unit`.

## 10. Ratio Row (S4) — custom

- **Anatomy:** label · value % (tappable, opens Adjust ratios focused on that ratio) · basis caption · [edit] affordance.
- **States:** default, hover (row background #F5F5F5), focus (ring), changed (marker), error ("—"), disabled (when recipe invalid).
- **Keyboard:** row is a button; Enter/Space opens Adjust ratios.

## 11. Pinned Scaled-Grams Summary Bar (mobile) — custom

- **Anatomy:** fixed above bottom nav · "Total dough" + value · compact chips for each ingredient (name + grams) · scale factor (×4.00) · expand chevron to reveal full list.
- **Behavior:** stays visible while the calculator scrolls (decision 1). Hidden on Edit recipe, Recipes, Settings. Respects safe-area inset; content gets bottom padding = bar + nav height so nothing is hidden behind it.
- **States:** default, updated (brief highlight on change, no motion if reduced), error (shows "—" when inputs invalid), expanded/collapsed.
- **Accessibility:** `role="status"` with polite live updates; chips have accessible names like "Water 984 grams".
- **Props:** `totalDough`, `items[]`, `factor`, `unit`, `invalid`.

## 12. Sheet (mobile) / Side Panel (desktop): Adjust ratios, Settings

- **Anatomy:** overlay · panel (bottom sheet on mobile, right side panel on desktop) · header (title + close) · body · footer (Reset, Apply).
- **States:** closed, opening, open, closing; Apply disabled while invalid; error messages inline.
- **Props:** `open`, `title`, `onClose`.
- **Keyboard:** focus trapped while open; Esc closes (discard); focus returns to the trigger. Initial focus on first ratio input.

## 13. Dialog (shadcn `Dialog`): Delete confirm, desktop Settings

- **Anatomy:** overlay · dialog · title · description · actions (Cancel, Confirm).
- **States:** open/closed; destructive confirm button; loading while deleting (local, instant).
- **Keyboard:** focus trap; Esc = Cancel; initial focus on Cancel for destructive dialogs.

## 14. Toast (shadcn `Sonner`/`Toast`): save confirmation

- **Anatomy:** container · status icon · message ("Saved 'Sourdough OG · 4 loaves'") · optional action (Undo).
- **States:** success, error ("Couldn't save"), info.
- **Accessibility:** `role="status"`; auto-dismiss 4 s; pauses on hover/focus.

## 15. Table: Results (desktop), Recipes list (desktop), Blend editor

- **Anatomy:** header row · rows · numeric columns right-aligned, tabular · action column.
- **States:** row hover (#F5F5F5), row focus (ring on focusable cell/action), changed cell marker, error ("—"), loading (skeleton rows), empty (empty-state message row).
- **Keyboard:** Tab moves through interactive cells/actions in reading order; no arrow-grid needed (not an editable grid except blend editor inputs).

## 16. Navbar (desktop) / Top Bar + Bottom Nav (mobile)

- **Desktop navbar anatomy:** logo + product name · mode tabs (Sourdough | General) · Recipes button · Settings icon button.
- **Mobile top bar anatomy:** logo + name · Settings icon button. **Bottom nav:** Recipes · Calculator · General (current item marked with `aria-current="page"` + bold label + indicator, not color alone).
- **States:** default, hover, focus, current/selected.
- **Keyboard:** Tab order left to right; bottom nav items are links/buttons.

## 17. Sidebar

Not used in MVP. Desktop uses a two-column layout instead of a sidebar. If /hifi introduces a recipe sidebar, it inherits Navbar item states.

## 18. Pagination

Not used in MVP (recipe lists are short; search filters instead). If lists grow, use shadcn `Pagination` with 44 px targets and `aria-current="page"`.

## 19. Feedback components: Inline Error, Empty State, Skeleton, Banner

- **Inline error:** "!" icon + message in #B91C1C under the field; `role="alert"` for submit-time errors.
- **Empty state:** icon (optional) · title · explanation · primary action button.
- **Skeleton:** #F5F5F5 blocks matching content shapes; `aria-busy="true"` on container; "Loading recipe…" announced.
- **Banner:** error/warning strip at top of a card with action buttons (e.g. "Open Sourdough OG").

---

## Focus order by screen

| Screen | Mobile focus order | Desktop focus order |
|--------|--------------------|---------------------|
| Calculator | Settings → mode tabs → recipe picker → Save → flour option radios → loaf −/input/+ → target dough → Edit recipe → basis toggle → [?] → ratio rows → Adjust ratios → Save as new → summary bar expand → bottom nav | Logo → mode tabs → Recipes → Settings → recipe picker → flour options → loaf stepper → target dough → inline recipe fields (water, salt, starter, starter hydration, base loaves, flours, + add flour, edit blend shares) → basis toggle → ratio [edit] links → Adjust ratios → Reset → Save → Save as new |
| Edit recipe (mobile) | Back → Done (top) → name → base loaves → water → salt → starter → starter hydration → blend rows (grams, share) → + Add flour → Cancel → Done | Blend panel: close → rows (grams, share) → + Add flour → Cancel → Apply |
| Adjust ratios | close → hydration −/input/+ → salt → starter → basis toggle → keep constant radios → Reset → Apply | same, two-column reading order: ratios, keep constant, then preview is non-interactive, Reset → Apply |
| General recipe | Settings → mode tabs → recipe picker → name → base yield → ingredient rows (name, amount, flour?) → + Add → scale-by radios and their inputs → Save | same, left column then right column |
| Recipes | Back → search → built-in Open → saved rows (menu, Open) → + New sourdough → + New general | search → + New → table rows (Open, Rename, Delete) |
| Settings | close → units radios → rounding radios → basis default → Done | same |
