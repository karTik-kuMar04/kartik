# K, in Parts · Final project handoff

**Project complete.** Kartik approved all seven frontend phases and the final Work and Contact sections on desktop and mobile. All three projects and four contact destinations are in place. No content or design approvals remain open. The site remains local. Backend development and deployment were outside scope.

The local review archive and design studies stay outside Git. If you have those files, open `docs/review/index.html` to compare desktop and phone recordings. A fresh clone can run the full site using the instructions below.

The journey runs from Cover through Release, Anatomy, Tools, Work and Play to Contact. Pulling the pin opens the K. Inspecting its layers, finding Pin in Tools and aligning both inks in Play unlock the night edition of the downloadable SVG print. Work and Contact are directly accessible. Sound is opt-in. Keyboard controls, reduced motion and still graphics provide alternative paths.

## Approved Work and Contact content

The following copy matches the [approved records](src/data/content.ts). Each proof includes its description and live demo. InkVerse and Ancient India also link to their public repositories. Expand **Stack and engineering** for the technical notes. Quick view lists the projects in this order.

### 01 · ToxinFree AI · January 2026

I wanted to make food labels easier to understand. ToxinFree AI turns a barcode scan into an ingredient-by-ingredient risk assessment, using Gemini to classify each ingredient into one of four risk categories.

I built a two-tier MongoDB cache to avoid repeated AI calls for products and ingredients the system has already analysed.

**Stack** · Next.js · TypeScript · Node.js · Express.js · MongoDB · Gemini API

- Product lookup through Open Food Facts and SerpAPI.
- Barcode-level and ingredient-level caching.
- Zod validation, rate limiting and security headers.

[Live demo](https://toxin-free.vercel.app)

### 02 · InkVerse · December 2025

I built InkVerse to explore the engineering behind an online bookstore, from persistent shopping carts to reliable checkout.

I used PostgreSQL transactions to prevent incomplete orders and implemented automatic token rotation to keep users signed in without interrupting their shopping experience.

**Stack** · Next.js · Express.js · PostgreSQL · Supabase · Zustand · JWT

- Normalized PostgreSQL database schema.
- Atomic order creation using database transactions.
- JWT access and refresh tokens with HTTP-only cookies.
- Automatic token refresh and rotation through Axios interceptors.

[Live demo](https://inkverse-v2.vercel.app) · [GitHub](https://github.com/karTik-kuMar04/E-COMMERCE)

### 03 · Ancient India · June 2026

I built Ancient India to make Indian history more engaging through interactive storytelling. Across seven historical eras, GSAP animations and WebGL shaders bring each story to life.

To keep page loads fast, I used Next.js static site generation to pre-render all seven era pages at build time.

**Stack** · Next.js · TypeScript · Tailwind CSS · GSAP · WebGL

- Seven historical eras with dedicated pages.
- Dynamic routing through Next.js.
- Static site generation (SSG) for pre-rendered content.
- GSAP animations and WebGL shaders for immersive storytelling.

[Live demo](https://ancient-india-gamma.vercel.app) · [GitHub](https://github.com/karTik-kuMar04/Project)

### Contact and Quick view

- **Email** · [kartik.profs@gmail.com](mailto:kartik.profs@gmail.com)
- **GitHub** · [github.com/karTik-kuMar04](https://github.com/karTik-kuMar04)
- **LinkedIn** · [www.linkedin.com/in/kartik-kumar-2264662a9/](https://www.linkedin.com/in/kartik-kumar-2264662a9/)
- **Résumé** · [Kartik_Resume.pdf](public/Kartik_Resume.pdf)

The résumé is served at `/Kartik_Resume.pdf` wherever the site runs. Replace the file at the same path for future updates. Keep [Work tests](tests/work.test.mjs) and [Contact tests](tests/contact.test.mjs) in sync with any approved changes.

## Run the approved build

Use Node 24. In a fresh copy, run `npm ci` from the project root. For development use `npm run dev`. To reproduce the local production review, run the following commands.

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run start -- --hostname 127.0.0.1 --port 3148
```

Open the [local cover](http://127.0.0.1:3148/#cover) after starting the server. The optional viewer needs the local review archive.

## Verification and remaining limits

Review the [pre-launch checklist](docs/PRE_LAUNCH.md) before considering deployment. Frontend approval is complete. The launch decision remains open.

The final content review (local `docs/review/content/README.md`) records a passing production build, type check, lint and 27 tests. The 13-viewport sweep covered 320×568 through 1920×1080. Four layouts were checked against the approved project copy, technical notes and link targets. The local server returned the original résumé byte for byte. Keyboard navigation, touch emulation, reduced motion, WebGL fallback and recovery, replay and both walkthroughs were checked.

The pre-launch findings (local `docs/review/prelaunch/README.md`) cover the Android touch changes, updated link checks, accessibility scan and current performance measurements. These changes await review. The Phase 7 measurements (local `docs/review/optimized/README.md`) are historical.

- **External destinations.** Signed-out checks reached all three demos, both listed repositories and the GitHub profile. ToxinFree AI is demo-only by request. LinkedIn presented a sign-in wall. No email was sent.
- **Devices and accessibility.** Phone testing used Chromium touch emulation. Physical phones and speakers, trackpad gestures, screen readers, Safari and Firefox remain unverified.
- **Performance.** Sustained 60 fps, real-user Core Web Vitals and long-session memory stability remain unverified. Headless Chrome reported inconsistent Pin toggle latency. Confirm visual response on a physical display. The report includes the measured event times and a screenshot.
- **Repeat checks.** With the local production server running, Chrome installed and Playwright available to Node, run `node scripts/profile.cjs`. Playwright is an external test prerequisite. The script checks transfer budgets and repeats Play to Contact three times per viewport.

## Maintenance

- [Experience](src/experience/Experience.tsx) composes the scenes. [Stage](src/experience/stage.ts) drives animation and input. [Navigation](src/experience/navigation.ts) handles travel. The Tools search is a local demonstration.
- [Geometry generation](scripts/geometry.mjs) prepares the K. After an outline or tooling change, run `node scripts/geometry.mjs`, retain the regenerated `public/die.bin` and rerun the tests. Keep the still fallback aligned with the live model.
- Keep the font licenses in `public/fonts`. The audio notes (local `docs/review/finish/README.md`) describe the original cues and local source files. The shipped audio is `public/audio/press.wav`. Preserve original sound sources separately when moving workstations.
- [Implementation plan](docs/IMPLEMENTATION_PLAN.md) · [Design system](docs/DESIGN_SYSTEM.md) · [Motion system](docs/MOTION_SYSTEM.md) · [Review procedures](docs/PRACTICES.md). Earlier phase reviews document the state at each approval.
