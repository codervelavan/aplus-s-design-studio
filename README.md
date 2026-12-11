# A+S Design Studio — Interactive 3D & Editorial Website Concept

Open `dist/index.html` via a local static web server (for example `python -m http.server --directory dist 8000`). ES modules should be served over HTTP rather than `file://` in standard browsers.

The landing page uses document scroll to drive the architectural drawing, live model and footage. The approach and lighting studies use 12 fps WebP sequences at 640 and 1280 px. The room and orbit studies seek silently through the active clip. Still figures are available for reduced motion, data saving and unavailable WebGL.

The editable teaser is in `teaser/index.jsx`. From `teaser`, run `npm install` and `npm run studio` or `npm run render`. The local Playwright/FFmpeg renderer can also export the same shot timing with `node teaser/render-local.mjs` from the project root while the site is served. Both renderers use the shared camera progress in `dist/js/opening-pose.js`.

## Structure
- `dist/index.html`, `dist/styles/main.css`, `dist/js/`: Editorial architecture website inspired by `https://madegood.space/` for **A+S Design Studio** (`@aplussdesign.studio`, Hyderabad). Includes opening natural-language space discovery, a sticky 7-chapter scroll-driven 3D house transformation, staggered services, room study transition, featured concept dossiers, dedicated Work / Library with lightbox viewer, project detail case studies, studio overview, and local-draft consultation form.
- `dist/reveal/`: Preserved standalone full-screen 3D house reveal experience sharing `dist/reveal/architecture.js`.
- `DESIGN_SYSTEM.md`: Written colour tokens, typography, spacing, image ratios, leader-line annotation rules, and fallback rules.
- `CREDITS.md` and `dist/assets/credits.html`: Asset provenance and licensing register.
- `RESEARCH.md`: Reference architecture notes and licence boundaries.

## Content & Provenance Boundaries
- Procedural 3D house geometry, AI-generated Google Flow exterior clips (`dist/assets/video/flow/`), and Mixkit stock interior clips (`dist/assets/video/`) are visibly labelled as conceptual or stock reference studies, not completed A+S client builds.
- The consultation form validates input and downloads a local draft (`Aplus-consultation-draft.txt`) without transmitting data until an approved studio backend is connected.

## Automated Browser Tests
Install Playwright in your environment and run:

```bash
node tests/house-smoke.mjs
```

Optional environment variables: `PLAYWRIGHT_MODULE`, `CHROMIUM_BIN`, `HOUSE_URL`, `SITE_URL`, `HOUSE_SHOTS_DIR`.
