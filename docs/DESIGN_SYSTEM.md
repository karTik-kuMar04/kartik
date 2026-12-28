# Design system • K, in Parts

The first two colours form the main contrast pair. Accents carry shape or text cues too. See [the proposals](DIRECTIONS.md) for scene inversions.

| Study | Surface / ink | Material / accent / secondary | Display | Interface |
| --- | --- | --- | --- | --- |
| A · K, in Parts | #E7D4C1 / #191612 | #B9B2A9 / #BD2612 / #FFF4E4 | Bodoni Moda Medium, roman and italic | IBM Plex Mono Medium |

- **Scale** • Desktop display 9–19vw, chapter titles 5–10vw, UI and navigation 14–18px, annotations 12–15px, guide 16–20px, body 18–22px. Phone display 17–24vw, chapter titles 12–18vw, controls and body at least 16px. These are composition targets. Use rem bounds, reflow and test zoom. Avoid rasterized copy.
- **Rhythm** • Compose 12 columns on wide screens, 8 on tablet, 4 on phone. Start with 5% outer margins and an 8px spacing unit. Keep the grid invisible. Allow deliberate optical offsets in headlines. Keep body lines under 65 characters with 1.45–1.6 leading. Use a system sans for extended prose. Guide dialogue uses sentence case.
- **Controls** • Distinguish current, available, focused, pressed and unavailable. Aim for 44px touch targets, 3px offset focus rings and underlined text actions. Reserve stable text areas during motion. Target 4.5:1 normal text and 3:1 large type and controls at the worst frame. Verify on image backgrounds. Add an opaque ground if needed.
- **Assets** • Use local licensed fonts and retain notices. Preview font files and licenses live in prototype/type. Subset only after checking rights and real language coverage. Make icons from the chosen motif with consistent optical weight. Never import an icon pack or emoji.
- **Composition test** • Make a new phone sketch before adapting desktop. Stack the name above a macro crop of the K. No miniature desktop or text behind browser chrome.

## Tools drafting view

The blueprint uses cream lettering over deep blue, with a subtle square grid and a circular scale behind the die. The vermilion mark follows the request. An underline and pressed state also identify the active plate. Wide screens pair the annotated instrument with a reading column. On phones the instrument sits above the controls, with labels to its right.

## Work close-up

The red seam becomes the ground. In the wide layout the Bodoni title sits in the left margin, with numbered edges on the right. In portrait the title sits above the rig and the lower part of the metal falls into shadow behind the list. An underline and an arrow identify the selected die and its title. The paper proof pairs each project name with a red line study and registration marks. All three studies are original SVG drawings for this review.

## Play print lab

A charcoal worktop separates the vermilion Work chapter from the warm stock of the test print. The cyan and red K share the coordinates of the metal die. An engraving from the selected Work proof shows through the overprint. The two scales use the colors of the inks alongside axis names, signed values, center ticks and explicit lock states. Phones place the paper above both controls.

## Contact imprint

The warm stock fills the frame. The light and the shape of the metal K return as a shallow impression. The relief in `public/stills/imprint.webp` comes from the die outline via `node --experimental-strip-types scripts/relief.mjs`. Pin sits on its baseline. On wide screens the invitation occupies the original title column. On phones the imprint sits above the invitation. Contact and Quick view share one address list, with pending destinations as plain text.

## The visitor’s print

Repeat the Work proof’s geometry in the Play ink and the take-home SVG. Use the same K outline, paper color family and corner punctuation throughout. The outline, orbit and overprint each change a different part of the image. When all three are present, a night edition reverses the paper and ink. The red full stop becomes deep blue when the night edition is selected.

The loupe samples vector artwork with the paper’s own coordinate system. Its bright rim and inset scale differentiate it from Pin. Fine pointers use an original crosshair for inspection and opposing arrows for movable parts. Native focus outlines and permanent plus, minus and 3× controls keep actions available on phones and keyboards.

## Finishing details

The speaker is an original drawing in Icons.tsx. A cross and two waves distinguish mute and playback without color. The desktop label uses the chapter ruler type. Small phones keep the icon in a 44px target. A dark ground protects the label over reflective metal. The sound control also appears in the sticky top line of each drawer.

The steel now has cooler shadows, a warm highlight and fine rings that soften at small screen sizes. Grain is lighter on the Work close-up. A soft shadow under the opening die contracts under the final press. More space between the cover letters and a lighter texture on the closing page frame the same silhouette.
