# A+S Design Studio — Editorial Design System

This design system translates the editorial architecture publication language of the primary visual reference (`https://madegood.space/`) for **A+S Design Studio** (`@aplussdesign.studio`, Hyderabad).

---

## 1. Colour Tokens

| Token | Value | Role |
|---|---|---|
| `--bg-paper` | `#F5F2EB` | Primary warm paper-white / soft ivory page ground |
| `--bg-paper-alt` | `#EDE8DD` | Secondary tinted editorial surface (notes, cards, drawers) |
| `--bg-model` | `#EFECE4` | 3D architectural stage ground (harmonised with paper canvas) |
| `--bg-ink-surface` | `#1C211D` | High-contrast dark surface for media frames and active pills |
| `--ink-primary` | `#1A1D1A` | Primary body copy and editorial display headings |
| `--ink-secondary` | `#4E524B` | Subheadings, captions, secondary prose |
| `--ink-muted` | `#74776E` | Metadata, figure numbers, subtle technical labels |
| `--accent-olive` | `#3D4F3C` | Muted forest-olive accent for active links, pins, selected states |
| `--accent-olive-soft` | `#E3E7DE` | Soft olive tint for prompt pills, active filters, subtle tags |
| `--accent-clay` | `#9A6347` | Warm architectural terracotta/oak note for selected material indicators |
| `--rule-hairline` | `#D7D0C3` | Fine 1px editorial dividers, table rules, frame borders |
| `--rule-strong` | `#A69F91` | Interactive control borders and active focus dividers |

### Contrast & Legibility Rules
- Primary text (`#1A1D1A`) on paper (`#F5F2EB`) maintains > 13:1 WCAG AAA contrast.
- Muted labels (`#63675E` minimum when used for readable text, `#74776E` only on large/bold uppercase ≥ 11px) stay ≥ 4.5:1 where interactive.
- Focus rings use a 2px solid `#3D4F3C` outline with 3px offset so keyboard navigation is unmistakable on both ivory and dark media surfaces.

---

## 2. Typography

No external font network dependency is required; the stack renders reliably offline and in restricted environments while maintaining editorial warmth and technical precision.

| Role | Font Family Stack | Scale & Leading | Tracking |
|---|---|---|---|
| Display Serif | `'Iowan Old Style', 'Palatino Linotype', 'Book Antiqua', Georgia, serif` | Hero `clamp(2.6rem, 5.2vw, 4.75rem)` / `1.02`<br>Section `clamp(2rem, 3.6vw, 3.25rem)` / `1.08`<br>Card `clamp(1.35rem, 2vw, 1.85rem)` / `1.18` | `-0.025em` to `-0.015em` |
| Editorial Sans | `'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif` | Lead `clamp(1.05rem, 1.35vw, 1.25rem)` / `1.52`<br>Body `1rem` (`16px`) / `1.6`<br>Small `0.875rem` / `1.5` | `0` to `-0.01em` |
| Technical Mono | `'JetBrains Mono', 'SFMono-Regular', ui-monospace, Consolas, monospace` | Figure / Metadata `0.72rem`–`0.78rem` / `1.35` | `+0.08em` to `+0.14em` (uppercase) |

---

## 3. Grid, Spacing & Proportions

- **Outer container:** `width: min(1320px, 90vw); margin-inline: auto;` (generous 5vw+ outer breathing room on desktop).
- **12-column editorial desktop grid:** `grid-template-columns: repeat(12, minmax(0, 1fr)); gap: clamp(16px, 2vw, 28px);`
- **Vertical rhythm:**
  - Section padding: `clamp(64px, 8.5vw, 128px)`
  - Hairline-separated blocks: `1px solid var(--rule-hairline)`
  - Quiet whitespace precedes and follows every major architectural figure.
- **Image & Frame Ratios:**
  - Opening architectural frame: `16 / 9` (desktop max-height capped cleanly so metadata + discovery input remain visible above the fold).
  - Staggered service visuals: alternating `4 / 3` and `3 / 2` frames.
  - Featured project sequence: varied editorial ratios (`16 / 10`, `4 / 5`, `3 / 2`) — never a uniform card grid.
  - Library thumbnails: `4 / 3` framed with generous captions below, never overlaid with noisy badges.

---

## 4. Figure Numbering & Annotation Rules

- **Figure numbers:** Monospaced uppercase prefix: `FIG. 01 / THE EXISTING HOUSE`, `FIG. 02 / PLAN & STRUCTURE`, etc.
- **Captions & Metadata:** Separated by a fine hairline rule or aligned to an adjacent editorial column (`key : value` pairs in monospace + sans).
- **3D Leader Lines:** Thin `1px` SVG leader lines (`#3D4F3C` or `#1A1D1A` at 65% opacity) with a 3px anchor dot projected from 3D world coordinates (`Vector3.project(camera)`). Limited to 2–3 active callouts per chapter so geometry stays clear.
- **Concept Provenance Rule:** Every conceptual 3D study, AI Flow exterior study, and stock interior clip is explicitly tagged `CONCEPT STUDY` or `STOCK REFERENCE` until A+S Design Studio supplies approved client photography.

---

## 5. Motion, Accessibility & Fallback Rules

- **Single Scroll Conductor:** Document scroll maps deterministically to `progress ∈ [0, 1]`. Scrolling up reverses every transform, camera stop, and callout identically.
- **Reduced Motion (`prefers-reduced-motion: reduce`):** Disables continuous camera smoothing and CSS transitions; presents discrete chapter/station controls that snap cleanly between architectural states.
- **No-WebGL Fallback:** Renders a crisp SVG architectural axonometric/plan fallback alongside poster photography and keeps all chapter navigation, room specs, library filtering, and enquiry controls functional.
