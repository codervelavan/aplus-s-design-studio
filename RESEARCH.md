# Reference research and implementation decisions

Five repositories were shallow-cloned into a separate research workspace and not included in this site.

| Reference | Observed pattern | Decision |
|---|---|---|
| [Basalt & Beam](https://github.com/Jeremy-Mironov/basalt-and-beam) `0a9af26` | Plans above and below scene objects, scrubbed construction staging, cinematography synchronized with the timeline | Architecture and sequencing reference only. Its portfolio/personal-use README and third-party asset notices are not clearance for a client site; no code, claims, or assets copied. |
| [awwwards-3d](https://github.com/tsogjavklann/awwwards-3d) `01072bd`, MIT | A room-walkthrough template maps one scroll scalar to a camera path, smoothly interpolating eye and look-at separately | Used the idea, with an original house, path and scene controller. No template included. |
| [Lattice Drift](https://github.com/Kavtuai/lattice-drift) `d9ae944`, MIT | Shared mutable input, capped device-pixel ratio, a separate accessible document | Used capped rendering and read scroll once per update. Construction phases are existing groups toggled in place. |
| [r3f-scroll-rig](https://github.com/14islands/r3f-scroll-rig) `1236635`, MIT | Document/canvas lockstep; demand rendering saves frames offscreen | Native sticky scene with a demand-driven Three.js frame loop. No architecture tied to a framework runtime. |
| [masining-3d-portfolio](https://github.com/coolxiaoma/masining-3d-portfolio) `bfe3f31` | Scene-target raycasting and world-space hit targets | Interaction reference only. No clear redistribution license found in the inspected checkout; no bundle, models, fonts, textures, or audio copied. |

The house, furniture, generated textures and editorial interface are original. Three.js r160 is vendored under its included MIT terms. The preserved film site has its own credits. This build deliberately uses a static-hosted Three.js module rather than introducing a Next server, Lenis or a production form backend. The architectural room models are procedural, not surveys or scanned client projects.
