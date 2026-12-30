# K, in Parts · Vercel deployment plan

**Draft for Kartik’s review.** Approve staging and public launch separately. This plan leaves GitHub, Vercel and DNS unchanged.

## 1. Prepare the release

- Start from [70f9e85](https://github.com/karTik-kuMar04/kartik/commit/70f9e85) on `docs/pre-launch-checklist`. The current `main` at `741630e` lacks the Android fixes. Confirm both refs before proceeding.
- Use a clean checkout. Run `npm ci`, `npm run typecheck`, `npm run lint`, `npm test` and `npm run build` on Node 24. Require all 27 committed tests and the build to pass. Save results locally.
- Prepare a separate upload directory with only `src/`, `public/`, `package.json`, `package-lock.json`, `next.config.ts`, `tsconfig.json` and any verified build dependencies. Verify the build from that directory. Check the upload list with `vercel deploy --dry --json`. Exclude docs, captures, prototypes, tests, profiling scripts, backups, secrets and local build output. Record the source SHA and file manifest.
- Select the Next.js preset, repository root, Node 24.x, install command `npm ci`, build command `npm run build` and default output directory. No application environment variables were found. The repository tracks both npm and pnpm lockfiles, so use only the tested npm lockfile for this build. [Vercel package manager detection](https://vercel.com/docs/package-managers)

## 2. Stage privately after approval

Confirm the Vercel account, project, existing domains and Git integrations before uploading. Use a dedicated project without automatic Git deployments for the initial release. Enable Vercel Authentication with Standard Protection and verify the settings. If protection cannot be established, stop before uploading. [Deployment Protection](https://vercel.com/docs/deployment-protection)

Vercel treats a new project's first deployment as production. Stage it with `vercel deploy --prod --skip-domain` to defer domain assignment. Record the deployment ID, unique URL and build log. Verify no production alias points to the build and that signed-out requests to both the URL and résumé are blocked. Give Kartik authenticated review access. [Vercel deployment options](https://vercel.com/docs/cli/deploy)

## 3. Review on the hosted build

Use the [pre-launch checklist](PRE_LAUNCH.md). Keep evidence local. Record device, browser, result and any accepted limitation.

- **Android Chrome on the affected phone** — Swipe slowly, fling, reverse direction and stop between scenes. Check the visibility of “Kartik Kumar” and “Work”, smooth settling, Pin response and browser toolbar changes. Repeat after 15 replays and check memory and heat.
- **Desktop and iPhone Safari** — Traverse all six scenes, use chapter links, open and close projects, replay, and test sound opt-in, mute and WebGL fallback. Check keyboard focus, screen readers, reduced motion, contrast and 200% zoom.
- **Content and privacy** — Verify three demos, two public project repositories, GitHub, LinkedIn after sign-in, email address and résumé. Confirm the phone number is intended for publication. The PDF is already in the GitHub repository.
- **Performance** — Check cold and repeat loads, console errors, fonts, stills, die.bin and audio. Target ≤1 MB initial transfer, ≤220 KB JavaScript, LCP below 2.5 s, CLS below 0.1 and interaction response below 200 ms. Keep lab observations separate from field data.

Stop for unresolved privacy issues, inaccessible navigation, crashes or reproducible scroll stalls. Fix and restage any changed build. Present the results and remaining manual checks for explicit launch approval.

## 4. Publish only after separate approval

1. Confirm the exact deployment ID and approved public hostname. Propose the assigned vercel.app domain first. Leave custom DNS untouched.
2. Verify no automatic publish trigger exists before updating main. With merge approval, fast-forward main to the reviewed SHA if still possible. If the code changed, repeat staging.
3. Promote the reviewed staged production deployment with `vercel promote <deployment-url>`. Verify HTTPS, signed-out access, mobile navigation, sound, project links and PDF immediately. Record the public URL, SHA, deployment ID and time. [Promotion behavior](https://vercel.com/docs/deployments/promoting-a-deployment)

## 5. Recovery

Before promotion, identify an eligible previous release or prepare and test a minimal maintenance page with no personal details. On a first launch there may be no rollback target. For a severe failure, restore the prior eligible deployment using Instant Rollback or promote the prepared maintenance build. Verify the public domain and affected asset URLs separately. For a privacy incident, restrict access to affected deployments and address any public repository copies separately. After rollback, check domain assignment settings before the next release. [Instant Rollback](https://vercel.com/docs/instant-rollback)
