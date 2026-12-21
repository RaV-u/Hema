# Atmospheric Wave Engine

The visual signature of HEMA is a luxury atmospheric canvas featuring floating radial gradient wave orbs and fixed dot-grid textures.

---

## 🌊 Technical Architecture

- **Component**: `src/components/WaveBackground.jsx`
- **Variants**:
  - `hero`: 3 floating ambient orbs + SVG flowing boundary wave curves.
  - `subtle`: 2 scaled ambient orbs for inner page heroes.
- **Keyframe Drift**:
  - `waveFloat1`: 14s alternate ease-in-out drift.
  - `waveFloat2`: 18s alternate ease-in-out drift.
  - `waveFloat3`: 20s alternate ease-in-out drift.
- **Dot-Grid Canvas**: Fixed 32px radial dot matrix on the `<body>` element providing atmospheric depth.

---

## Design Rationale

### Near-black surface

The dark theme uses `#0C0C0C` for the page rather than a lighter grey. The
`#161616` and `#202020` background tokens provide separation for content
without relying on heavy borders. This is an OLED-friendly near-black, not
a claim that the pixels are fully off.

### Soft crimson layers

The three hero orbs (`wave-orb-1`, `wave-orb-2`, `wave-orb-3`) use radial
gradients and an 80px blur in `src/App.css`. In dark mode the gradient centres
use crimson `rgba(224,45,64,...)` with alpha values 0.11, 0.08 and 0.07
respectively. The gradients fade to transparent so the accent is atmospheric,
not a solid patch behind the content. `WaveBackground.jsx` marks the decoration
`aria-hidden="true"`.

The body texture in `src/index.css` is a fixed 32px by 32px radial dot grid:
1px dots with dark-theme crimson at 0.07 alpha. It adds depth without adding
meaning or distracting from the donor information.

### Text contrast

The nominal dark-theme text tokens against the flat `#0C0C0C` page background
have these calculated sRGB contrast ratios:

| Token | Colour | Ratio |
| :--- | :--- | ---: |
| `--color-text-primary` | `#F0F0F0` | 17.17:1 |
| `--color-text-secondary` | `#A8A8A8` | 8.23:1 |
| `--color-text-muted` | `#686868` | 3.51:1 |
| `--color-text-placeholder` | `#505050` | 2.43:1 |

[WCAG 1.4.3](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)
requires at least 4.5:1 for ordinary text and 3:1 for qualifying large text.
Primary and secondary text clear that threshold on the flat background;
muted and placeholder tokens do not clear 4.5:1. Do not use the weaker colours
for essential instructions or as substitutes for visible field labels.
Measure the actual foreground and composited background (including orbs,
surface tokens and hover states) when reviewing a new component; the table
alone is not an accessibility audit.
