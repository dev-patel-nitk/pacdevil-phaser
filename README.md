PacDevil - Phaser + TypeScript sample project
--------------------------------------------

This is a minimal Vite + TypeScript + Phaser project created for the PacDevil Phase 1 assignment.
It includes simple placeholder assets so you can run the game locally.

How to run:
1. Make sure Node.js (v16+) and npm are installed.
2. Open a terminal in the project root (where package.json is).
3. Run:
   npm install
   npm run dev
4. Open the dev server URL (likely http://localhost:5173)

Controls:
- Arrow keys to move the player.
- Collect coins to increase score. High score is saved in localStorage.

Notes:
- Assets are placeholders and deliberately simple.
- The tilemap (public/assets/map.json) is a small 10x8 map with walls on the border.
- The game code is in src/scenes (PreloadScene.ts, GameScene.ts).

