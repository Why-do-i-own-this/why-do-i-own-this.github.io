# Project memory

## Product intent & audience

- Personal/landing-style website with a striking animated visual backdrop; audience appears general/visitor-facing.
- Site content (text) sits on top of a decorative animated background layer.

## Brand personality & voice

- Sleek, cosmic, tech-forward vibe — dark space aesthetic with glowing accents.

## Visual design & UX direction

- Background: animated 3D starfield flying toward the viewer through dark space.
- Palette: black/dark base with blue glowing tones on stars.
- Effects: depth-based sizing, bright streaks/motion blur on close stars, subtle twinkle.
- Interaction: mouse movement tilts the scene for parallax; background animates continuously ("moving").
- Layering: background is purely decorative behind existing text content; must not interfere with readability or pointer events on foreground elements.
- Avoid: flat 2D backgrounds (previous starfield was replaced as insufficient).

## Decisions, constraints & rationale

- Replaced earlier flat 2D starfield with a real 3D starfield implementation for depth and dynamism (user request for "moving 3D").
- Chose mouse-tilt parallax to add interactivity without extra UI.
- Implemented client-side (canvas-based), no external assets needed.

## Open questions & assumptions

- Exact purpose/site type of the page is unknown (personal site? portfolio? landing page?).
- Performance on low-end devices not yet verified; may need reduced-motion or particle-count fallback.
- Whether a `prefers-reduced-motion` accessibility fallback should be added.