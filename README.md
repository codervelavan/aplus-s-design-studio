# A+S Design Studio — Interactive 3D & Editorial Website Concept

Open `dist/index.html` via a local static web server (for example `python -m http.server --directory dist 8000`). ES modules should be served over HTTP rather than `file://` in standard browsers.

The landing page uses document scroll to drive the architectural drawing, live model and footage. The seven house reveals use camera-matched renders, followed by a scrubbed exterior orbit. The separate project studies retain their original media. Still figures are available for reduced motion, data saving and unavailable WebGL.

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
## Cinematic opening

The timeline in `dist/js/intro.js` uses fractions of the full scroll distance. Edit the assembly and title intervals there. The wash leads into a rectangular aperture over the original house. The second shot is awaiting replacement footage. Its panel position, width, and tracking keyframes need calibration against the replacement source frame before the lettering can ship.

The 24 fps all-intra H.264 exports share framing and duration. The mobile encode is 640 pixels wide. Each of the 96 numbered WebP frames covers one twelfth of a second for the canvas fallback.

### Browser checklist

- Chrome and Firefox — scrub forward, backward, and straight to the handoff. Check the mobile encode at 375 px and with Save-Data enabled.
- Safari on iPhone — rotate during the scrub, test slow seeks, then enable Reduce Motion and confirm the static poster and reachable house.
- Open the library, a case study, About, Contact, and a room by URL. Check Back, Forward, menu keyboard focus, the lightbox, draft download, and the standalone reveal.
- Run cold mobile Lighthouse on the static site. Target performance 80 or higher. Inspect the network log for intro requests on library and case study deep links.
After encoding the approved doorway shot as clip2-scrub.mp4 and clip2-mobile.mp4, calibrate --panel-x, --panel-y and --panel-width on .cinema-stage as percentages of the uncropped source. Set secondReady in the intro config to true to enable the lazy second track. Scrub both directions and verify placement at the beginning and end of the glow before publishing.

## Camera-matched house walkthrough

The entrance, five rooms, and final exterior each have a model snapshot and an approved finished view in two camera profiles. The seven poses and their added scroll distance live in `dist/js/landing-travel.js`. The wipe, finished hold, and reverse wipe share the live viewport. Material controls affect the interactive model. The finished views retain the approved palette. The default exterior continues through 24 additional orbit views before the extruded studio sign lifts from the façade and docks over the header brand.

To rebuild the underlying geometry references in a separate checkout, serve `dist/` over HTTP, set `SITE_URL`, and run `node tools/house-renders/capture.mjs` from the repository root. It uses Playwright and accepts `PLAYWRIGHT_MODULE` and `CHROMIUM_BIN`. This exports the evaluated meshes, instance transforms, texture maps, camera matrices, and finish settings to `.cache/matched/`. Run Blender with `-b --python-exit-code 1 -P tools/house-renders/render.py` to rebuild the paired views, orbit, and façade projection. The optional `sign.py` build uses the Windows Georgia and Consolas fonts to generate the beveled studio lockup. Published assets live in `dist/assets/matched/`.

Run `tests/matched-reveals.mjs` against the same static server to verify forward and reverse wipes, camera layer registration, the orbit endpoint, and logo visibility across routes.
