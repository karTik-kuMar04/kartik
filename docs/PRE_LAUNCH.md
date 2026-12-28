# K, in Parts · Pre-launch checklist

**Checklist approved. Deployment on hold.** See the candidate results and manual retest guide (local `docs/review/prelaunch/README.md`). Checked items have supporting evidence. Open items include partial checks and work requiring a physical device or human review.

[Final handoff](../README.md) · Content and layout evidence (local `docs/review/content/README.md`) · Earlier performance report (local `docs/review/optimized/README.md`) · [Performance budget](PERFORMANCE_BUDGET.md)

Use one copy per candidate. Tick a box only after checking the result. For each failure, record the device, browser version, steps, expected and actual behavior, and a screenshot or trace. Retest fixes on the same device. Record any accepted limitation with an owner and rationale.

| Candidate commit | Reviewer | Test date | Evidence location |
| --- | --- | --- | --- |
| Local changes on 89c6313 | Codex | 2026-12-28 | Results (local `docs/review/prelaunch/README.md`) |

## 1. Confirm the candidate

The local candidate passed type checking, lint, 28 automated tests and a production build. Chromium covered 13 viewport sizes from 320×568 to 1920×1080. The phone runs used touch emulation.

The branch passes type checking and lint. Its existing suite passes 26 of 27 tests. The Work test still expects a private ToxinFree repository URL. The approved demo-only entry uses `null`. The corrected assertion and the new touch test remain local.

- [ ] In a clean checkout with Node 24, run the following commands. Record the commit and any warnings. Confirm all checks pass.
- [x] Open the [local site](http://127.0.0.1:3148/). Check the console for runtime and hydration errors and the Network panel for missing assets. Confirm no audio loads before opt-in.

```sh
git rev-parse HEAD
npm ci
npm run typecheck
npm run lint
npm test
npm run build
npm run start -- --hostname 127.0.0.1 --port 3148
```

## 2. Check destinations as a visitor

Signed-out checks reached the active project links. LinkedIn redirected to sign-in. In a signed-out browser, open each link **from the site**. Match the final page to the intended project or profile. Record redirects, login walls, access restrictions or unavailable pages. Return to the portfolio and confirm the selected proof and scroll position are preserved.

| Project | Live demo opens and renders | Repository opens with intended visibility |
| --- | --- | --- |
| ToxinFree AI | ☑ [Demo](https://toxin-free.vercel.app) | Private · demo only, as requested |
| InkVerse | ☑ [Demo](https://inkverse-v2.vercel.app) | ☑ [E-COMMERCE](https://github.com/karTik-kuMar04/E-COMMERCE) |
| Ancient India | ☑ [Demo](https://ancient-india-gamma.vercel.app) | ☑ [Project](https://github.com/karTik-kuMar04/Project) |

Repeat each contact check in **Contact** and **Index → Quick view**.

- [ ] Email opens a draft addressed to [kartik.profs@gmail.com](mailto:kartik.profs@gmail.com). Close without sending. Delivery is a separate, untested step.
- [x] [GitHub](https://github.com/karTik-kuMar04) opens the intended account.
- [ ] [LinkedIn](https://www.linkedin.com/in/kartik-kumar-2264662a9/) resolves to the intended profile. Record any sign-in prompt.
- [x] Both layouts link to the [résumé](../public/Kartik_Resume.pdf). The local response matched the supplied file byte for byte.
- [ ] Open the PDF in both physical device viewers and confirm the apparent phone number in the header is intended for publication.

## 3. Exercise actual devices and browsers

For each row, go from Cover to Contact and back. Pull or tap Pin, inspect the layers, search for **pin**, change projects, expand the technical notes, adjust the engraving, use the proof in Play, align both inks, save the night SVG and replay. Try a direct link to Work and Contact, refresh midway and navigate back.

- [ ] iPhone with Safari. Check portrait and landscape, safe areas, collapsing browser bars and scrolling inside the longest proof.
- [ ] Mid-range Android phone with Chrome. Check tap targets, swipes over the loupe, rotation and recovery after backgrounding.
- [ ] Desktop Safari, Firefox and Chrome. Try a physical trackpad, slow and fast scroll, reversal during a transition and repeated chapter jumps. Confirm scrolling never gets trapped.
- [ ] Test speakers and headphones at low volume. Start silent, enable sound, mute mid-cue and switch tabs. Check that no cue repeats or resumes unexpectedly.
- [x] Disable WebGL or simulate context loss. Verify stills, chapter navigation, proofs and contact links remain usable. Restore graphics and check for duplicate controls or audio.

## 4. Accessibility

- [ ] Keyboard only. Tab to the skip link, activate it, then use Tab, Shift+Tab, Enter, Space, arrows and Escape. Check visible focus, logical order, dialog containment and focus return. Reach every action without dragging.
- [ ] Test VoiceOver with Safari and NVDA with Firefox or Chrome. Verify the active chapter, headings, project titles, expanded state, angle and ink values, sound state and contact names. Hidden scenes should stay out of the reading order.
- [ ] Check 200% zoom and reflow at 320 CSS pixels. Read the full proof, reach the engraving controls, and close the panel without clipped text or horizontal page scrolling.
- [ ] Check contrast over light, dark, blue and red scenes, including hover and focus. Aim for 4.5∶1 on normal text and 3∶1 on large text and essential controls. Confirm ink alignment and selection are understandable without color or sound.
- [x] Enable reduced motion before loading and again from the Index. Confirm stationary navigation, visible content, tap alternatives and replay with sound off.

## 5. Profile the final content build

The current Chrome measurement is 179 KB of JavaScript. With Chrome installed and Playwright available to Node, run `node scripts/profile.cjs` in another terminal against the production server. Save the output. Supplement it with browser traces on the physical devices above.

- [x] Measure a cold load with cache disabled and a repeat visit. Record network conditions. Target ≤1 MB first view, ≤220 KB JavaScript, ≤130 KB fonts and ≤450 KB poster. Confirm the résumé loads only when requested.
- [x] Record a slow forward journey, rapid reverse and three Play → Contact transitions. Report median, p95 and worst frame times. Aim for 16.7 ms per frame on capable hardware. Investigate visible stalls, especially on the first press.
- [ ] Toggle Pin several times on a real display. Compare click or tap time with the first visible response. Earlier headless timings varied with the delay before the next input. Record a trace if the response exceeds 200 ms.
- [ ] Run at least 15 replays and a longer browsing session. Compare collected heap, listeners, DOM nodes and WebGL contexts after settling. Check that idle and hidden tabs stop rendering and audio resources close on mute.
- [x] Record lab LCP, CLS and interaction timings separately for mobile and desktop. Compare against project targets of LCP <2.5 s, CLS <0.1 and INP <200 ms. Record field results as unavailable until representative real-user data exists. Local tests cannot establish real-user p75.

## 6. Review decision

- [ ] Document outstanding issues below. Resolve or explicitly accept each with Kartik before considering deployment. Prioritize inaccessible navigation, unintended public information, broken destinations, crashes and reproducible performance stalls.
- [ ] Review evidence and record the decision. Completing this checklist does not authorize deployment.

| Finding or accepted limitation | Device and evidence | Owner | Fix and retest or acceptance |
| --- | --- | --- | --- |
| Android jitter and faded headings | Small-screen evidence (local `docs/review/prelaunch/README.md`) | Kartik | Retest on the affected phone |
| LinkedIn sign-in wall | Signed-out Chromium | Kartik | Confirm the intended profile after sign-in |
| Browser, accessibility and hardware gaps | Manual checks (local `docs/review/prelaunch/README.md`) | Reviewer | Record results before deciding |

**Recommendation** Hold for Android retesting and manual review.

**Owner decision** ☐ Hold for fixes  ☐ Ready for a separate deployment discussion

**Reviewed by and date** ______________________________
