# Development checks

These hooks exist only in development, not in the published game.
- `window.__game.state`: deep-copied simulation snapshot, including obstacles and current phase.
- `window.__game.action('left' | 'right' | 'jump' | 'slide')`: the same action handler as player controls.
- `window.__game.sim(seconds)`: advance the real rules at a fixed 60 Hz, bounded to 600 seconds, then refresh the HUD. Useful for reaching capture without waiting for software rendering.
- `[data-scene-ready]`: the canvas wrapper signals that two scene frames have run.
