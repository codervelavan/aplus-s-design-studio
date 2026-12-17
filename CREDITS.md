# Asset Credits & Licensing Register

All third-party libraries, stock footage, AI concept studies, and architectural inspirations used in the **A+S DESIGN STUDIO** concept website are recorded below.

---

## 1. Runtime Libraries

| Asset | Version / Author | Licence | Location | Notes |
|---|---|---|---|---|
| Three.js (`three.module.min.js`) | r160 / Three.js Authors | MIT | `dist/reveal/three.module.min.js` | Vendored static ES module. Licence preserved in `dist/reveal/THREE-LICENSE.txt`. |

---

## 2. User-Supplied Concept & Reference Media

| Asset | Source / Author | Status / Usage | Location | Provenance Note |
|---|---|---|---|---|
| Exterior lighting reveal (`reveal.mp4` / `reveal.jpg`) | Google Flow (user-supplied) | Concept study only | `dist/assets/video/flow/reveal.mp4` | AI-generated exterior concept; not a built A+S project. |
| Exterior approach (`approach.mp4` / `approach.jpg`) | Google Flow (user-supplied) | Concept study only | `dist/assets/video/flow/approach.mp4` | AI-generated exterior concept; not a built A+S project. |
| Exterior orbit (`orbit.mp4` / `orbit.jpg`) | Google Flow (user-supplied) | Concept study only | `dist/assets/video/flow/orbit.mp4` | AI-generated exterior concept; not a built A+S project. |
| Pavilion study (`pavilion.mp4` / `pavilion.jpg`) | Google Flow (user-supplied) | Separate concept study | `dist/assets/video/flow/pavilion.mp4` | Separate architectural pavilion concept; kept distinct from the residence study. |
| Living room stock clip (`living.mp4` / `living.jpg`) | Mixkit — *Modern living room with wooden furniture* (3090) | Mixkit Stock Video Free License | `dist/assets/video/living.mp4` | Reference study only; not completed A+S client work. |
| Opening ink drawing (`living-drawing.webp`) | Derived from the credited Mixkit living room poster | Same source as the living room reference | `dist/assets/posters/living-drawing.webp` | Linework treatment of the same composition for the opening reveal. |
| Kitchen stock clip (`kitchen.mp4` / `kitchen.jpg`) | Mixkit — *Interior view of a spacious modern kitchen* (43033) | Mixkit Stock Video Free License | `dist/assets/video/kitchen.mp4` | Reference study only; not completed A+S client work. |
| Bedroom stock clip (`bedroom.mp4` / `bedroom.jpg`) | Mixkit — *Master bedroom and window* (3111) | Mixkit Stock Video Free License | `dist/assets/video/bedroom.mp4` | Reference study only; not completed A+S client work. |

---

## 3. Original Project Content & Procedural Models

The walkthrough uses supplied landscape artwork, an olive-upholstery edit at the entrance, and portrait adaptations guided by snapshots of the live model. The exterior artwork is projected onto the house geometry for the final orbit.

The homepage image rail uses still frames extracted from the seven credited study clips. Each figure retains its stock or generated concept designation in the lightbox.

- **3D Architectural Residence Model (`dist/reveal/architecture.js`):** Original procedural Three.js geometry, procedural canvas textures (oak, walnut, stone, plaster, marble, linen fabric, woven rug), and blueprint drafting lines created specifically for this A+S prototype. Not a measured survey of a real property.
- **Editorial Copy & Case Studies (`dist/js/data.js`):** Concept studies explicitly labelled `CONCEPT STUDY` / `REFERENCE STUDY`. Studio profile facts limited to verified public details for **A+S DESIGN STUDIO** (`@aplussdesign.studio`, Hyderabad — Architecture, Interiors & Landscape).

---

## 4. Architectural & Engineering Reference Studies (No Assets Copied)

As documented in `RESEARCH.md`:
- `Jeremy-Mironov/basalt-and-beam` — Construction staging and architectural timeline pattern reference only (no code or assets copied).
- `tsogjavklann/awwwards-3d` (MIT) — Scroll scalar to camera path interpolation concept.
- `Kavtuai/lattice-drift` (MIT) — Capped device-pixel ratio, instanced mesh batching, and reduced-motion/accessible DOM patterns.
- `14islands/r3f-scroll-rig` (MIT) — Scroll-linked canvas lockstep and demand rendering pattern.
- `coolxiaoma/masining-3d-portfolio` — Raycasting and world-space pin concept reference only (no code or assets copied).
- `systoai-design/threejs-scroll-sites` — Single deterministic scroll progress architecture guideline.

Courtyard opening and companion details — AI-generated concept study based on the A+S matched living-room artwork. The two architectural line drawings follow the landscape and portrait compositions.

## Entrance gallery
The interactive installation is an original spatial interpretation of the supplied monochrome gallery photograph. The source photograph is not served by the website. The gallery uses authored Three.js geometry, a locally computed three-bounce light field and a Blender-generated uppercase lettering mesh. The display model reuses the procedural residence, including the reflecting pool.

“Light Court” is the original, locally synthesised stereo score. The render script and composition are in `tools/studio-score.py`. It uses no sampled recordings.

## Life at home

Reading, Tea and Playtime are original architectural composites for this concept residence. The camera, light, synthetic effects and grading belong to the study. The live-action performers and hand-held props come from the following clips under the [Mixkit Stock Video Free License](https://mixkit.co/license/#videoFree).

- Reading uses [Woman reading a book](https://mixkit.co/free-stock-video/woman-reading-a-book-786/).
- Tea uses [Couple drinking coffee in their home](https://mixkit.co/free-stock-video/couple-drinking-coffee-in-their-home-2305/).
- Playtime uses [Happy mother and daughter playing at home](https://mixkit.co/free-stock-video/happy-mother-and-daughter-playing-at-home-42180/).

The render uses [Robust Video Matting](https://github.com/PeterL1n/RobustVideoMatting) as an offline tool. The model, standalone footage and user reference films are excluded from both the repository and the site.
