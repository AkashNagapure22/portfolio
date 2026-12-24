# Design System

The live portfolio uses a shared editorial interface system ("Signal Atelier") with a deep graphite canvas, restrained chartreuse and mint accents, quiet grid texture, and legible Manrope / DM Sans / IBM Plex Mono typography. The visual language is intentionally calmer than the earlier neon glass treatment so project evidence and technical writing stay prominent. The responsive stylesheet is `public/assets/css/ai-portfolio.css`; `tools/apply-templates.mjs` installs it consistently across the static page set.

The older Cyber-Nexus token reference below documents the original utility palette and remains useful when interpreting legacy Tailwind classes. It is not the current visual direction.

The design system has two layers:

1. **Token reference — "Cyber-Nexus"** (Material You / Material Design 3 semantics):
   the palette, type scale, shape and elevation tokens that were specified for the
   project. They live in this file — the former duplicate copies in `pages/` and
   `images/` were removed.
2. **Application** — how those tokens are realised in the live portfolio. The site
   is built with Tailwind utility classes, so the tokens act as the conceptual
   reference and Tailwind classes are the implementation.

---

## Legacy Token Reference — Cyber-Nexus

```yaml
name: Cyber-Nexus
colors:
  surface: '#131315'
  surface-dim: '#131315'
  surface-bright: '#39393b'
  surface-container-lowest: '#0e0e10'
  surface-container-low: '#1c1b1d'
  surface-container: '#201f21'
  surface-container-high: '#2a2a2c'
  surface-container-highest: '#353437'
  on-surface: '#e5e1e4'
  on-surface-variant: '#b9cacb'
  inverse-surface: '#e5e1e4'
  inverse-on-surface: '#313032'
  outline: '#849495'
  outline-variant: '#3a494b'
  surface-tint: '#00dbe7'
  primary: '#e1fdff'
  on-primary: '#00363a'
  primary-container: '#00f2ff'
  on-primary-container: '#006a71'
  inverse-primary: '#00696f'
  secondary: '#ebb2ff'
  on-secondary: '#520072'
  secondary-container: '#b600f8'
  on-secondary-container: '#fff6fc'
  tertiary: '#f9f5ff'
  on-tertiary: '#1100a9'
  tertiary-container: '#d8d7ff'
  on-tertiary-container: '#4241f5'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#74f5ff'
  primary-fixed-dim: '#00dbe7'
  on-primary-fixed: '#002022'
  on-primary-fixed-variant: '#004f54'
  secondary-fixed: '#f8d8ff'
  secondary-fixed-dim: '#ebb2ff'
  on-secondary-fixed: '#320047'
  on-secondary-fixed-variant: '#74009f'
  tertiary-fixed: '#e1e0ff'
  tertiary-fixed-dim: '#c0c1ff'
  on-tertiary-fixed: '#07006c'
  on-tertiary-fixed-variant: '#2316de'
  background: '#131315'
  on-background: '#e5e1e4'
  surface-variant: '#353437'
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 8px
  container-margin: 24px
  gutter: 16px
  section-gap: 64px
```

### Type scale (spec)

| Token | Family | Size | Weight | Line height | Tracking |
|---|---|---|---|---|---|
| `display-lg` | Space Grotesk | 48px | 700 | 1.1 | -0.02em |
| `display-lg-mobile` | Space Grotesk | 32px | 700 | 1.2 | — |
| `headline-md` | Space Grotesk | 24px | 600 | 1.3 | — |
| `body-lg` | Inter | 18px | 400 | 1.6 | — |
| `body-md` | Inter | 16px | 400 | 1.5 | — |
| `label-sm` | Geist | 12px | 500 | 1 | 0.1em |

### Current Brand & Style

The interface presents an engineer's field journal: measured, precise, and quietly technical. A faint grid and low-opacity 3D field add depth without competing with content. Cards use soft graphite surfaces and fine borders rather than bright glass panels; accent color marks actions, labels, and useful signals.

### Colors

The production palette pairs near-black graphite with warm off-white text, restrained chartreuse for primary actions, and mint for technical emphasis. Purple-to-cyan gradients are retained only where they are part of existing content or interactions.

### Typography

- **Headlines:** **Manrope** for section and interface headings; **Instrument Serif**
  for the landing-page name to add editorial contrast.
- **Body:** **DM Sans** — readable at long-form and interface sizes.
- **Data/technical:** **IBM Plex Mono** — metadata, technical labels, and micro-copy.
- **Visual treatment:** crisp text without glow or glitch effects; a brief
  reduced-motion-aware entrance reveal anchors the landing hero.

### Layout & Spacing (spec)

A fluid responsive grid prioritizes readable line lengths, a generous desktop hero, and compact content cards. On smaller screens the layout collapses to a single column, reduces decorative motion, and keeps interactive controls touch-friendly.

### Elevation & Depth

Depth comes from layered graphite surfaces, restrained borders, and soft shadows. The page-wide grid and background canvas remain decorative and low-contrast.

### Shapes

Cards use a consistent 18px radius; buttons and status pills use rounded geometry for clear touch targets.

### Components

- **Cards:** graphite surfaces, restrained borders, and soft elevation shadows.
- **Primary actions:** chartreuse fill with dark text; secondary actions use a
  subtle outline and neutral surface.
- **Inputs:** recessed dark surfaces with a clear focus border and visible
  keyboard focus.
- **Status labels:** compact IBM Plex Mono text with a steady, non-pulsing marker.
- **Motion:** brief hover transitions; the desktop hero portrait responds to
  pointer position and returns to rest on exit. Project cards enter in a slow
  left-to-right stagger in a horizontally scrollable row. Work-history roles
  sit in a keyboard-navigable role rail beside a shared details panel, which
  stacks below the role list on mobile. Nonessential movement respects
  reduced-motion preferences. Secondary navigation is
  grouped in a keyboard-native Explore menu, and the field-notes strip stays
  static.

## Reference

![Design reference — shipped landing page](images/design-reference.png)

The screenshot above documents the earlier token set and is kept as a historical
reference; the current live theme is described above.