# Implementation plan

**Project complete.** Kartik approved all seven phases, the optimized experience (local `docs/review/optimized/README.md`) and the final Work and Contact sections (local `docs/review/content/README.md`) on desktop and mobile. See the [final project handoff](../README.md) for approved content and verification limits. Review recordings and source audio stay out of the app bundle.

Navigation review and measurements (local `docs/review/navigation/README.md`) · Desktop and phone viewer (local `docs/review/index.html`) · Opening review (local `docs/review/README.md`)

## Phases

1. **Foundation** • Record the decision. Recheck current stable compatibility and licenses for Next.js App Router, React, strict TypeScript and CSS Modules. Add only needed packages. Start with semantic reading order, typed local content, tokens, route anchors, motion preference, guide state and stills.
2. **Signature** • Prove the name, role, principal object, initial guide, first action and its reversal on desktop and touch. Compare frames to the approved art. Exercise fallback and reduced motion. Profile before extending the scene.
3. **Journey** • Wire chapter selection, progress, direct jumps, replay, global controls, guide transitions, discovery state and responsive measurements. Verify reverse travel and refresh.
4. **Environments** • Build mindset, tools, work, play and contact individually. Resolve the opening motif at the end. Review each in context with its neighbours.
5. **Interaction** • Add inspection, focus feedback, optional discoveries, brief playground and alternatives. Protect reading and native scrolling.
6. **Finish** • Refine light, shadows, type, transitions, input response and optional opt-in audio. Use the Sound tool for generated cues if chosen. Record source and rights.
7. **Acceptance** • Perform the matrix below, correct reproducible issues, retain evidence and report gaps. Remain frontend-only.

## Verification after implementation

- Capture at 1920×1080, 1440×900, 1366×768, 1280×800, 1024×768, 768×1024, 430×932, 390×844, 375×812 and 360×800. Include every scene, intermediate poses, selected items, open overlays, guide states, navigation and ending. Record a continuous pass where supported.
- Test slow, fast, reverse, touch and trackpad travel, resize, mid-journey refresh, repeated jumps, keyboard-only use, zoom, screen reader order, settings, replay, reduced motion, muted and enabled sound, missing WebGL and context loss. Name emulated vs real devices.
- Run type checks, lint, relevant tests and production build. Inspect hydration, console, frame traces, input latency, allocations, memory after repeated navigation, layout shifts and idle work. Follow [performance budget](PERFORMANCE_BUDGET.md).
- After each initial scene perform two recorded visual passes. First correct hierarchy, originality, copy and mobile composition. Then correct temporal continuity, materials, affordances and edge cases. Compare before/after captures. Record measurements, limitations and retest results. No passing claims without evidence.
