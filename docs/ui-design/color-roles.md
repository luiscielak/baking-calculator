# Color Roles and Contrast: Baking Calculator · v2

**Stage:** 5 of 6 (/hifi) · **Date:** Dec 17, 2026 · **Revision:** v2 (Mobbin-informed visual refinement)
Ratios were computed with the WCAG 2.x relative-luminance formula by script on the box. Targets: **≥ 4.5:1** for normal text, **≥ 3:1** for large text, input borders, focus rings and UI control boundaries (WCAG 1.4.3, 1.4.11).

**v2 palette changes:** the color values are the same as v1. The only token change is the decorative divider, now `--hairline`: #E7E3DD in light (unchanged) and **#2E2A27** in dark (was #3A3531), for softer rules on the dark surface. New surfaces in v2: the page chrome background (#F1EEE9 light / #0C0B0A dark), the muted segmented track, and the selected thumb (#FFFFFF / #3A3531). All of them are included below.

## Light mode

| Foreground | Background | Ratio | Requirement | Result |
|------------|------------|-------|-------------|--------|
| #1C1917 text | #FAF9F7 app bg | 16.62:1 | 4.5 | Pass |
| #1C1917 text | #FFFFFF sheet/panel | 17.49:1 | 4.5 | Pass |
| #1C1917 text | #F3F1ED muted track | 15.50:1 | 4.5 | Pass |
| #1C1917 text | #F1EEE9 page chrome | 15.11:1 | 4.5 | Pass |
| #57534E secondary text / micro-labels | #FAF9F7 | 7.25:1 | 4.5 | Pass |
| #57534E secondary text | #FFFFFF | 7.63:1 | 4.5 | Pass |
| #57534E secondary text | #F3F1ED muted track | 6.76:1 | 4.5 | Pass |
| #57534E secondary text | #F1EEE9 page chrome | 6.59:1 | 4.5 | Pass |
| #6B6560 inline % / captions | #FAF9F7 | 5.46:1 | 4.5 | Pass |
| #6B6560 inline % / captions | #FFFFFF | 5.74:1 | 4.5 | Pass |
| #6B6560 inline % / captions | #F3F1ED | 5.09:1 | 4.5 | Pass |
| #B45309 accent text (true hydration) | #FAF9F7 | 4.77:1 | 4.5 | Pass |
| #B45309 accent text | #FFFFFF | 5.02:1 | 4.5 | Pass |
| #FFFFFF on #B45309 accent fill | #B45309 | 5.02:1 | 4.5 | Pass |
| #FFFFFF on #92400E accent hover | #92400E | 7.09:1 | 4.5 | Pass |
| #9A4508 selected option subtitle on #FBF1E6 | #FBF1E6 | 5.83:1 | 4.5 | Pass |
| #9A4508 selected option subtitle on thumb #FFFFFF | #FFFFFF | 6.50:1 | 4.5 | Pass |
| #9A4508 on muted track #F3F1ED | #F3F1ED | 5.77:1 | 4.5 | Pass |
| #FAFAF9 on #1C1917 primary | #1C1917 | 16.74:1 | 4.5 | Pass |
| #B91C1C error | #FAF9F7 | 6.15:1 | 4.5 | Pass |
| #B91C1C error | #FEF2F2 error bg | 5.91:1 | 4.5 | Pass |
| #166534 success | #FAF9F7 | 6.78:1 | 4.5 | Pass |
| #166534 success | #F0FDF4 | 6.81:1 | 4.5 | Pass |
| #92400E warning | #FFFBEB | 6.84:1 | 4.5 | Pass |
| #8A837B input underline / control border | #FAF9F7 | 3.56:1 | 3.0 | Pass |
| #8A837B input underline on #FFFFFF | #FFFFFF | 3.74:1 | 3.0 | Pass |
| #8A837B on muted track | #F3F1ED | 3.32:1 | 3.0 | Pass |
| #B45309 focus ring | #FAF9F7 | 4.77:1 | 3.0 | Pass |
| #B45309 focus ring on muted | #F3F1ED | 4.45:1 | 3.0 | Pass |
| #B45309 selected thumb ring vs thumb | #FFFFFF | 5.02:1 | 3.0 | Pass |
| #B45309 selected thumb ring vs track | #F3F1ED | 4.45:1 | 3.0 | Pass |
| #8A837B switch off track | #FAF9F7 | 3.56:1 | 3.0 | Pass |
| #E7E3DD hairline | #FAF9F7 | 1.21:1 | decorative | OK (not a control boundary) |

Not used in v2, and to avoid: accent #B45309 as **text** on the muted track #F3F1ED is 4.45:1, just under 4.5. v2 uses #9A4508 for accent-colored small text on muted (5.77:1). The thumb fill against the track (1.13:1) is not relied on for state. The selected thumb is marked by the accent ring (4.45–5.02:1), bold label, accent subtitle and `aria-checked`.

## Dark mode

| Foreground | Background | Ratio | Requirement | Result |
|------------|------------|-------|-------------|--------|
| #F5F3F0 text | #141210 app bg | 16.87:1 | 4.5 | Pass |
| #F5F3F0 text | #1C1917 sheet/panel | 15.79:1 | 4.5 | Pass |
| #F5F3F0 text | #292524 muted track | 13.70:1 | 4.5 | Pass |
| #F5F3F0 text | #0C0B0A page chrome | 17.76:1 | 4.5 | Pass |
| #C9C3BC secondary text / micro-labels | #141210 | 10.69:1 | 4.5 | Pass |
| #C9C3BC secondary text | #1C1917 | 10.01:1 | 4.5 | Pass |
| #C9C3BC secondary text | #292524 muted track | 8.68:1 | 4.5 | Pass |
| #C9C3BC secondary text | #0C0B0A page chrome | 11.25:1 | 4.5 | Pass |
| #A8A29E inline % / captions | #141210 | 7.41:1 | 4.5 | Pass |
| #A8A29E inline % / captions | #1C1917 | 6.93:1 | 4.5 | Pass |
| #A8A29E inline % / captions | #292524 | 6.01:1 | 4.5 | Pass |
| #E8A25A accent text (true hydration) | #141210 | 8.67:1 | 4.5 | Pass |
| #E8A25A accent text | #1C1917 | 8.12:1 | 4.5 | Pass |
| #E8A25A accent text on muted | #292524 | 7.04:1 | 4.5 | Pass |
| #1C1917 on #E8A25A accent fill | #E8A25A | 8.12:1 | 4.5 | Pass |
| #1C1917 on #F0B574 accent hover | #F0B574 | 9.63:1 | 4.5 | Pass |
| #F0B574 selected option subtitle on #3A2A1C | #3A2A1C | 7.57:1 | 4.5 | Pass |
| #F0B574 selected option subtitle on thumb #3A3531 | #3A3531 | 6.67:1 | 4.5 | Pass |
| #1C1917 on #F5F3F0 primary | #F5F3F0 | 15.79:1 | 4.5 | Pass |
| #FCA5A5 error | #141210 | 9.85:1 | 4.5 | Pass |
| #FCA5A5 error | #3B1A1A error bg | 8.20:1 | 4.5 | Pass |
| #86EFAC success | #141210 | 13.31:1 | 4.5 | Pass |
| #86EFAC success | #14301F | 10.16:1 | 4.5 | Pass |
| #FCD34D warning | #3A2E10 | 9.23:1 | 4.5 | Pass |
| #8A837B input underline / control border | #141210 | 5.00:1 | 3.0 | Pass |
| #8A837B input underline on #1C1917 | #1C1917 | 4.67:1 | 3.0 | Pass |
| #8A837B on muted track | #292524 | 4.05:1 | 3.0 | Pass |
| #E8A25A focus ring | #141210 | 8.67:1 | 3.0 | Pass |
| #E8A25A focus ring on muted | #292524 | 7.04:1 | 3.0 | Pass |
| #E8A25A selected thumb ring vs thumb | #3A3531 | 5.62:1 | 3.0 | Pass |
| #E8A25A selected thumb ring vs track | #292524 | 7.04:1 | 3.0 | Pass |
| #8A837B switch off track | #141210 | 5.00:1 | 3.0 | Pass |
| #2E2A27 hairline | #141210 | 1.31:1 | decorative | OK (not a control boundary) |

The thumb fill against the track (1.25:1) is not relied on for state; the accent ring carries it.

## Rendered-page audit (v2)

A Playwright script walked every visible text node in `component-gallery.html` and in all 7 screens of `mobile-ui-design.html`, in light and dark mode. For each node it computed the text color against the effective background behind it, compositing translucent layers.

| File | Mode | Screens | Text nodes checked | Failures |
|------|------|---------|--------------------|----------|
| component-gallery.html | light | all sections | 541 | 0 |
| component-gallery.html | dark | all sections | 541 | 0 |
| mobile-ui-design.html | light | 7 screens | 726 | 0 |
| mobile-ui-design.html | dark | 7 screens | 726 | 0 (after fix) |

**Fix in v2:** the empty-state heading "No ingredients yet." on the States screen had a hardcoded `#171717`, which was 1.04:1 on the dark background. It now uses `var(--foreground)`. Disabled controls are excluded from the audit, as WCAG allows.

## Role usage rules
- **Accent** is reserved for: the selected flour-option ring and subtitle, the active mode-tab underline, the current nav dot, the focus ring, true hydration (hero and ratio summary), the Adjust ratios CTA, and changed-value markers. It is not used for body text blocks or large fills.
- **Selection** is never shown by color alone: it also gets a ring or underline, a bold label, and `aria-checked` / `aria-selected`.
- **Errors** always pair color with a "!" icon and text.
- **Disabled** controls use reduced opacity plus `aria-disabled`.
- Re-verify contrast if the /hifi review changes any hex value.
