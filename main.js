import {
  createInitialState,
  queueDirection,
  stepGame,
  togglePause,
} from "./snake-logic.mjs";
import { DEFAULT_LEVEL, getLevelConfig } from "./game-config.mjs";

const board = document.querySelector("#board");
const score = document.querySelector("#score");
const status = document.querySelector("#status");
const homeButton = document.querySelector("#home-button");
const pauseButton = document.querySelector("#pause-button");
const restartButton = document.querySelector("#restart-button");
const controlButtons = document.querySelectorAll("[data-direction]");
const levelLabel = document.querySelector("#level-label");
const gridLabel = document.querySelector("#grid-label");
const speedLabel = document.querySelector("#speed-label");

const params = new URLSearchParams(window.location.search);
const levelKey = params.get("level") ?? window.localStorage.getItem("snake-level") ?? DEFAULT_LEVEL;
const level = getLevelConfig(levelKey);

window.localStorage.setItem("snake-level", level.key);

let state = createInitialState(level.gridSize);
let moveCount = 0;
let intervalId = null;

buildBoard(state.size);
render();
startLoop();

window.addEventListener("keydown", (event) => {
  const nextDirection = keyToDirection(event.key);

  if (nextDirection) {
    event.preventDefault();
    state = queueDirection(state, nextDirection);
    render();
    return;
  }

  if (event.key === " ") {
    event.preventDefault();
    state = togglePause(state);
    render();
  }
});

homeButton.addEventListener("click", () => {
  window.location.href = "./index.html";
});

pauseButton.addEventListener("click", () => {
  state = togglePause(state);
  render();
});

restartButton.addEventListener("click", restartGame);

controlButtons.forEach((button) => {
  button.addEventListener("click", () => {
    state = queueDirection(state, button.dataset.direction);
    render();
  });
});

window.addEventListener("beforeunload", () => {
  window.clearInterval(intervalId);
});

function restartGame() {
  moveCount = 0;
  state = createInitialState(level.gridSize);
  render();
}

function startLoop() {
  intervalId = window.setInterval(() => {
    if (state.status !== "running") {
      return;
    }

    moveCount += 1;
    state = stepGame(state, moveCount);
    render();

    if (state.food === null && state.status === "running") {
      state = {
        ...state,
        status: "game-over",
      };
      render();
    }
  }, level.tickMs);
}

function buildBoard(size) {
  board.style.gridTemplateColumns = `repeat(${size}, minmax(0, 1fr))`;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < size * size; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    fragment.appendChild(cell);
  }

  board.replaceChildren(fragment);
}

function render() {
  const cells = board.children;
  const snakeKeys = new Set(state.snake.map((segment) => toKey(segment)));
  const headKey = toKey(state.snake[0]);
  const foodKey = state.food ? toKey(state.food) : null;

  for (let y = 0; y < state.size; y += 1) {
    for (let x = 0; x < state.size; x += 1) {
      const cell = cells[y * state.size + x];
      const cellKey = toKey({ x, y });
      cell.className = "cell";

      if (snakeKeys.has(cellKey)) {
        cell.classList.add("snake");
      }

      if (cellKey === headKey) {
        cell.classList.add("head");
      }

      if (foodKey && cellKey === foodKey) {
        cell.classList.add("food");
      }
    }
  }

  score.textContent = String(state.score);
  status.textContent = getStatusText(state);
  pauseButton.textContent = state.status === "paused" ? "Resume" : "Pause";
  pauseButton.disabled = state.status === "game-over";
  levelLabel.textContent = level.label;
  gridLabel.textContent = `${level.gridSize}x${level.gridSize}`;
  speedLabel.textContent = `${level.tickMs} ms`;
}

function getStatusText(currentState) {
  if (currentState.status === "idle") {
    return "Press any arrow key or WASD to start.";
  }

  if (currentState.status === "paused") {
    return "Paused. Press Space or Resume to continue.";
  }

  if (currentState.status === "game-over") {
    const fullBoard = currentState.food === null;
    return fullBoard
      ? `You cleared the board with ${currentState.score} points. Restart to play again.`
      : `Game over at ${currentState.score} points. Restart to try again.`;
  }

  return `Running. Food at row ${currentState.food.y + 1}, column ${
    currentState.food.x + 1
  }.`;
}

function keyToDirection(key) {
  const directionMap = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right",
    w: "up",
    W: "up",
    s: "down",
    S: "down",
    a: "left",
    A: "left",
    d: "right",
    D: "right",
  };

  return directionMap[key] ?? null;
}

function toKey(position) {
  return `${position.x},${position.y}`;
}
