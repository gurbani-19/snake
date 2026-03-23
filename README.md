# Snake Game

A minimal browser-based Snake game with a home screen, difficulty selection, classic movement, score tracking, pause, restart, and deterministic core logic tests.

## Run locally

Open `index.html` in a browser, or serve the folder with a simple local server such as:

```powershell
python -m http.server 8000
```

Then open `http://localhost:8000`.

The home page lets you choose a level before starting:

- `Easy`: `14x14` grid at `180 ms`
- `Medium`: `16x16` grid at `140 ms`
- `Hard`: `20x20` grid at `100 ms`

## Run tests

If Node.js is available, run:

```powershell
node --test snake-logic.test.mjs
```

## Manual verification

- Home screen shows `New Game` plus `Easy`, `Medium`, and `Hard`.
- Starting a game uses the selected grid size and speed.
- Arrow keys and `WASD` change movement without allowing a direct 180-degree turn.
- The snake grows and the score increases when food is collected.
- The game ends when the snake hits a wall or itself.
- `Pause` or `Space` pauses and resumes play.
- `Restart` resets the score, snake, and food placement.
- `Home` returns to the level selection screen.
- On-screen control buttons work on smaller/mobile screens.

@Gurbani Gambhir 2026
