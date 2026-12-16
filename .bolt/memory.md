# Project memory

## Product intent & audience

- Personal/landing-style website with a striking animated visual backdrop; audience appears general/visitor-facing.
- Site content (text) sits on top of a decorative animated background layer.

## Brand personality & voice

- Sleek, cosmic, tech-forward vibe; user's palette is black + white with only a touch of blue — avoid heavy blue color washes (e.g. aurora/northern-lights effects were explicitly rejected).

## Visual design & UX direction

- Background: animated 3D starfield flying toward the viewer through dark space, purely decorative behind foreground text; must not block pointer events or hurt readability.
- Palette: black base, mostly white stars; only ~1 in 7 stars carries a faint icy-blue tint. Avoid saturated blue dominance.
- Effects: sharp "warp" streaks as stars pass, bright white cores on closest stars, per-star subtle twinkle, gently "breathing" flight speed, occasional shooting stars, soft dark vignette for a cinematic feel.
- Interaction: mouse movement tilts the scene for parallax.
- Quality: sharp rendering on high-DPI screens; respect `prefers-reduced-motion`.
- Avoid: flat 2D backgrounds; aurora-like colored washes.

## Decisions, constraints & rationale

- Replaced earlier flat 2D starfield with a real 3D canvas implementation for depth and dynamism.
- Rebuilt animation after user feedback: desaturated toward black/white with rare blue accents, added streak quality, twinkle, shooting stars, vignette.
- Mouse-tilt parallax adds interactivity without extra UI; fully client-side, no external assets.

## Open questions & assumptions

- Exact purpose/site type of the page is unknown (personal site? portfolio? landing page?).
- Performance on low-end devices not yet verified; may need reduced-motion or particle-count fallback.
- User may want further tuning (speed, or blue removed entirely).