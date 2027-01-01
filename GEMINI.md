---
description: Visual brand, 3D graphics direction, and show-don't-tell design rules for iambrucedavis.com.
---

# iambrucedavis.com — Personal Brand & Visual Rules

Whenever designing, editing, or adding pages, components, 3D stages, or visual assets in this repository, **load and follow the `bruce-visual-brand` skill** (`~/.gemini/config/skills/bruce-visual-brand/SKILL.md`).

## Core Standards for This Site

1. **Visual Language:** Banksy street-art spray-stencil printmaking paired with real-time Three.js / WebGL / GLSL 3D spatial visualization.
2. **Show, Don't Tell:** Keep UI copy crisp and scannable—short headline, one-sentence caption, and visual proof metrics or interactive controls. Never re-introduce multi-paragraph cards or prose walls on primary views (tuck optional deep notes behind disclosure toggles or drawers).
3. **New Art Assets:** All new illustrations in `public/stencils/` must follow the Banksy spray-stencil recipe (1:1 square, pure `#FFFFFF` background, matte black spray-stencil cutouts + fine overspray, **one** spot color from Crimson `#C8102E`, Ochre Gold `#C9931B`, Noir Slate `#2B6CB0`, or Emerald `#047857`, generous white margin, zero text).
4. **3D Graphics & Shaders:** Reuse `src/components/BanksyRelief3D.tsx` (die-cut GLSL volumetric extrusion + chroma-separated 3D spot-color pop-out) and `src/components/EvidenceWallCanvas3D.tsx` (GLSL spotlight wall + `fwidth()` OpenGL perspective floor) instead of abstract placeholder primitives or flat square image boards.
5. **Typography & Tokens:** Keep `Space Grotesk` (display), `Plus Jakarta Sans` (body), and `JetBrains Mono` (telemetry/controls), supporting both Darkroom (default) and Archival Light Mode plus Plain English / Technical lenses and `prefers-reduced-motion`.
