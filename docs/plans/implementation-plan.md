# Implementation Plan

1. Build deterministic Phage Wars-inspired colony simulation with fixed-step updates.
2. Add click-to-select and click-to-send controls, plus AI launch cadence.
3. Add evolutionary upgrade thresholds tied to score growth.
4. Provide browser hooks: `window.advanceTime(ms)` and `window.render_game_to_text()`.
5. Verify via tests, self-check, build, and Playwright captures.
