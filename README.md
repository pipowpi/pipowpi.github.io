# Gopi Krishna Kanugula: portfolio

This is my personal site. It has five sections:

- **Home**: 3D WebGL2 career terrain (with a lightweight SVG elevation trail on mobile), selected work, and featured project scenes
- **Work**: interactive `CareerRun` timeline and two NDA-safe industry overviews (`work/rtx-ci/`, `work/xpresso/`) with Before/After capability shifts
- **Projects**: 3-tier lab index (flagship Photo/3D Clay wipe scene, full-width interactive lab-instrument rows, scalable Lab Ledger, and a universal `<dialog>` spec sheet with WebGL2 3D head meshes, mode-filtered benchmark charts, RISC-V cycle stepping, and a 32 GB memory envelope scrubber)
- **Writing**: Markdown lab notes and explainers (hidden from top navigation until posts are published)
- **About**: bio, stats, education, Right Now & Next status strip, Core daily stack band, collapsing Focus Lens + live tool search across 8 technical domains, and personal inspirations

It's built with React 19, Tailwind CSS v4, and esbuild. Every page is prerendered to plain HTML at build time, so it reads fine with JavaScript off. GitHub Actions builds, tests, and deploys it on every push to `main`, so built files are never committed.

There is also a `/styleguide/` page (not linked, not indexed) that shows every color, type size, control, and diagram in one place.

## How it works

- **Prerendering.** `scripts/build.mjs` renders each page with React on the server (`src/entry-server.jsx`) and writes plain HTML into `dist/`. Posts are Markdown, converted with `marked`.
- **Islands & lazy modules.** Most of the site is static HTML enhanced by `src/entry-client.jsx` (theme and motion toggles, copy-email toast, project modal & domain filters, benchmark/cycle/memory scrubbers, stack search, and diagram stepping). React hydrates only on pages with `<Island>` (`CareerRun` on Work, `PostFilter` on Writing). Heavy visuals (`src/terrain.js` on Home, `src/head-viewer.js` in the SMIRK-GNM modal, `src/palette.js` on ⌘K) load lazily on demand.
- **Jump box.** Press ⌘K, Ctrl+K, or `/` (or the search button in the header) to jump to any page, overview, project, or post, copy the email address, download the resume, or switch theme. Its index is `assets/search.json`, written at build time.
- **Build stamp & Inspect.** The footer shows the date and commit of the deployed build (local builds say "Local build") plus an opt-in `Inspect` (Shift+X) layout X-Ray HUD.
- **Motion.** Animations play while on screen and pause when scrolled past. The footer pause button stops all animations at once, and `prefers-reduced-motion` is respected.
- **Assets & Fonts.** JS chunks carry content hashes for long-term caching. Fonts are self-hosted WOFF2 (`Plus Jakarta Sans` 400/500/600 and `IBM Plex Mono` 400/500) paired with native editorial serif italics and `font-synthesis: none`.
- **Theme.** A first visit follows the system's light or dark setting (and keeps following it while it changes). Once the visitor uses the toggle, their choice is remembered.
- **Visitor counts.** Optional and off by default. Put a GoatCounter site code in `SITE.goatcounter` (`src/data/site.js`) to turn it on. GoatCounter uses no cookies and stores nothing personal. `src/analytics.js` (loaded only when it is on) counts clicks on hero buttons, highlights, case studies and resume links, resume downloads, email and profile links, jump box opens, scroll depth (25 to 100%) and which home sections were seen. The footer says that visits are counted.
- **SEO.** Each page gets a canonical URL, Open Graph and Twitter tags, and JSON-LD (Person on Home, BlogPosting on posts). The build also writes `sitemap.xml`, `robots.txt` and an RSS feed at `writing/feed.xml`. Drafts are never in any of them. Every page has its own share image (`assets/og/<page>.png`), drawn by `scripts/og.py` from the page's title and section color after the build (CI does this on every run; locally, `npm run og`). Without that step each page uses the default card, `assets/img/og.png` (`python3 scripts/og.py --default` redraws it).

## Build and preview

You need Node.js 20 or newer.

```
npm install
npm run build              # the live site, published posts only, into dist/
npm run preview            # serves dist/ at http://localhost:8000
npm run build:preview      # the same plus draft posts, into .preview/
npm run preview:drafts     # serves .preview/ at http://localhost:8001
```

`npm run dev` rebuilds (drafts included) whenever something in `src/` or `content/` changes. `dist/` and `.preview/` are ignored by git: you only commit source files, and GitHub Actions builds the site.

The build deletes and rebuilds its output folder each time, so it refuses an `OUT_DIR` outside the project, inside a source folder, or holding files it didn't make.

## Edit content

| What | Where |
| --- | --- |
| Name, email, links, nav, availability, section colors | `src/data/site.js` |
| Resume (turns on every resume link) | `assets/files/Gopi-Krishna-Kanugula-Resume.pdf` |
| Home hero, focus areas, career run, terminal lines | `src/data/home.js` |
| Roles, titles, companies and dates (career chart, stages, Home career run; checked against the resume) | `src/data/career.js` |
| How the career chart draws each role, stages and case studies | `src/data/work.js` |
| Projects (tiers, domains, metrics, interactive data) | `src/data/projects.js` |
| About (bio, now, toolbox, education, facts) | `src/data/about.js` |
| Blog posts | `content/posts/<slug>.md` (one file per post) |
| Page layouts | `src/pages/*.jsx` |
| Shared pieces (sections, buttons, chips, stats, panels) | `src/components/ui.jsx` |
| Diagrams (SVG, one per topic) | `src/components/Diagrams.jsx` |
| Interactive parts (islands) | `src/islands/`, registered in `src/hydrate.jsx` |
| Colors, fonts, text roles | `src/styles.css`, as documented in `design-system/gopi-portfolio/MASTER.md` |

### Writing a post

Create `content/posts/my-post.md`:

```
---
title: My post title
summary: One sentence shown in lists and under the title.
date: 2026-11-20
read: 5 min
tags: CI/CD, Security
draft: false
---
First paragraph.

## A heading

More text, with `inline code`.
```

Two optional lines add a drawing: `diagram:` names one from `src/components/Diagrams.jsx` (for example `pushpull`), and `caption:` says what it shows. It appears at the top of the post and as a thumbnail on the Writing page. Only add one if it shows what the post is about.

Fenced code blocks with three backticks work too. The file name becomes the URL: `writing/my-post/`. Straight quotes and `...` are turned into curly quotes and `…` automatically (except inside code).

**The four posts included now are drafts written for you to review.** They are marked `draft: true`. The live site leaves drafts out: the Writing page lists them as "In review" (title and summary, no link), and links to them elsewhere on the site are hidden until they are published. `npm run build:preview` and `npm run dev` show them in full with a "Draft" label. Rewrite them in your own words and set `draft: false` to publish, or delete them.

## Resume

The resume is LaTeX, based on Jake's Resume template: `resume/resume.tex`. Run `npm run resume` to compile it (needs a TeX distribution with `latexmk`, such as MacTeX) and copy the PDF to `assets/files/Gopi-Krishna-Kanugula-Resume.pdf`, which turns on the resume links in the header, on Home and in the footer. Commit both files.

GitHub Actions also compiles `resume/resume.tex` on every run and uses that PDF for the site, so the live resume always matches the source.

When something changes (a project milestone, a new role, a published post), update the resume and the site in the same commit: `resume/resume.tex`, then the matching data in `src/data/`.

## Design system and reviews

| File | What it is |
| --- | --- |
| `design-system/gopi-portfolio/MASTER.md` | Palette (light and dark), type roles, spacing, buttons, cards, chart colors, anti-patterns, checklist |
| `docs/design-plan.md` | The design concept and the reasoning behind it |
| `docs/critique-prompt4.md` | Scored design critique and what changed |
| `docs/baseline-ui-prompt5.md` | Component review against the baseline-ui rules |
| `docs/web-guidelines-prompt6.md` | Web Interface Guidelines review by page and severity |
| `docs/testing-prompt7.md` | Responsive and interaction test results |

## Checks and tests

### Data, resume and style checks

```
npm run check       # scripts/check.mjs
npm run typecheck   # JSDoc types in src/data (tsconfig.json), with TypeScript via npx
```

`npm run check` fails when career data is malformed (bad dates, overlapping roles, unknown colors), when a project, chart row or post names an icon or diagram that does not exist or misses a field, when **the resume disagrees with `src/data/career.js`** (a role, company, date range or graduation date that differs, or a role missing from the resume), or when a component uses a raw hex color or pixel font size instead of a token. Change a title or date in `career.js`, and the check tells you to change the resume too.

### Layout and interactions

The browser tests need Python with Playwright and Pillow (`pip install playwright pillow && playwright install chromium`).

```
npm run build && npm run build:preview
npm run preview & npm run preview:drafts &
npm test -- --base http://localhost:8000/ --out .screens/live
npm test -- --base http://localhost:8001/ --out .screens/preview
```

It saves screenshots of every page at 390, 768, 1024 and 1440px in light and dark (the theme is saved before each page loads and then checked). It fails on any of these:

- horizontal scroll or overflow;
- overlapping or covered controls;
- small tap targets;
- console errors;
- a broken toggle, phone panel or link, or a link to a page that doesn't exist;
- a writing filter that shows anything other than exactly the posts with that topic;
- a career run that keeps moving after you press pause.

### Accessibility

```
npm run test:a11y -- --base http://localhost:8000/
```

On every page (and the first post), in light and dark, at 390 and 1440px: the contrast of every piece of visible text against what is behind it (4.5:1, or 3:1 for large text), names for every link, button and field, alt text, one h1 and no skipped heading levels, a page language and title, and no repeated ids. In CI, axe-core runs as well and its findings are saved with the run (`axe.json`); add `--axe-strict` in the workflow to make serious ones fail the build too.

### Speed budgets

```
npm run test:speed -- --base http://localhost:8000/ --dist dist
```

Each page on a simulated mid-range phone (4x slower CPU, slow 4G): main content on screen (LCP) within 2 s, layout shift under 0.05 (including while scrolling), under 100 KB of JavaScript and 30 KB of CSS (gzipped), and under 600 KB in total.

### Visual changes

```
npm run test:visual
```

Screenshots of this build (served at port 8000) and of the live site, at 390 and 1440px in both themes with animations paused, compared pixel by pixel. Changed pages are saved as before, after and diff images in `.screens/visual/`. On a pull request, a visual change fails the check until you look at the images (Actions tab, "screens") and add the **visual change ok** label to the pull request; adding the label re-runs the check. Create the label once in the repository (Issues > Labels > New label).

### In CI

GitHub Actions runs all of these for every pull request and every push to `main` (the visual comparison on pull requests only). If any fails, the site is not deployed, and the screenshots and reports are saved with the run (Actions tab, "screens").

## Publish on GitHub Pages

The site deploys itself. `.github/workflows/deploy.yml` builds and tests every pull request and every push to `main`. Only a push to `main` (or a manual run on `main` from the Actions tab) publishes `dist/` to GitHub Pages. To try a change safely, push it to a branch and open a pull request: the checks run without touching the live site.

One-time setup on GitHub: go to Settings > Pages > Build and deployment, and set Source to **GitHub Actions**.

To update the site: edit the content, commit and push. You can watch the run in the repository's Actions tab, and the site updates a minute or two after it finishes.

The repository is `pipowpi.github.io`, which serves the site at https://pipowpi.github.io. A repository with any other name also works, served at https://pipowpi.github.io/<name>/. Page links are relative, so they keep working; only the 404 page assumes the site sits at the domain root.

The workflow installs with `npm ci`, the exact versions in `package-lock.json`. If you change `package.json`, run `npm install` and commit the updated lockfile, or the run fails on purpose.
