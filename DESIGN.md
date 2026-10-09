---
version: alpha
name: Sentinel - Night Watch
description: A dark-first security operations console for one analyst watching a fictional company (Northwind Dynamics). Cool ink-navy surfaces, one watch-blue accent for action and focus, and a four-step severity system (Critical, High, Medium, Resolved) that always pairs colour with an icon shape and a text label. Public Sans for reading, Red Hat Mono for every IP, hostname and timestamp. Dense but legible, credible to a security engineer, no hacker cliches.
colors:
  primary: "#7DB6F2"
  on-primary: "#07111D"
  background: "#0A0E14"
  foreground: "#E3E8EF"
  surface: "#10151D"
  surface-raised: "#161C26"
  surface-hover: "#1C2330"
  muted-foreground: "#97A2B3"
  subtle: "#7D899B"
  border: "#232B38"
  border-strong: "#323C4C"
  input: "#5E6A7D"
  ring: "#7DB6F2"
  accent-tint: "#1F2C3B"
  accent-foreground: "#B9D8F8"
  critical: "#FF7B72"
  critical-tint: "#312329"
  high: "#FFA05C"
  high-tint: "#312826"
  medium: "#E5C450"
  medium-tint: "#2E2E24"
  resolved: "#56CC93"
  resolved-tint: "#1A2F2E"
  light-background: "#F3F5F8"
  light-surface: "#FFFFFF"
  light-foreground: "#0D131B"
  light-muted-foreground: "#4B5768"
  light-border: "#DCE1E8"
  light-primary: "#1A5CB0"
  light-critical: "#C0281E"
  light-critical-tint: "#F9EAE8"
  light-high: "#AE4A05"
  light-high-tint: "#F7EDE6"
  light-medium: "#836000"
  light-medium-tint: "#F3EFE6"
  light-resolved: "#167548"
  light-resolved-tint: "#E8F1ED"
typography:
  display:
    fontFamily: Public Sans
    fontSize: 36px
    fontWeight: 600
    lineHeight: 1.1
    letterSpacing: -0.02em
    fontFeature: '"tnum" 1'
  headline:
    fontFamily: Public Sans
    fontSize: 24px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.011em
  title:
    fontFamily: Public Sans
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1.35
  kpi-numeral:
    fontFamily: Public Sans
    fontSize: 30px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: -0.015em
    fontFeature: '"tnum" 1'
  label-caps:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.33
    letterSpacing: 0.06em
  body:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.5
  body-strong:
    fontFamily: Public Sans
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.45
  body-lg:
    fontFamily: Public Sans
    fontSize: 16px
    fontWeight: 400
    lineHeight: 1.6
  caption:
    fontFamily: Public Sans
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1.33
  data:
    fontFamily: Red Hat Mono
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.54
    fontFeature: '"tnum" 1, "zero" 1'
  data-sm:
    fontFamily: Red Hat Mono
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.33
    fontFeature: '"tnum" 1, "zero" 1'
rounded:
  none: 0px
  sm: 4px
  md: 6px
  lg: 8px
  full: 9999px
spacing:
  base: 4px
  xs: 4px
  sm: 8px
  md: 12px
  lg: 16px
  xl: 24px
  2xl: 32px
  3xl: 48px
  header: 56px
  rail: 400px
  gutter-mobile: 16px
  gutter-desktop: 24px
  row-feed: 56px
  target-min: 24px
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 12px
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-strong}"
    rounded: "{rounded.md}"
    height: 36px
    padding: 12px
  button-ghost-hover:
    backgroundColor: "{colors.surface-hover}"
    textColor: "{colors.foreground}"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.lg}"
    padding: 20px
  popover:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.foreground}"
    rounded: "{rounded.md}"
    padding: 12px
  kpi-tile:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    typography: "{typography.kpi-numeral}"
    rounded: "{rounded.lg}"
    padding: 20px
  kpi-label:
    textColor: "{colors.muted-foreground}"
    typography: "{typography.label-caps}"
  score-ring-track:
    backgroundColor: "{colors.border}"
    width: 8px
  score-ring-arc:
    backgroundColor: "{colors.primary}"
    width: 8px
    size: 112px
  score-numeral:
    textColor: "{colors.foreground}"
    typography: "{typography.display}"
  badge-critical:
    backgroundColor: "{colors.critical-tint}"
    textColor: "{colors.critical}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.sm}"
    height: 22px
  badge-high:
    backgroundColor: "{colors.high-tint}"
    textColor: "{colors.high}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.sm}"
    height: 22px
  badge-medium:
    backgroundColor: "{colors.medium-tint}"
    textColor: "{colors.medium}"
    typography: "{typography.label-caps}"
    rounded: "{rounded.sm}"
    height: 22px
  badge-resolved:
    backgroundColor: "{colors.resolved-tint}"
    textColor: "{colors.resolved}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    height: 22px
  badge-investigating:
    backgroundColor: "{colors.accent-tint}"
    textColor: "{colors.accent-foreground}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    height: 22px
  badge-open:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    typography: "{typography.caption}"
    rounded: "{rounded.sm}"
    height: 22px
  feed-row:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-strong}"
    height: 56px
    padding: 12px
  feed-row-hover:
    backgroundColor: "{colors.surface-hover}"
  data-text:
    textColor: "{colors.muted-foreground}"
    typography: "{typography.data}"
  timestamp-text:
    textColor: "{colors.subtle}"
    typography: "{typography.data-sm}"
  timeline-spine:
    backgroundColor: "{colors.border-strong}"
    width: 1px
  timeline-node:
    backgroundColor: "{colors.surface}"
    rounded: "{rounded.full}"
    size: 9px
  analyst-panel:
    backgroundColor: "{colors.surface-raised}"
    textColor: "{colors.foreground}"
    typography: "{typography.body-lg}"
    rounded: "{rounded.lg}"
    padding: 20px
  analyst-title:
    textColor: "{colors.foreground}"
    typography: "{typography.title}"
  page-title:
    textColor: "{colors.foreground}"
    typography: "{typography.headline}"
  body-text:
    textColor: "{colors.foreground}"
    typography: "{typography.body}"
  hairline:
    backgroundColor: "{colors.border}"
    height: 1px
  input-border:
    backgroundColor: "{colors.input}"
    width: 1px
  focus-ring:
    backgroundColor: "{colors.ring}"
    width: 2px
  page:
    backgroundColor: "{colors.background}"
    textColor: "{colors.foreground}"
  light-page:
    backgroundColor: "{colors.light-background}"
    textColor: "{colors.light-foreground}"
  light-panel:
    backgroundColor: "{colors.light-surface}"
    textColor: "{colors.light-muted-foreground}"
    rounded: "{rounded.lg}"
  light-hairline:
    backgroundColor: "{colors.light-border}"
    height: 1px
  light-button-primary:
    backgroundColor: "{colors.light-primary}"
    textColor: "{colors.light-surface}"
    rounded: "{rounded.md}"
  light-badge-critical:
    backgroundColor: "{colors.light-critical-tint}"
    textColor: "{colors.light-critical}"
    rounded: "{rounded.sm}"
  light-badge-high:
    backgroundColor: "{colors.light-high-tint}"
    textColor: "{colors.light-high}"
    rounded: "{rounded.sm}"
  light-badge-medium:
    backgroundColor: "{colors.light-medium-tint}"
    textColor: "{colors.light-medium}"
    rounded: "{rounded.sm}"
  light-badge-resolved:
    backgroundColor: "{colors.light-resolved-tint}"
    textColor: "{colors.light-resolved}"
    rounded: "{rounded.sm}"
---

# Sentinel - Night Watch

## Overview

Sentinel is the console one security analyst keeps open on a second monitor to watch Northwind Dynamics, a fictional company with simulated data. It must answer three questions in this order: how exposed are we (Security Score), what is on fire (Critical and High incidents), and what do I do about this one (incident detail and the AI Security Analyst).

The register is a real SOC tool built with Linear/Vercel-level care: cool ink-navy surfaces, hairlines instead of shadows, one quiet blue accent, and colour saved for severity. It must look like something a security engineer would trust at 3am, not a movie prop. No neon, no matrix green, no scanlines, no glow, no terminal cosplay, no purple gradients.

Taste dials (design-taste-frontend): DESIGN_VARIANCE 4 (calm, predictable grid, the score tile breaks symmetry once), MOTION_INTENSITY 2 (only the score arc draws in, everything else is state feedback), VISUAL_DENSITY 7 (dense but every label readable at arm's length). Hallmark genre: modern-minimal, custom tuning of the Cobalt discipline (cool ground, one signal accent, hairlines, data as the hero), moved to a dark ground.

The central rule is **severity speaks three ways**: hue, icon shape and the uppercase word. Remove the colour (greyscale, colour blindness, a printout) and every row still reads correctly.

Tokens live in `src/app/globals.css` (CSS custom properties plus a Tailwind 4 `@theme inline` block on shadcn base-nova). It is the only place a colour, font, radius, shadow or duration is defined. Dark is the default theme (`defaultTheme="dark"`); every token has a light-mode value, and light mode must pass the same contrast checks.

## Colors

Dark (default) values are listed in the front matter; light values have the `light-` prefix or appear in `globals.css :root`.

Neutrals (cool ink-navy, hue around 220):
- **Background (#0A0E14) "Night":** the page. Not pure black: pure black makes white text vibrate and makes hairlines disappear.
- **Surface (#10151D):** KPI tiles, the feed, facts list, timeline. Tailwind `bg-card`.
- **Surface raised (#161C26):** the AI Analyst panel, popovers, toasts. `bg-surface-raised`.
- **Surface hover (#1C2330):** row hover and pressed states, skeletons. `bg-muted`.
- **Foreground (#E3E8EF):** primary text, 14.9:1 on surface.
- **Muted foreground (#97A2B3):** labels, secondary text, hostnames in rows. 7.1:1 on surface.
- **Subtle (#7D899B):** timestamps in dense lists and tertiary text. 5.2:1 on surface, still text-safe. Never go lighter for text.
- **Border (#232B38) / Border strong (#323C4C):** hairlines between rows and panels; strong is the timeline spine and the score ring track in light mode.
- **Input (#5E6A7D):** borders of form controls and outline buttons, 3.3:1 non-text contrast (WCAG 1.4.11).

Accent:
- **Primary "Watch blue" (#7DB6F2 dark / #1A5CB0 light):** primary buttons, the focus ring, links on hover, the Investigating state and the Security Score arc in the Guarded band. It is the only non-severity hue. Never use it as a large fill or a gradient.

Severity, the only other colours. Each has a solid ink and a tint (`*-tint`) for badge and row backgrounds:

| Severity | Dark ink / tint | Light ink / tint | Icon (lucide) | Shape cue | Ink on tint (dark / light) |
|---|---|---|---|---|---|
| Critical | #FF7B72 / #312329 | #C0281E / #F9EAE8 | `OctagonAlert` | octagon | 5.9 / 5.0 |
| High | #FFA05C / #312826 | #AE4A05 / #F7EDE6 | `TriangleAlert` | triangle | 7.1 / 4.8 |
| Medium | #E5C450 / #2E2E24 | #836000 / #F3EFE6 | `CircleAlert` | circle | 8.1 / 5.0 |
| Resolved | #56CC93 / #1A2F2E | #167548 / #E8F1ED | `CircleCheck` | circle with check | 7.0 / 5.0 |

All four inks pass 4.5:1 on their tint, on surface and on background in both themes, so they are legal for text, not just fills. The shapes (octagon, triangle, circle, check) follow the road-sign convention a security engineer already knows; together with the word they make colour redundant (WCAG 1.4.1).

shadcn aliases: `destructive` = critical, `warning` = high, `success` = resolved. Use the Sentinel names in new code (`text-critical`, `bg-critical-tint`).

Tailwind recipe for a severity surface: `bg-critical-tint text-critical border border-critical/35`. Same pattern for `high`, `medium`, `resolved`, and `investigating` (which maps to primary and accent).

## Typography

Two free Google families, loaded with `next/font/google` in `src/app/layout.tsx` (replace the copied Geist imports):

```ts
const sans = Public_Sans({ subsets: ["latin"], weight: ["400", "500", "600", "700"], variable: "--font-public-sans" });
const mono = Red_Hat_Mono({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-red-hat-mono" });
// <html className={`${sans.variable} ${mono.variable}`} ...>
```

- **Public Sans** (display, headline, title, kpi-numeral, label-caps, body, caption): a neutral, government-grade grotesque built for public-service interfaces. It reads serious without the Inter/Geist sameness of the sibling apps, has tabular figures for the KPIs, and stays legible at 12px. Tailwind `font-sans` (default) and `font-heading`.
- **Red Hat Mono** (data, data-sm): every IP address, hostname, timestamp, incident id, event count in a list and OS version. Slashed zero and tabular figures so `10.0.8.10` and `198.51.100.23` scan column to column. Ligatures off. Use the `data` utility (13px) or `font-mono text-xs` (12px).

Scale: 12 / 13 / 14 / 16 / 18 / 24 / 30 / 36 px (Tailwind `text-xs`, `data` utility, `text-sm`, `text-base`, `text-lg`, `text-2xl`, `text-3xl`, `text-4xl`). Body copy in the app chrome is 14px; analyst prose is 16px because it is read, not scanned. Nothing below 12px. Every number that can change uses `tabular-nums`.

`label-caps` (the `label-meta` utility) is for KPI labels, `<dt>` terms, analyst section titles ("What happened") and the timeline header. Severity badges also use it. It is never an eyebrow above a page heading.

## Layout

Spacing is a 4px grid using Tailwind steps 1, 2, 3, 4, 5, 6, 8, 12. Panel padding is 20px (`p-5`), 16px under 640px. Gap between panels: 16px desktop, 12px mobile. Page gutter: 24px desktop, 16px mobile. Max content width 1280px (`max-w-7xl mx-auto`).

**Site header** (56px, `bg-background`, bottom hairline): left, `ShieldCheck` 20px in primary plus the wordmark "Sentinel" (Public Sans 600, 16px, foreground, letter-spacing -0.01em). Right, the simulated-data notice "Simulated data · Northwind Dynamics" in caption muted, preceded by a 6px subtle dot. Under 480px the notice shortens to "Simulated data" but never disappears (AC-S1-7). Recommended addition (orchestrator to approve, it is not in the spec): a 32px ghost icon button toggling light/dark (`Sun` / `Moon`, `aria-label="Switch to light theme"`), because the light tokens are otherwise never seen.

**Home (1440px):**
1. Page heading row: `<h1>` "Security overview" (headline) on the left. No eyebrow, no subtitle hero.
2. **KPI strip:** `grid gap-4 grid-cols-2 md:grid-cols-4 xl:grid-cols-[minmax(0,1.6fr)_repeat(4,minmax(0,1fr))]`. The Security Score tile comes first and spans 2 columns on mobile and 4 on md (a full-width band), then sits as the wider first cell on xl. This is the one asymmetry on the page and it is earned: the score is the answer, the counters are the evidence.
3. Section heading "Incidents" (title, 18px) with the open count beside it in `data` muted ("9 open"), then the feed panel.

No charts (out of scope). No 3-card hero. No centred anything.

**Incident detail (1440px):** header block full width, then `grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px]`.
- DOM order (which is also the mobile order): header, facts, recommended action, `<aside>` (resolution state, AI Analyst), event history, back link.
- On lg: facts, recommended action and event history sit in column 1; the `<aside>` sits in column 2 with `lg:row-span-3 lg:col-start-2 lg:row-start-1` and `lg:sticky lg:top-20 self-start`.

**Breakpoints:** test at 360, 390, 768, 1024, 1440. At 360px: no horizontal page scroll (`overflow-x: clip` is set on html and body in globals.css), KPI counters in 2 columns, feed rows stack (see Components), the aside follows recommended action. Grid tracks always use `minmax(0, 1fr)`, never bare `1fr`. Long hostnames and descriptions wrap (`min-w-0 break-words`, mono gets `overflow-wrap: anywhere` from the `data` utility).

## Elevation & Depth

Dark depth comes from lightness, not shadows: background, surface, surface raised, surface hover. Every panel has a 1px `border` hairline (the `surface` utility). Cards have no shadow.

One shadow token, `shadow-overlay`, for toasts and popovers only. No glassmorphism, no backdrop blur, no glow, no inner shadows.

## Shapes

One radius scale, base 6px: sm 4px (badges, engine chip), md 6px (buttons, inputs), lg 8px (panels, KPI tiles, analyst panel). `full` only for the score ring, timeline nodes and status dots. No pill buttons; badges are 4px-radius rectangles so they read as labels, not buttons.

## Components

**Security Score tile** (`kpi-cards.tsx`, first tile, `data-testid="kpi-score"` on the value):
- Layout: horizontal on xl and md (ring left, text right), the ring is 112px (`size-28`). On mobile the ring is 88px.
- Ring: an inline SVG, `viewBox="0 0 120 120"`, two circles at r=52 with `stroke-width="8"`, `fill="none"`, `stroke-linecap="butt"`. Track: `className="stroke-border-strong dark:stroke-border"` (the lighter hairline vanishes on white, so light mode uses the strong one). Arc uses the band colour, `stroke-dasharray={C}` and `stroke-dashoffset={C * (1 - score/100)}` where `C = 2 * Math.PI * 52`, rotated -90deg so it starts at 12 o'clock. Add `className="animate-score-draw"` and `style={{ "--arc-len": C }}`; it draws once over 700ms and is static under reduced motion. Server-rendered, no client JS.
- Bands (one function next to the score rule in `src/server/domain/security.ts`, not in the component): 90-100 **Strong** (resolved green), 75-89 **Guarded** (primary blue), 50-74 **Elevated** (medium amber), 0-49 **Critical** (critical red). The fresh seed (87) is Guarded.
- Centre of the ring: nothing (keeps the ring clean). To the right: label "Security Score" (label-caps), the value in `display` (36px, 600, tabular) rendered as `87<span class="text-lg text-muted-foreground font-medium">/100</span>` inside the test-id element so its text content is exactly `87/100` (no whitespace between nodes), then the band word with its severity icon in caption, e.g. `ShieldCheck` "Guarded". The SVG gets `aria-hidden="true"`; the text carries the meaning.
- The band word is never colour-only: it is the word plus the icon.

**KPI tiles** (Critical Threats, Warnings, Devices Protected, Events Analysed): `surface p-5`, min-height 112px. Row 1: label-caps label left, 16px icon right in subtle (`OctagonAlert`, `TriangleAlert`, `Server`, `Activity`). Row 2: the numeral in `kpi-numeral` (`text-3xl font-semibold tabular-nums`), the only content of the test-id element. Row 3 (caption, muted, optional): one plain qualifier, e.g. "unresolved", "high + medium", "monitored", "all time". Colour rules: Critical Threats numeral and icon turn `text-critical` only when the value is above 0; Warnings turn `text-high` only when above 0; zero renders in foreground. Devices and Events never take a severity colour. Tiles are not links (no filtering in scope), so they have no hover state.

**Severity badge** (`severity-badge.tsx`, shadcn Badge): inline-flex, 22px tall, `px-2 gap-1.5 rounded-sm border`, icon 12px (stroke 2.25) plus the label text `CRITICAL` / `HIGH` / `MEDIUM` in label-caps. Classes per severity: `bg-critical-tint text-critical border-critical/35`, `bg-high-tint text-high border-high/35`, `bg-medium-tint text-medium border-medium/35`. Fixed min-width `min-w-[5.75rem]` so the feed column aligns. Never a button, never hover styles.

**State badge** (`state-badge.tsx`, `data-testid="state-badge"`): same geometry, sentence case caption weight, so it never competes with severity.
- Open: `bg-card text-foreground border-input`, icon `CircleDot`.
- Investigating: `bg-investigating-tint text-accent-foreground border-primary/35`, icon `ScanSearch`.
- Resolved: `bg-resolved-tint text-resolved border-resolved/35`, icon `CircleCheck`.

**Incident feed** (`incident-feed.tsx`): one `surface` panel, `<ul>` with `divide-y divide-border`. Each `<li data-testid="incident-row">` holds one full-row `<Link>`:
- Desktop grid: `grid grid-cols-[6rem_minmax(0,1fr)_auto_7.25rem_1rem] items-center gap-4 px-4 py-3 min-h-14`. The state column is a fixed 7.25rem (fits "Investigating") with the badge `justify-self-end`, because each row is its own grid and an `auto` track there makes the timestamp column drift row to row. Columns: severity badge, then a two-line cell (title in body-strong foreground; hostname in `data` muted below), then the timestamp in `data-sm` subtle with `whitespace-nowrap` and `group-hover:text-muted-foreground` (subtle on the hover fill is 4.45:1, under AA), then the state badge, then a 16px `ChevronRight` in subtle.
- Under 768px: `grid-cols-[minmax(0,1fr)_auto]`. Line 1 severity badge left, state badge right; line 2 the title spanning both columns with the hostname in `data` muted under it; line 3 the timestamp in `data-sm` subtle. (Amended SLICE-2: hostname and timestamp on separate lines; a dot-joined line wraps unpredictably at 360px.) Chevron hidden.
- Hover: `bg-muted`. Focus: `focus-visible:outline-2 outline-ring -outline-offset-2` (inset, so the ring is not clipped by the panel radius). Transition `background-color` 120ms ease-standard.
- Unresolved Critical rows add a 2px inset left rule `shadow-[inset_2px_0_0_var(--critical)]`. This is the only row accent, used only for Critical, and it is an extra cue on top of the badge.
- Resolved rows: title in muted-foreground (still 7:1), badges unchanged. They sit at the bottom by the sort rule.
- Empty: inside the panel, left-aligned at 20px padding, `ShieldCheck` 20px in resolved, "No incidents recorded." in body-strong, and one muted line "New detections will appear here." Not a centred illustration.

**Incident detail header**: severity badge and state badge (`data-testid="incident-state"`) on one row, then `<h1>` in headline (`text-2xl`, 24px at every width), then a meta row in `data-sm` subtle: "Detected Oct 09, 2026, 23:59 UTC" and "Last updated ..." (`data-testid="incident-updated"`), separated by a 1px border-strong vertical rule, wrapping on mobile.

**Facts list** (`<dl>` in a `surface` panel): `grid grid-cols-[8.5rem_minmax(0,1fr)] gap-x-4 gap-y-3`; on mobile terms sit above values (`grid-cols-1`, gap-y 1 within a pair). Terms in label-caps. Values: device hostname in `data` foreground with the kind in caption muted ("workstation"), device IP in `data` (`data-testid="device-ip"`), OS in body muted, incident IP in `data` foreground (`data-testid="incident-ip"`), timestamp in `data`. Every IP and hostname is selectable text, never truncated without the full value available.

**Resolution state** (`state-buttons.tsx`): a panel titled "Resolution state" (label-caps). The `role="group"` holds three equal buttons, stacked full-width below sm and in a row from sm (`grid grid-cols-1 gap-2 sm:grid-cols-3`; at 360 a row leaves 91px per button and "Investigating" overflows), each with its state icon (`CircleDot`, `ScanSearch`, `CircleCheck`) and label. Current: default (primary) variant, `aria-pressed="true"`, `disabled` via Base UI (`aria-disabled`/`data-disabled`) but at full opacity (only non-current buttons get `data-disabled:opacity-50`) so the current state does not look broken. Others: outline. All three use Base UI `focusableWhenDisabled` so keyboard focus never drops to `<body>` when a button disables (pending, or becoming current). While pending all are disabled and the clicked one shows a 14px `Loader2` spinning in place of its icon, so the width never jumps. Success and error feedback is a sonner toast on surface raised with `shadow-overlay`, using the house icons from `ui/sonner.tsx` (`CircleCheckIcon` success, `OctagonXIcon` error). Tone the icon, not the toast: success icon `text-resolved`, error icon `text-critical`; text stays popover-foreground. On lg this panel lives in the detail `<aside>` (lands with the AI Analyst in SLICE-4).

**Recommended action**: a `surface` panel titled "Recommended action" (label-caps) with the text in body-lg foreground (`data-testid="recommended-action"`), and a 16px `ArrowRight` in primary before it. One sentence, no list.

**AI Security Analyst panel** (`analyst-panel.tsx`, `data-testid="analyst-panel"`): `bg-surface-raised border border-border rounded-lg p-5`, the only raised panel on the page, which is what sets it apart (not a gradient, not sparkles, not a side stripe).
- Header row: `ScanSearch` 18px in primary, "AI Security Analyst" in title, and the engine badge right-aligned (`data-testid="analyst-engine"`): `font-mono text-xs uppercase tracking-wide`, 22px, rounded-sm, border-input, muted text, with `Cpu` 12px for "Local AI" and `ListChecks` 12px for "Rule-based". The engine label is honest metadata, not a marketing chip. The badge is `shrink-0 whitespace-nowrap` and the title `min-w-0`: at 360 the title wraps to two lines, the badge never does.
- Body: three sections separated by 16px, each with a label-caps heading ("What happened", "Why it matters", "Recommended steps"). Prose in body-lg (16px, 1.6) foreground, max 68ch.
- Steps: `<ol>` where each `<li data-testid="analyst-step">` is a `grid grid-cols-[1.5rem_minmax(0,1fr)] gap-2`; the number is in `data` primary (`1.`, `2.`, rendered by CSS counter or the index, not padded "01"), the text in body foreground. 8px between steps.
- Resolved incidents: the panel keeps the same chrome; the text adapts (domain logic). Do not grey the panel out.
- Loading (`AnalystSkeleton`): same panel chrome, header with the title, then the text "Analysing incident..." in muted body with `aria-live="polite"`, then skeleton blocks shaped like the result so nothing jumps when it streams in: three sections 16px apart, each a `h-3 w-24` label skeleton over lines (2, 3, then 4 step lines). `bg-muted`, 1.6s pulse, static under reduced motion. A slow Local AI answer (up to the 15s timeout) sits here; the rest of the page never waits for it.

**Event history timeline** (`event-history.tsx`): a `surface` panel. Header row: "Event history" (title) and the count in `data` muted ("14 events"). The `<ol>` is a vertical timeline:
- Each `<li data-testid="event-row">` is `grid grid-cols-[1rem_minmax(0,1fr)] gap-3` on mobile and `grid-cols-[11.5rem_1rem_minmax(0,1fr)] gap-3` on md+. Columns: timestamp (`data-sm` subtle, `whitespace-nowrap`; on mobile it moves above the message inside the text column), the spine column, the message (body foreground, wraps). If the event has a source IP that the message text does not already contain, append it after the message in `data` muted; never print the same IP twice.
- Spine: a 1px `bg-border-strong` line through the spine column (absolute, full row height, the first row's line starts at its node, the last row's ends at its node). Node: 9px circle, `bg-card border-2 border-border-strong`, `top-3.5`; the spine's first/last offsets are the node centre (`1.125rem`), an allowed arbitrary value because it is geometry derived from the node, not a spacing token. The first event (the trigger) uses `border-primary`; nothing else is coloured, because events have no severity of their own.
- Rows are 8px apart (py-2). Oldest first.
- Empty: "No events recorded" in muted body, left-aligned, with `History` 16px in subtle.

**Buttons**: base-nova Button. Primary is the watch-blue fill with ink text, at most one per view region. Outline: `border-input bg-card`. Ghost for header icon buttons. Height 36px (32px for `size="sm"`), radius md. Disabled: 50% opacity via `data-disabled:opacity-50` (Base UI sets `aria-disabled` and `data-disabled`, not the native `disabled` attribute, because of `focusableWhenDisabled`); the current-state button keeps full opacity. Use `render={<Link/>}` for link-buttons, never `asChild`.

**Back to dashboard**: a ghost link-button with `ArrowLeft` 16px, once, at the bottom of the detail page (spec).

### States
- **Loading** (`app/loading.tsx`): skeletons that match the real layout: the KPI strip (one wide tile with a 112px circle skeleton, four tiles) and 6 feed rows inside a panel. `bg-muted`, 1.6s opacity pulse, static under reduced motion. Never a centred spinner.
- **Loading, incident detail** (`app/incidents/[id]/loading.tsx`): mirrors the detail grid, `grid gap-4 lg:grid-cols-[minmax(0,1fr)_400px]`: facts and recommended-action skeleton panels and history rows in column 1; an `<aside>` skeleton in column 2 (`lg:col-start-2 lg:row-span-3 lg:row-start-1 self-start`) holding the resolution panel skeleton and the `AnalystSkeleton` itself. Same DOM order as the page, so mobile stacks the same way.
- **Empty**: feed empty and timeline empty as described above; KPIs show 100/100 (Strong band, resolved green arc), 0, 0 in foreground.
- **Error** (`app/error.tsx`): a `surface` panel, `CircleAlert` 20px in critical, "Something went wrong." in title, one muted line "The console hit an unexpected error. Your data is unchanged.", primary "Try again" button. Never print `error.message`.
- **Not found** (`app/not-found.tsx`): `SearchX` 20px subtle, "Incident not found" (headline), "It may have been removed or the link is wrong." (muted), outline link-button "Back to dashboard" with `ArrowLeft`.

### Motion
Durations: fast 120ms (hover, press), base 180ms (toasts, popovers), slow 240ms. Easing `cubic-bezier(0.2, 0, 0, 1)` (`ease-standard`). The only entrance animation is the score arc draw (700ms, once). No count-up numbers, no pulsing alert dots, no page transitions, no parallax. Under `prefers-reduced-motion: reduce` every animation and transition drops to 0.01ms (globals.css) and the arc renders at its final value.

### Accessibility
- Visible focus on every interactive element: 2px `--ring`, 2px offset (inset on full-width feed rows). Set globally in globals.css; do not remove `outline` anywhere.
- Keyboard: Tab reaches every feed row in sort order, then the state buttons, then back link. Enter opens a row. The state group is a set of real buttons with `aria-pressed`.
- Contrast: all text pairs in this file are 4.5:1 or better in both themes; non-text UI (input borders, ring) 3:1 or better. Verified numbers are in `.pipeline/design.md`.
- Colour is never alone: severity = icon shape + word + colour; state = icon + word + colour; score band = word + icon + colour.
- Touch targets 24px minimum (WCAG 2.5.8); feed rows are at least 56px.
- Icons next to text are `aria-hidden`. Icon-only buttons need an `aria-label`.
- Timestamps always carry "UTC" in the text.

## Do's and Don'ts

Do:
- Use tokens only: `bg-card`, `bg-surface-raised`, `text-muted-foreground`, `text-subtle`, `text-critical`, `bg-high-tint`, `border-border-strong`, `font-mono`, `data`, `label-meta`. Any new value goes into `globals.css` first.
- Put every IP, hostname, timestamp, incident id and OS build in Red Hat Mono.
- Pair every severity with its icon and its uppercase word; every state with its icon and word.
- Keep chrome monochrome; let severity be the only loud colour on screen.
- Write copy like an analyst: short, specific, sentence case ("Mark as resolved" is a button label, "Incident marked Resolved" is a toast).
- Test both themes at 360, 390, 768, 1024 and 1440px.

Don't:
- No neon, glow, scanlines, CRT effects, matrix rain, glitch text, hex-grid backgrounds, radar sweeps, skulls, padlock clip-art or "hacker" green.
- No purple-blue gradients, gradient text, mesh/aurora backgrounds or glassmorphism.
- No centred hero followed by a 3-card grid; no marketing hero at all, this is a console.
- No emoji, anywhere, including toasts and analyst text.
- No `Sparkles` icon for the analyst; no "magic" language. It is an analyst, not a wizard.
- No eyebrow labels above headings, no "01 / 02 / 03" section numbers.
- No colour-only signals, no red text for anything that is not Critical (form errors are the one exception and they carry `CircleAlert` plus text).
- No hardcoded hex, rgb or px font sizes in components; no Inter or Geist (siblings use them).
- No side-stripe borders on cards (the critical row rule is the single sanctioned inset accent).
- No count-up animations or pulsing badges; an incident is not more urgent because it blinks.
