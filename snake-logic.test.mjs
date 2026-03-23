import test from "node:test";
import assert from "node:assert/strict";

import {
  createInitialState,
  findNextFoodPosition,
  queueDirection,
  stepGame,
} from "./snake-logic.mjs";
import { getLevelConfig } from "./game-config.mjs";

test("queueDirection starts the game and prevents reverse turns", () => {
  let state = createInitialState(8);
  state = queueDirection(state, "up");

  assert.equal(state.status, "running");
  assert.equal(state.queuedDirection, "up");

  state = queueDirection(state, "down");
  assert.equal(state.queuedDirection, "up");
});

test("stepGame moves forward without changing score when food is not eaten", () => {
  const state = {
    ...createInitialState(8),
    status: "running",
    food: { x: 0, y: 0 },
  };

  const nextState = stepGame(state, 0);

  assert.deepEqual(nextState.snake[0], { x: 5, y: 4 });
  assert.equal(nextState.snake.length, 3);
  assert.equal(nextState.score, 0);
});

test("stepGame grows the snake and increments score after eating food", () => {
  const state = {
    ...createInitialState(8),
    status: "running",
    food: { x: 5, y: 4 },
  };

  const nextState = stepGame(state, 3);

  assert.equal(nextState.score, 1);
  assert.equal(nextState.snake.length, 4);
  assert.deepEqual(nextState.snake[0], { x: 5, y: 4 });
  assert.notDeepEqual(nextState.food, { x: 5, y: 4 });
});

test("stepGame ends the game when the snake hits a wall", () => {
  const state = {
    size: 4,
    snake: [
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
    ],
    direction: "right",
    queuedDirection: "right",
    food: { x: 0, y: 0 },
    score: 0,
    status: "running",
  };

  const nextState = stepGame(state, 0);

  assert.equal(nextState.status, "game-over");
});

test("stepGame ends the game when the snake hits itself", () => {
  const state = {
    size: 6,
    snake: [
      { x: 2, y: 2 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
      { x: 1, y: 2 },
      { x: 1, y: 1 },
      { x: 2, y: 1 },
    ],
    direction: "up",
    queuedDirection: "left",
    food: { x: 5, y: 5 },
    score: 2,
    status: "running",
  };

  const nextState = stepGame(state, 0);

  assert.equal(nextState.status, "game-over");
});

test("findNextFoodPosition skips occupied cells deterministically", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 2, y: 0 },
  ];

  assert.deepEqual(findNextFoodPosition(snake, 3, 0), { x: 0, y: 1 });
  assert.deepEqual(findNextFoodPosition(snake, 3, 4), { x: 1, y: 2 });
});

test("difficulty config falls back safely and exposes distinct board settings", () => {
  assert.deepEqual(getLevelConfig("easy"), {
    key: "easy",
    label: "Easy",
    gridSize: 14,
    tickMs: 180,
  });

  assert.equal(getLevelConfig("hard").gridSize, 20);
  assert.equal(getLevelConfig("missing").key, "medium");
});
