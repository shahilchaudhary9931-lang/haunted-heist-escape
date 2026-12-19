# Haunted Heist Escape

Build a polished, playable mobile-first 3D endless-runner horror game called "HAUNTED ESCAPE: THE MIDNIGHT HEIST". This is a new standalone game project, not a landing page. Use Three.js/WebGL for real 3D perspective, models/geometry, lighting, fog, shadows and camera chase. Make it performant on Android phones with responsive touch controls and desktop keyboard controls.

GAME STORY / INTRO:
- Start on a cinematic title screen with Play, character selection (a young male thief and a young female thief), sound toggle and best score/coins.
- On Play, show a short playable-looking cinematic: two young adult adventurers sneak into an abandoned haunted mansion at night, quietly steal a glowing relic/treasure, creaking floorboards and door sounds; a terrifying ghost suddenly appears with a sting/scream; both characters panic and run toward the exit.
- The intro must be skippable at ANY moment by tapping/clicking anywhere or a clear Skip button. On skip, transition cleanly into the runner.
- Use original stylized-realistic characters and ghost, not copyrighted Temple Run assets. No gore.

ENDLESS RUNNER:
- Third-person over-the-shoulder camera, three-lane path through haunted forest/ruined estate at night, perspective depth, atmospheric fog, moonlight, lanterns, ruins, trees, graveyard props, particles and dynamic lighting.
- Player can switch lanes (swipe left/right or tap left/right screen halves), jump (swipe up / up arrow / space), slide (swipe down / down arrow). Add visible mobile control hints/buttons if helpful.
- Spawn varied obstacles (fallen logs, broken carts, tombstones, gates, pits) with fair collision timing and increasing speed/difficulty.
- Ghost chases close behind, visibly gaining on player after mistakes; on collision/game over, play a short non-graphic animation where ghost catches/lifts/carries the character into fog, then show Game Over.
- Collectible gold coins along lanes; mystery gift boxes during the run. Gifts grant random temporary power-ups: coin magnet, shield, speed boost, or bonus coins. Add clear HUD for score, distance, coins, active power-up and pause.
- Save best score and total coins locally; include restart, resume, sound on/off, character selection and a polished game-over screen.
- Sound: atmospheric haunted ambience, wind, creaking house, footsteps, ghost sting/scream, coin pickup, gift, jump/slide and collision/game-over sounds. Use generated WebAudio sound effects or original generated assets; audio starts only after user gesture and sound toggle must work.
- Add subtle screen shake, character run/jump/slide animations, coin spin, gift glow, ghost animation, responsive transitions.
- Include a clear loading state and handle WebGL unavailable gracefully.

DESIGN:
- High-quality dark cinematic horror game UI, charcoal/black, moonlit blue, muted teal and warm gold accents. Mobile portrait first, full viewport, no page scrolling. Keep UI readable and buttons large for touch.
- Implement actual playable game loop and mechanics, not just a visual mockup. Use original procedural/primitive 3D models if no external licensed assets are available. Avoid claiming photorealistic AAA assets; deliver convincing real-time 3D look within browser performance.
- Ensure the project builds and run through preview.

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/c1b7b091-1e12-4467-825d-86ef2bb0010a).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
