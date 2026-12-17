# Project memory

## Product intent & audience

- Personal/landing-style website with a striking animated visual backdrop; audience is general/visitor-facing.
- Interactive games are a core feature: embedded chess game plus a Tetris game, both alongside the decorative animated background.

## Brand personality & voice

- Sleek, cosmic, tech-forward vibe; black + white palette with only a touch of blue — avoid heavy blue color washes (aurora/northern-lights effects explicitly rejected).

## Visual design & UX direction

- Background: animated 3D starfield flying toward the viewer through dark space, purely decorative behind foreground content; must not block pointer events or hurt readability.
- Palette: black base, mostly white stars; only ~1 in 7 stars carries a faint icy-blue tint.
- Effects: warp streaks on close stars, bright white cores, per-star twinkle, gently breathing flight speed, occasional shooting stars, soft dark vignette; mouse-tilt parallax.
- Page scrolls naturally — do not lock content to a single viewport.
- Chess: rendered as a dark glass (translucent) panel; larger squares with pieces scaled to them, using a reliable font stack so glyphs don't render as fallback characters. UX: legal-move dots, capture rings, king square glows red on check, move list, captured pieces, New game/Undo, promotion picker modal.
- Tetris: dark glass panel below chess; score, line count, next-piece preview, ghost landing outline, Start/Pause/Restart, gravity speeds up every 10 lines.
- Controls: keyboard (arrows, space) plus touch (tap to rotate, swipe sideways to move, swipe down to drop); everything works with mouse and touch.
- Quality: sharp rendering on high-DPI screens; respect `prefers-reduced-motion`.
- Avoid: flat 2D backgrounds; aurora-like colored washes; font-dependent chess glyph rendering.

## Decisions, constraints & rationale

- Replaced flat 2D starfield with real 3D canvas for depth and dynamism; later desaturated per feedback, adding streaks, twinkle, shooting stars, vignette.
- Mouse-tilt parallax adds interactivity without extra UI; fully client-side, no external assets.
- Chess uses a proper chess rules library (legal moves, castling, en passant, check/checkmate) rather than hand-rolled logic; no AI opponent yet — two-player local only.
- Chess pieces were broken for the user (bad glyph rendering) — fixed by enlarging the board and using a dependable font stack; fall back to hand-drawn/SVG pieces if the user still sees issues.
- User complained the page wasn't scrollable; layout changed from fixed-viewport to natural document flow.
- Tetris added per explicit request as a second game panel.

## Open questions & assumptions

- Exact site type still unknown (personal site? portfolio? landing page?).
- Chess: user may want a computer opponent (AI), board flipping, or further piece-styling tweaks; if glyph pieces still look wrong, plan is to switch to drawn SVG graphics (user's browser unknown).
- Performance on low-end devices unverified; may need particle-count or reduced-motion fallback for the starfield and games.
- Possible future tuning: starfield speed, or removing blue entirely; more games or a game-menu structure may be wanted as interactive content grows.