# Performance budget

K, in Parts • preliminary limits for phases 1 and 2. Record measured results separately from these goals.

| Measure | Target | Response |
| --- | --- | --- |
| LCP / CLS / INP | <2.5s / <0.1 / <200ms | Reserve media dimensions, render identity first, defer optional work. Separate lab diagnostics from real 75th-percentile field data. No analytics integration. |
| Animation | 60fps on capable devices, 16.7ms total frame | Trace scripting, layout, paint and GPU separately. Prefer stable simplified mobile movement to intermittent stalls. |
| First view transfer | Aim ≤1 MB compressed including ≤220 KB JS, ≤130 KB fonts and ≤450 KB poster | Keep 3D, audio and later chapters outside the critical path. Check actual network waterfall before revising. |
| GPU | At most one live WebGL context, starting DPR cap 1.5 desktop / 1.25 mobile | Estimate texture residency including mipmaps. Start at 2K maximum texture edge, 1K on phone. Prefer baked lighting and compressed textures. |
| Idle / lifetime | No hidden rendering or unbounded growth across five replays | Inspect frame activity, listeners, observers, GPU counts and heap after settling. Dispose owned resources. |

- **A** • First budget for bevels and specular detail on the front plate. Reuse geometry, bake fine machining and contact shadows. Avoid real-time reflections on mobile.
- Measure with a repeatable fast and slow journey on a laptop and representative phone. Warm up, record the same interval, change one variable, compare, and document the trade. Restore quality conservatively. Provide a still and all HTML content on graphics failure.

[Web Vitals definitions](https://web.dev/articles/vitals) · [R3F performance guidance](https://r3f.docs.pmnd.rs/advanced/scaling-performance)
