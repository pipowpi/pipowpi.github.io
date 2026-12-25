# Gopi Krishna Kanugula · Portfolio

Personal engineering portfolio live at **[pipowpi.github.io](https://pipowpi.github.io/)**.

Static-prerendered **React 19 + Tailwind CSS v4 + esbuild** site with zero runtime framework overhead on reading pages, lazy-loaded WebGL2 visuals, and automated Playwright, accessibility, and speed-budget gates in CI.

---

## Architecture

```mermaid
flowchart LR
  subgraph Sources["Source & Content"]
    D["src/data/*.js"]
    P["content/posts/*.md"]
    R["resume/resume.tex"]
  end

  subgraph Build["Static Build (scripts/build.mjs)"]
    SSR["React SSR Prerender"]
    TW["Tailwind v4 + esbuild"]
    OG["OG Cards (scripts/og.py)"]
  end

  subgraph Output["dist/ (Zero-JS Baseline)"]
    HTML["Static HTML Pages"]
    ISL["Lazy Islands & WebGL2"]
  end

  subgraph CI["GitHub Actions Gate"]
    CHK["check + Playwright + a11y + Speed"]
    GHP["GitHub Pages"]
  end

  D & P & R --> SSR & TW --> HTML & ISL --> CHK --> GHP
  HTML --> OG --> GHP
```

- **Zero-JS baseline:** Every route prerenders to plain HTML in `dist/` and remains readable with JavaScript off.
- **Selective hydration:** Only `CareerRun` (`/work/`) and `PostFilter` (`/writing/`) hydrate React. Everything else runs on lightweight vanilla JS (`src/entry-client.jsx`).
- **On-demand heavy modules:** WebGL2 Career Terrain (`src/terrain.js`), 3D FLAME vs. GNM head viewer (`src/head-viewer.js`), and the `⌘K` jump palette (`src/palette.js`) load only when needed.

---

## Site Map

| Route | Focus | Interactive Pieces |
| :--- | :--- | :--- |
| `/` | Home | 3D WebGL2 career terrain (mobile SVG elevation trail), selected work, featured project bands |
| `/work/` | Industry experience | `CareerRun` interactive timeline (`React` island) + NDA-safe `Before / After` shift overviews (`/work/rtx-ci/`, `/work/xpresso/`) |
| `/projects/` | Research & systems | 3-tier lab index: SMIRK Photo/Clay wipe, ShowMe-Bench mode chart, RISC-V `C1-C5` cycle trace, Lecture Scribe `32 GB` memory scrubber, Lab Ledger, and `<dialog>` spec sheet |
| `/about/` | Background & stack | Bio, stats, education, Right Now strip, Core daily stack band, collapsing Focus Lens + live tool search |
| `/writing/` | Lab notes | Markdown posts (`marked`) with topic filtering (hidden from nav while `0` posts are published) |
| `/styleguide/` | Internal reference | Design tokens, type scale, controls, and diagrams (unlinked, `noindex`) |

---

## Quick Start

Requires **Node.js 20+**.

```bash
npm install

npm run dev              # Watch src/ + content/ and rebuild drafts into .preview/
npm run build            # Production build (published posts only) into dist/
npm run preview          # Serve dist/ at http://localhost:8000
npm run check            # Validate data integrity, resume sync, icons, and tokens
```

---

## Repo Map

```text
.
├── src/
│   ├── data/            # Content & metadata (site.js, home.js, career.js, work.js, projects.js, about.js)
│   ├── pages/           # Route layouts (Home, Work, CaseStudy, Projects, About, Writing, Post)
│   ├── components/      # Shared UI, diagrams, charts, BrandIcons sprite, visual widgets
│   ├── islands/         # Client-hydrated React islands (CareerRun, PostFilter)
│   ├── entry-client.jsx # Vanilla JS interactions (theme, motion, modals, filters, scrubbers)
│   ├── terrain.js       # Lazy WebGL2 career terrain
│   ├── head-viewer.js   # Lazy WebGL2 FLAME vs. GNM 3D head mesh viewer
│   └── styles.css       # Graphite dark/light tokens, typography, and component styles
├── content/posts/       # Markdown posts (set draft: false to publish)
├── resume/resume.tex    # LaTeX resume source (synced against src/data/career.js in CI)
├── assets/              # Self-hosted WOFF2 fonts, WebP images, packed 3D .bin meshes
├── scripts/             # build.mjs, check.mjs, og.py
└── tests/               # Playwright layout, accessibility (axe), speed, and visual diff suites
```

---

## Workflows & Reference

<details>
<summary><strong>Publishing a new post</strong> (<code>content/posts/&lt;slug&gt;.md</code>)</summary>

Create a Markdown file in `content/posts/`:

```markdown
---
title: Fitting a 27B LLM and 8B VLM into 32 GB Unified Memory
summary: Stage-isolated execution, disk checkpoints, and explicit model unloading on Apple Silicon.
date: 2026-12-20
read: 6 min
tags: Systems, Local AI
draft: false
---

Opening paragraph here.
```

- Set `draft: true` to hide a post from production builds (still visible via `npm run dev` and `npm run build:preview`).
- Optional frontmatter: `diagram: <name>` and `caption: <text>` attach an SVG diagram from `src/components/Diagrams.jsx`.

</details>

<details>
<summary><strong>Updating the resume</strong> (<code>resume/resume.tex</code>)</summary>

- Edit `resume/resume.tex` and run `npm run resume` (requires `latexmk`) to compile `assets/files/Gopi-Krishna-Kanugula-Resume.pdf`.
- `npm run check` cross-checks roles, companies, and dates in `resume/resume.tex` against `src/data/career.js` so the site and PDF never drift out of sync.
- GitHub Actions also recompiles `resume/resume.tex` automatically on deploy.

</details>

<details>
<summary><strong>Quality & CI gates</strong> (Playwright, Accessibility, Speed Budgets, Visual Diffs)</summary>

Requires Python with Playwright and Pillow (`pip install playwright pillow && playwright install chromium`).

```bash
npm run check                                           # Data, resume sync, and token rules
npm run typecheck                                       # JSDoc typecheck (tsconfig.json)
npm test -- --base http://localhost:8000/               # Responsive layout & interaction checks (390-1440px, dark/light)
npm run test:a11y -- --base http://localhost:8000/      # WCAG contrast, headings, landmarks, axe-core
npm run test:speed -- --base http://localhost:8000/ --dist dist   # Phone 4G budgets: LCP < 2s, CLS < 0.05, total < 600 KB
npm run test:visual                                     # Pixel diff against live site
```

</details>

<details>
<summary><strong>Design system & deployment notes</strong></summary>

- **Typography & Palette:** Self-hosted `Plus Jakarta Sans` (400/500/600) + `IBM Plex Mono` (400/500) + native editorial serif italics on the Graphite dark/light palette. See `design-system/gopi-portfolio/MASTER.md`.
- **Shortcuts & Tools:** Press `⌘K` / `Ctrl+K` / `/` for the jump box, `Shift+X` (or footer `Inspect`) for the layout X-Ray HUD, and click any email link to copy it to clipboard.
- **Deployment:** `.github/workflows/deploy.yml` runs all checks on PRs and deploys `dist/` to GitHub Pages on pushes to `main`. Never commit `dist/` or `.preview/`.

</details>
