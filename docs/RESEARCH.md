# Phase zero • reference and capability notes

These are design inferences from public case studies, indexed stills and accessible page content. Several sites require JavaScript. No claim of a complete live walkthrough, measured motion timing or profiling of those sites. No reference assets are used in the previews.

## Reference decisions

| Material reviewed | What to take into this project |
| --- | --- |
| [Active Theory v5 on Awwwards](https://www.awwwards.com/sites/active-theory-v5) and [CSS Design Awards](https://www.cssdesignawards.com/wotm/active-theory-v5/35767/) | The beach installation gives the eye one light source and a large quiet field. Reserve a clear silhouette and space for type. Let the view promise one action. |
| [Lusion v3 on The FWA](https://thefwa.com/cases/lusion-v3) and [Lusion](https://lusion.co/) | A repeated material can become a recognizable identity while navigation stays terse. Use the same machined edge on the die, pin and impression. |
| [Resn’s VanMoof launch, Awwwards casebook](https://assets.awwwards.com/awards/gallery/2020/10/resn-vanmoof.pdf) and [Immersive Garden’s Dioriviera](https://cssdesignawards.com/sites/dioriviera/41562/) | Switch from a cinematic reveal to direct inspection while interest is high. Give the user an obvious selection before changing camera scale. |
| [Bruno Simon](https://bruno-simon.com/) | The world includes interaction and recovery controls. Design the way out alongside the invitation to play. Never make portfolio access depend on dexterity. |
| [Obys Grids](https://obys.agency/work/grids) and [the typography study](https://www.awwwards.com/sites/grids) | Deliberate scale changes can make type act as architecture. Keep control labels stable while display letters break alignment. |
| [Studio Freight work](https://studiofreight.com/work), [Locomotive](https://locomotive.ca/en) and [Unseen](https://unseen.co/) | Retain concise project names, direct work access and a silent entry. Place utility in the quiet edges. |
| [Codrops on MERSI](https://tympanus.net/codrops/2026/07/27/between-print-and-digital-the-making-of-mersis-website/) | A cover can become the transition into detail. Use a simpler mobile transformation with the same destination. Preserve the selected object when reversing. |
| [Codrops on Studio375’s comic](https://tympanus.net/codrops/2026/07/08/ten-years-away-designing-an-interactive-comic-for-studio375s-tenth-anniversary/) | Compose each shot and its camera target individually. Keep the captions in HTML and give the reader time to pause between tracking shots. |
| [Codrops on 197 Historias Ilustradas](https://tympanus.net/codrops/2026/12/21/197-historias-ilustradas/) and [the WebGL gallery experiment](https://tympanus.net/codrops/2026/02/02/building-a-scroll-revealed-webgl-gallery-with-gsap-three-js-astro-and-barba-js/) | Keep the visual pool small, defer expensive detail during fast travel, and align the graphic to the actual DOM target. |

## Local inspection

- Started with an empty folder, no Git metadata, parent project instructions, application files, package manifest or lockfile. macOS arm64, Node 24.15.0, npm 11.12.1 and Git 2.54.0. pnpm and yarn commands present.
- Verified tool inventory for web research, built-in image generation, Sound generation, browser control, video understanding and a persistent Node environment. Skills used for image generation, prototype review and plugin discovery. No additional skills or packages installed. Sound is a future option. No audio rendered.
- Chrome and Safari installed. Shared Codex runtime exposes Playwright 1.62.1, and the machine has a cached Chromium shell and FFmpeg binary. These are outside the project. Headless Chromium 161 reported WebGL 2 and compiled a minimal vertex shader. This only confirms availability in the test browser. Screenshot and DOM checks were run on the isolated review. No device lab, assistive tech test or production profiling is implied.
- Next.js, React, TypeScript, GSAP, Three.js, R3F, Drei, Lenis, Motion, Zustand, Playwright, axe-core and Lighthouse do not resolve from the empty project. No standalone Blender or glslangValidator on PATH. No dedicated GSAP, GLSL, Three.js or type-design skill in the available catalog. Use [the local procedures](PRACTICES.md), browser primitives and primary documentation when needed.
- Preview typography comes from Google Fonts. Font binaries, SIL Open Font Licenses and provenance are in the prototype directory. No production dependency selection has been made.
