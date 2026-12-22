# T-Mental – Native Mobile Motion Design

Design only, not a feature implementation. The newest visual direction is `concepts/10-native-iphone-ui.webp`. The earlier mobile screens are references for flows. The original botanicals, pond and journal images are in `assets/`. The ten-second `motion/09-breathing-preview.mp4` demonstrates the aesthetic; its controls are not interactive.

## Look and feel
- Native iPhone-inspired clean sans-serif type, large page titles, clear hierarchy, forest green and warm cream, soft continuous corners, restrained frosted surfaces.
- Dark immersive hero, cream content, floating pill tab navigation. Keep touch targets at a comfortable size, natural safe areas, accessible contrast and explicit button labels. Don't recreate fake status bars as real UI.
- Botanical art adds character, not noise. Use it as art within appropriately sized cards, not as the UI itself.

## Motion choreography (design recommendations)
1. Open a card: preserve its image focal point, expand smoothly into full-screen content (about 350 ms), softly fade supporting labels as the new title settles.
2. Switch tabs: the active pill slides to the next item and icon subtly scales; content fades with a small 8 px vertical shift (about 220 ms). Retain previous scroll and input.
3. Mood check-in: the chosen mood gently compresses and springs back, selected label appears and color transitions without judging or ranking feelings. Never use streaks or scores.
4. Breath space: a soft growing/shrinking orb, slow petal rotation, traveling ripples, and slowly drifting scenery. Clear phase labels, pause and exit always visible; let the user set their own pace. The video timing is merely visual.
5. Journal: transition into the writing view without shifting focus or hiding typed text; a subtle save acknowledgement, not an intrusive celebration. Keep the keyboard and accessibility in mind.
6. Background art and scrolling: restrained depth/parallax while scrolling, no scroll lock. Avoid multiple competing motion focal points.
7. Reduced motion: honor system preferences, replace traveling movement with brief crossfades/static states, offer pause for ambient loops. Nothing essential depends on animation.

Prefer performant CSS transforms and opacity over heavy video backgrounds for interactive implementation. The video is a design reference, not a requirement to embed a movie. All files are design material; no application code is changed.
