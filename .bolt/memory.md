# Project memory

## Product intent & audience

- Personal/landing-style website with a striking animated visual backdrop; audience appears general/visitor-facing.
- Now includes an embedded playable chess game as a core interactive feature alongside the decorative animated background.

## Brand personality & voice

- Sleek, cosmic, tech-forward vibe; black + white palette with only a touch of blue — avoid heavy blue color washes (aurora/northern-lights effects explicitly rejected).

## Visual design & UX direction

- Background: animated 3D starfield flying toward the viewer through dark space, purely decorative behind foreground content; must not block pointer events or hurt readability.
- Palette: black base, mostly white stars; only ~1 in 7 stars carries a faint icy-blue tint.
- Effects: warp streaks on close stars, bright white cores, per-star twinkle, gently breathing flight speed, occasional shooting stars, soft dark vignette; mouse-tilt parallax.
- Chess game rendered as a dark glass (translucent) panel below the heading so the starfield glows through; pieces/styling follow the black/white palette with subtle blue hints.
- Chess UX: legal-move dots, capture rings, king square glows red on check, move list, captured-pieces display, New game/Undo buttons, promotion picker modal.
- Must work with both mouse and touch.
- Quality: sharp rendering on high-DPI screens; respect `prefers-reduced-motion`.
- Avoid: flat 2D backgrounds; aurora-like colored washes.

## Decisions, constraints & rationale

- Replaced flat 2D starfield with real 3D canvas for depth and dynamism; later desaturated per feedback, adding streaks, twinkle, shooting stars, vignette.
- Mouse-tilt parallax adds interactivity without extra UI; fully client-side, no external assets.
- Chess uses a proper chess rules library (legal moves, castling, en passant, check/checkmate) rather than hand-rolled logic; no AI opponent yet — two-player local only.

## Open questions & assumptions

- Exact site type still unknown (personal site? portfolio? landing page?).
- Chess: user may want a computer opponent (AI), larger pieces, or board flipping.
- Performance on low-end devices unverified; may need particle-count or reduced-motion fallback.
- Possible future tuning: starfield speed, or removing blue entirely.