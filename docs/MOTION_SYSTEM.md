# Motion system • working values

K, in Parts uses one native scroll coordinate for the die, Pin and typography. A single frame scheduler also handles direct jumps and pointer movement. Durations below apply to discrete actions. Scrolling seeks an absolute pose.

## Phase 3 opening

- The full opening spans 111 small viewport height units on wide displays and 85 in portrait. The chapter needle uses the same normalized scroll position as the die. The active label changes at 30% and 66%. Direct links target the cover, midpoint and fully open pose.
- A full button-driven trip takes 1460 ms. Shorter jumps scale with distance, with a 300 ms minimum for visible travel. A wheel gesture, touch, navigation key or opening a panel interrupts it. Scrolling has no forced stop at Release.
- The optional guide falls quiet during rapid travel. Once the die settles, Pin points out the seam or comments on the active layer. Inspecting the last remaining layer triggers one acknowledgment. The next inspection returns to the selected layer's note.
- Reduced motion provides two full-height stationary views. The chapter index and graphics fallback omit the turn. A direct Release link leads to Anatomy in these modes.

## Phase 4 extension

Tools adds a second interval of equal length. The opening still occupies its original distance. From Anatomy the camera eases toward the assembly, the jig rotates and the plates align vertically. Pin travels to the chosen layer, or back to the top as a response arrives. Reversing scroll samples the same pose in reverse. In reduced motion, a third stationary page uses three stills rendered from the live rig.

Work adds the third interval. The camera tracks the red plate until its face fills the frame. A pressed title marks the middle of the turn. The shaft shortens as the camera pulls back to reveal three numbered dies. Select one to slide it forward. Dragging an unselected die previews its movement. A horizontal swipe on the selected die cycles through the titles. The ordinary title buttons work in every mode. Reduced motion uses a fourth stationary page with the same selections rendered as stills.

Play uses a fourth interval. The die swings face-on while the paper slides underneath. Between 56% and 62% of the interval both poses share the same center, size and rotation. The metal lifts to expose two inks. Dragging previews the offset and releasing at zero locks the selected ink. Keyboard and button steps commit immediately. The fifth stationary page supports the same controls without camera travel or springs.

| Event | Start with | Behaviour |
| --- | --- | --- |
| Press, focus, selection | immediately, settle 110ms | Sharp contrast change. Use linear for a short indicator. Never delay focus. |
| Guide looks or points | 180–240ms | cubic-bezier(.18,.74,.24,1). One response per new target. |
| Open annotation / close | 320 / 190ms | Reveal from its source with cubic-bezier(.2,.8,.25,1). Retract into the same edge with (.55,0,.8,.35). |
| Heavy part | 620ms | (.65,0,.24,1) on a fixed axis. Short mechanical stop. |
| Camera / change of scale | 760–940ms | (.55,.02,.28,1). Keep one landmark anchored. Allow interruption. |
| Playground release | mass 1, stiffness 205, damping 23 | One small overshoot, then rest. Never apply to body text or scroll position. |

- Map one viewport of native travel to one substantial change. Start near 0.8–1.2 viewport heights, shorter on phones. Pin only to clarify a transformation. No wheel capture, forced snap or wait for an animation. Limit cursor parallax to 8px or camera yaw to 3°. Set both to zero on touch.
- Compute chapter progress from measured start and end, clamped to [0,1]. Sample all poses from that value. Use velocity only for secondary reactions. Seek correctly on resize, font load, jump, back, refresh, fast flick or reversal. Never count scroll ticks. Keep discovery state independent.
- Withdraw Pin, turn into shadow and separate parallel plates. Reverse to reassemble. Give each reveal one clear spatial cause. Stagger related pieces by 35–55ms with a total spread below 220ms.
- Idle is mostly still. One glance after a pause, then sleep. No loops on hidden tabs. No rapid flashing, fast strobing line patterns or motion behind reading text.
- Respect OS reduced motion and an explicit site control. Use anchored end poses, instant navigation, natural document flow and optional opacity changes up to 100ms. Remove pinning, optical movement, camera travel and springs. Keep labels, choices, consequences and replay.
- Sound starts muted. Offer opt-in with a visible off switch, remember preference locally and require a gesture before playback. Use short licensed or original cues on explicit actions only. Avoid hover repetition. Sound never delivers unique information.

## Play to Contact

From progress 4 to 5 the paper opens out, the camera squares the die to the sheet and the die lifts away. Keep the K aligned to the same paper position through the press. Sample the paper, metal, guide and invitation from absolute progress in both directions. Each unit of final ink adjustment contributes 0.32° of rotation to the impression. A skipped proof leaves it upright.

Replay from Contact lifts the finished sheet off the cover over 760 ms. New navigation interrupts the lift. Return to beginning goes straight to the cover. Reduced motion and the still fallback omit the replay lift.

## Phase 5 • Inspection

The Tools dial takes its rotation from the current station. Searching for Pin gives the outer scale one additional quarter turn. The print drawer enters from the right on wide screens and rises from below on phones. With reduced motion, remove the entrance and dial sweep and require a deliberate action to engage the lens.

The lens follows the current pointer directly in paper coordinates. Its translation and the offset of its SVG sample have a single owner. Pointer cancellation restores the last fixed location. The paper still owns scroll transforms and each ink keeps its original offset. There is no cursor animation loop.

## Phase 6 • Pressure and sound

Only adjacent button trips into Play or Contact slow as the die meets the paper. Progress still follows the original scroll coordinate, so reversing a gesture or interrupting a trip preserves the pose. The final shadow closes toward the die at 4.55 and separates again after 4.64. Ink controls settle over 190 ms.

One local audio buffer supplies nine cues. A deliberate opt-in loads and decodes it on demand. A short mechanical room tone fades during a button-driven turn. Forward crossings at 0.16, 0.53, 3.55 and 4.54 trigger the release, slider and two presses. Ignore reverse motion, large jumps and passive reflow. On stationary pages a direct action supplies a discrete cue. Stop all sources on mute, page hide or teardown. See listening notes (local `docs/review/finish/README.md`).
