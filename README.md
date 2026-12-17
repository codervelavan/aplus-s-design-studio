# A+S DESIGN STUDIO — Interactive 3D & Editorial Website Concept

Open `dist/index.html` via a local static web server (for example `python -m http.server --directory dist 8000`). ES modules should be served over HTTP rather than `file://` in standard browsers.

The landing page uses document scroll to drive the architectural drawing, live model and footage. The seven house reveals use camera-matched renders, followed by a scrubbed exterior orbit. The separate project studies retain their original media. Still figures are available for reduced motion, data saving and unavailable WebGL.

The editable teaser is in `teaser/index.jsx`. From `teaser`, run `npm install` and `npm run studio` or `npm run render`. The local Playwright/FFmpeg renderer can also export the same shot timing with `node teaser/render-local.mjs` from the project root while the site is served. Both renderers use the shared camera progress in `dist/js/opening-pose.js`.

## Structure
- `dist/index.html`, `dist/styles/main.css`, `dist/js/`: Editorial architecture website inspired by `https://madegood.space/` for **A+S DESIGN STUDIO** (`@aplussdesign.studio`, Hyderabad). Includes opening natural-language space discovery, a sticky 7-chapter scroll-driven 3D house transformation, staggered services, room study transition, featured concept dossiers, dedicated Work / Library with lightbox viewer, project detail case studies, studio overview, and local-draft consultation form.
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
## Room-to-drawing opening

The home route opens with a framed courtyard image. Native scroll traces its architectural outlines into Selected Work. The separate house tour starts at `#/house` and supports existing room links. The matched landscape and portrait masters are recorded with their checksums and SVG paths in `dist/js/drawing-plates.js`. Set `document.documentElement.dataset.drawingDebug = ""` in the console to compare paths against the half-opacity image. Run `tests/drawing-entry.mjs` with SITE_URL set to the local server.

## Camera-matched house walkthrough

The entrance, five rooms, and final exterior each have a model snapshot and an approved finished view in two camera profiles. The seven poses and their added scroll distance live in `dist/js/landing-travel.js`. The wipe, finished hold, and reverse wipe share the live viewport. Material controls affect the interactive model. The finished views retain the approved palette. The default exterior continues through 24 additional orbit views before the extruded studio sign lifts from the façade and docks over the header brand.

To rebuild the underlying geometry references in a separate checkout, serve `dist/` over HTTP, set `SITE_URL`, and run `node tools/house-renders/capture.mjs` from the repository root. It uses Playwright and accepts `PLAYWRIGHT_MODULE` and `CHROMIUM_BIN`. This exports the evaluated meshes, instance transforms, texture maps, camera matrices, and finish settings to `.cache/matched/`. Run Blender with `-b --python-exit-code 1 -P tools/house-renders/render.py` to rebuild the paired views, orbit, and façade projection. The optional `sign.py` build uses the Windows Georgia and Consolas fonts to generate the beveled studio lockup. Published assets live in `dist/assets/matched/`.

Run `tests/matched-reveals.mjs` against the same static server to verify forward and reverse wipes, camera layer registration, the orbit endpoint, and logo visibility across routes.

## Living room films

At `#/house/living`, choose **Experience the Space**, then Reading on the sofa, Tea on the coffee table or Playtime on the rug. The selected activity loads one 8-second, 24 fps silent H.264 file. A single audio switch controls the score and synchronised Foley. Reduced motion and Save-Data start with a WebP frame. A scroll releases the film and hands the room back to the walkthrough. Escape moves back one level.

The site serves the completed films from `dist/assets/living/`. Rebuilding them is optional. The local offline pipeline uses Python 3.11, NumPy, OpenCV, ONNX Runtime, Blender 5.2 and FFmpeg with libx264 and WebP. Obtain the three licensed 720p inputs in [the register](CREDITS.md#life-at-home) and store them in `.cache/life/` as `786.mp4`, `2305.mp4` and `42180.mp4`. Place the [MobileNetV3 fp32 ONNX weights](https://github.com/PeterL1n/RobustVideoMatting/releases/tag/v1.0.0) there as `rvm.onnx`. The matte pass checks the source hashes before aligning frames.

Run from the repository root.

```sh
python tools/living/key.py 786 2305 42180
python tools/living/register.py 786 2305 42180
blender -b -t 4 --python-exit-code 1 -P tools/living/lamp.py
python tools/living/film.py --proof
python tools/living/film.py
```

The proof pass writes four frames per shot to the local cache. Use `--profiles tall --activities tea` to rebuild only a selected composition. With `SITE_URL` pointing at the site root, run `node tests/living-scenes.mjs` using a Playwright browser that supports H.264. The test checks lazy delivery, six completed scenes, audio opt-in, network failure, keyboard focus, replay, resize and cancellation.

## Gallery introduction

The first eligible homepage visit in a tab opens `#/gallery`. The installation stays empty until the visitor scrolls, swipes or activates the centre button. The first 2.5 viewport heights assemble and light the installation. The next six cross the opening, approach the miniature and reach the original walkthrough. All these steps reverse with scrolling. Skip intro returns to the courtyard. Replay introduction starts the gallery again. Direct `#/house`, room and editorial destinations bypass this entry. Reduced motion, Save-Data and unavailable WebGL use the courtyard.

The gallery uses the existing House renderer. The geometry in `dist/js/gallery-design.js` is shared by the real-time scene and the offline diffuse light bake. Use `node tools/house-renders/gallery-light.mjs` with g++ (OpenMP) and FFmpeg to regenerate the light field after geometric changes. The plinth displays the original house at 1:20 using a second camera pass. The tour joins the house at camera progress 0.36. The original seven finish holds follow.

The uppercase lettering is shipped in `dist/assets/gallery-sign.bin`. Rebuild from the repository root with Blender in background mode using `tools/house-renders/gallery-sign.py` on Windows with Baskerville Old Face installed. It is independent of the final exterior sign.

Use Sound to enable “Light Court” and the spatial cues. The audio is fetched on first activation and pauses in the background. To reproduce the stereo loop, run `python tools/studio-score.py` with NumPy and FFmpeg. No build tools are required when serving `dist/`.

Run `node tests/gallery.mjs` with SITE_URL pointing to the served dist directory including its trailing slash. The test uses Playwright and saves browser captures under `.cache/gallery`. The drawing, project and house smoke tests exercise the returning visitor route.
