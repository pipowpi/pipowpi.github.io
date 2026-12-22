# Visual & Illustration Guidelines

> **Scope:** Visual craft, illustration medium selection, color restraint, and motion discipline across `pipowpi.github.io`. Extends `MASTER.md` with explicit guardrails against generic "AI-generated" wireframe UI.

---

## 1. Core Philosophy: Soul Over Decoration

Every visual element must earn its place through **character, clarity, or engineering truth**.

- **Intentionality:** Illustrations anchor major storytelling surfaces (Hero, Selected Work, About, Inspiration). They are never filler pasted beside copy.
- **No "GPT-slop" tropes:** Avoid 1px/2px dark-mode wireframe boxes with glowing arrows, cyan-to-purple gradients, floating neon nodes, or generic SaaS isometric vectors.
- **Breathing room first:** Generous negative space and quiet `#121316` / `#F4F4F2` paper surfaces let typography (`Bitter` + `Fira Sans`) and focal artwork lead.

---

## 2. Medium Selection Matrix

Match the visual medium to what the surface actually needs:

| Surface | Medium | Why |
|---|---|---|
| **Hero & Personal Identity** | WebGL2 Terrain (`terrain.js`) + Screenprint Portrait (`gopi-*.webp`) | Establishes spatial depth and human presence without noisy UI chrome. |
| **Selected Work & Storytelling** | **2-to-3 Ink Editorial Screenprint / Risograph Raster Art** (`assets/img/*.webp`) | Carries mood, silhouette, and tactile warmth that gut-coded SVGs cannot fake. |
| **Technical ADRs & System Specs** | **Blueprint Schematic Diagrams** (`.blueprint-well` + `StaticDiagram`) | Shows genuine topology, data flow, or hardware pipelines where labels carry real meaning. |
| **UI Navigation & Inline Actions** | **Crisp Monochrome / Single-Accent Icons** (`Icon`, `BrandIcon`) | Pure silhouette clarity at 14–20px; zero continuous idle animation. |

### Raster Visual Art Direction & Approved References
- **Layout, Rhythm & Premium Restraint (`mobbin.com/mcp`):** One focused idea per band, wide vertical breathing room, whisper-quiet surface contrast (two clean tones + soft hairlines), and real artifacts/screens—never nested blueprint grids, uppercase micro-badges (`SYSTEM VIEW`), or dense multi-border chrome around every visual.
- **Textured Lo-Fi Atmospheric Editorial (DeeKay Kwon — *Grew Up Unfortunately*):** Muted slate/concrete architectural environments, grounded 2D cel character linework, subtle optical prism/rainbow light refractions, chromatic aberration, and halftone/film grain. Use **sparingly** (1–2 human/storytelling moments such as `/about/` or a single quiet vignette), never everywhere.
- **Playful Organic Line-Art & Soft Tactile Characters (Doodles / Tolan):** Expressive, rounded ink outlines (Doodles) or soft matte-clay tactile characters interacting with UI frame edges (Tolan). Use **only** as rare, high-personality accents (e.g., an easter egg, `404`, or a small `/about/` personal touch) adapted to the Graphite/Paper palette—never as full-bleed pastel explosions on technical pages.
- **Engineering Field Notebook / Open Spread (Matthew Yu — *Personal Site Hero*):** An open physical sketchbook/dossier spread floating on generous negative space with soft natural shadow—treating case studies as tactile, lived-in engineering notebooks (hand-drawn/printed schematics, margin notes, stamps) rather than flat wireframe boxes.
- **Engineering Case Studies:** Never use diagram-as-cartoon metaphors (robot arms, conveyor-belt factories, title puns) or generic dark-mode stock tech renders. Prefer either the **open field-notebook spread** framing or **no decorative illustration at all** (letting typography, metrics, and clean schematics carry the section).

---

## 3. Color & Monochrome Restraint

- **90% Quiet Surface:** `--paper`, `--sheet`, `--ink`, `--lead`, and `--rule` carry the layout.
- **One Action Accent:** Amber (`--accent`) signals interactive affordances, active navigation, and primary focal highlights.
- **Stage Colors Are Semantic Only:** `--pink`, `--teal`, `--coral`, and `--lime` differentiate series inside timelines, career charts, and interactive stack tabs.
  - **Do not** apply multi-color top rules, left-rail dots, or tinted background washes across static card grids.
  - **Do not** use color as the sole status indicator; pair with shape, pattern, or text.

---

## 4. Stillness & Motion Discipline

- **Retire Idle Loops:** Static page-header icons (`ActionIcon`), portrait status dots, and decorative badges stay **still**. Continuous ambient loops near dense text create visual fatigue.
- **Purposeful Motion Only:** Reserve motion for:
  1. User-initiated transitions (`@view-transition`, `<dialog>` shared-element morphs, tab switches, interactive diagram steps).
  2. The WebGL2 hero terrain (`terrain.js`), which pauses automatically off-screen.
- **Compositor-Safe Scrolling:** Never hijack `wheel` events or override native macOS/trackpad momentum scrolling on the main thread.
- **Accessibility:** Every transition and animation respects `prefers-reduced-motion: reduce` and the footer `data-motion="off"` toggle.

---

## 5. Pre-Delivery Guardrails

1. **Token Purity (`npm run check`):** Zero raw hex colors (`[#...]`) or pixel font sizes (`text-[...px]`) in `src/**/*.jsx`.
2. **No Hover Lift:** Cards use subtle border/background transitions (`150ms–280ms`), never `translateY` lift or drop shadows.
3. **NDA & Confidentiality:** Keep proprietary work (`/work/rtx-ci/`, `/work/xpresso/`, `open-ci`) strictly generalized (`PATTERN · SANITIZED`).
4. **Dual-Theme & Viewport Check:** Verify both `dark` and `light` themes from `390px` to `1440px`, and run `npm run check && npm run build` after every edit.
