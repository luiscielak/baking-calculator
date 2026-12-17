# Mid-Fi Design Tokens: Baking Calculator

**Stage:** 4 of 6 (/midfi), awaiting Luis's review · **Date:** Dec 17, 2026
**Design system:** none named, so tokens map to the scaffold's defaults: Tailwind CSS 4 + shadcn/ui (`base-nova`, neutral base) in `app/src/app/globals.css`.
**Mid-fi intent:** neutral grayscale with semantic colors only where they carry meaning (error, success, warning, changed value). Brand/accent direction is left for Stage 5 (/hifi).

## Spacing (4 px base)

| Token | px | Tailwind | Use |
|-------|----|----------|-----|
| space-0 | 0 | `p-0` | reset |
| space-0.5 | 2 | `gap-0.5` | icon-to-label micro gaps |
| space-1 | 4 | `gap-1` | inline % separator spacing |
| space-1.5 | 6 | `gap-1.5` | chip padding |
| space-2 | 8 | `gap-2`, `p-2` | control groups, stepper gaps |
| space-3 | 12 | `gap-3`, `p-3` | row padding, card inner gaps |
| space-4 | 16 | `p-4`, `gap-4` | card padding, mobile screen gutters |
| space-6 | 24 | `p-6`, `gap-6` | desktop card padding, column gap |
| space-8 | 32 | `gap-8`, `py-8` | desktop page margins, section breaks |

Layout constants: mobile gutter 16 px; desktop content max-width 1200 px; touch target minimum 44×44 px (NFR-001); pinned mobile summary bar height 64 px (+ safe area); bottom nav height 56 px.

## Typography

Font: system sans / Geist Sans (`--font-sans` from shadcn init). Numbers use tabular figures (`tabular-nums`) so gram columns align while values change.

| Token | Size / line-height | Tailwind | Weight | Use |
|-------|--------------------|----------|--------|-----|
| text-xs | 12 / 16 | `text-xs` | 400–500 | captions, basis labels, inline % |
| text-sm | 14 / 20 | `text-sm` | 400–500 | secondary labels, helper/error text |
| text-base | 16 / 24 | `text-base` | 400 | body, inputs (16 px prevents iOS zoom) |
| text-lg | 18 / 28 | `text-lg` | 600 | card titles, ingredient grams |
| text-xl | 20 / 28 | `text-xl` | 600 | screen titles |
| text-2xl | 24 / 32 | `text-2xl` | 700 | key result (total dough), summary bar total |

Weights: `font-normal` 400, `font-medium` 500, `font-semibold` 600, `font-bold` 700.

## Color

### Neutrals (shadcn neutral theme, light)

| Role | shadcn variable | Approx. hex | Tailwind | Use |
|------|-----------------|-------------|----------|-----|
| Background | `--background` | #FFFFFF | `bg-background` | page |
| Foreground | `--foreground` | #171717 | `text-foreground` | primary text, numbers |
| Card | `--card` | #FFFFFF | `bg-card` | cards |
| Muted surface | `--muted` | #F5F5F5 | `bg-muted` | segmented control track, skeleton, table header |
| Muted text | `--muted-foreground` | #737373 | `text-muted-foreground` | secondary text **on white only** (4.74:1) |
| Secondary text (stronger) | — | #525252 | `text-neutral-600` | secondary text on muted surfaces (7.0:1 on #F5F5F5) |
| Primary | `--primary` | #171717 | `bg-primary` | primary buttons, selected segment |
| Primary foreground | `--primary-foreground` | #FAFAFA | `text-primary-foreground` | text on primary |
| Border | `--border` | #E5E5E5 | `border-border` | card and divider borders (decorative) |
| Input border | `--input` | #D4D4D4 → use #737373 for control outlines | `border-input` | see note |
| Focus ring | `--ring` | #737373 → mid-fi uses #171717 | `ring-ring` | 2 px ring + 2 px offset |

Note: shadcn's default `--input` (#E5E5E5) and `--ring` (#A3A3A3-ish) fall below the 3:1 non-text contrast needed for control boundaries and focus indicators (WCAG 1.4.11). Mid-fi specifies input outlines and focus rings in #737373 or darker; /hifi should carry this forward.

### Brand / accent
Not chosen at mid-fi. Placeholder: primary = neutral-900. Stage 5 decides accent palette (see open questions).

### Semantic

| Role | Hex | Tailwind | On | Contrast |
|------|-----|----------|----|----------|
| Error / destructive | #B91C1C | `text-red-700`, shadcn `--destructive` is lighter (#E7000B-ish) | white | 6.47:1 |
| Error surface | #FEF2F2 | `bg-red-50` | — | text #B91C1C 5.91:1 |
| Success | #166534 | `text-green-800` | white | 7.13:1 |
| Success surface | #F0FDF4 | `bg-green-50` | — | 6.81:1 |
| Warning | #92400E | `text-amber-800` | #FFFBEB | 6.84:1 |
| Changed value marker | #1D4ED8 | `text-blue-700` | white | 6.70:1 |
| Inline ratio % (subtle) | #525252 | `text-neutral-600` | white | 7.81:1 |

Semantic states never rely on color alone: errors carry a "!" icon + text, changed values carry a "•" / "changed" marker, success carries a check icon.

## Radius

shadcn base `--radius: 0.625rem` (10 px).

| Token | Value | Tailwind | Use |
|-------|-------|----------|-----|
| radius-sm | 6 px | `rounded-sm` | chips, inline % tags |
| radius-md | 8 px | `rounded-md` | inputs, buttons, segmented items |
| radius-lg | 10 px | `rounded-lg` | cards, sheets, dialogs |
| radius-full | 9999 px | `rounded-full` | stepper buttons, toggles, pills |

## Shadows

| Token | Tailwind | Use |
|-------|----------|-----|
| shadow-sm | `shadow-sm` | cards at rest (optional; borders carry structure in mid-fi) |
| shadow-md | `shadow-md` | pinned mobile summary bar (upward), dropdown menus |
| shadow-lg | `shadow-lg` | sheets, dialogs, popovers |

## Breakpoints

| Name | Width | Layout |
|------|-------|--------|
| mobile | 360–767 px | single column, bottom nav, pinned scaled-grams summary bar |
| tablet | 768–1023 px | single column, wider cards (same structure as mobile) |
| desktop | ≥ 1024 px | top navbar, two columns (inputs left, results right), inline recipe editing |
