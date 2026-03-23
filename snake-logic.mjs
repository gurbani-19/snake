export const INITIAL_DIRECTION = "right";

export const DIRECTION_VECTORS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

const OPPOSITES = {
  up: "down",
  down: "up",
  left: "right",
  right: "left",
};

export function createInitialState(size = 16) {
  const center = Math.floor(size / 2);
  const snake = [
    { x: center, y: center },
    { x: center - 1, y: center },
    { x: center - 2, y: center },
  ];

  return {
    size,
    snake,
    direction: INITIAL_DIRECTION,
    queuedDirection: INITIAL_DIRECTION,
    food: findNextFoodPosition(snake, size, 0),
    score: 0,
    status: "idle",
  };
}

export function queueDirection(state, nextDirection) {
  if (!DIRECTION_VECTORS[nextDirection]) {
    return state;
  }

  const basisDirection =
    state.status === "idle" ? state.direction : state.queuedDirection;

  if (
    state.snake.length > 1 &&
    OPPOSITES[basisDirection] === nextDirection
  ) {
    return state;
  }

  return {
    ...state,
    queuedDirection: nextDirection,
    status: state.status === "idle" ? "running" : state.status,
  };
}

export function togglePause(state) {
  if (state.status === "running") {
    return { ...state, status: "paused" };
  }

  if (state.status === "paused") {
    return { ...state, status: "running" };
  }

  return state;
}

export function stepGame(state, foodSeed = 0) {
  if (state.status !== "running") {
    return state;
  }

  const direction = state.queuedDirection;
  const movement = DIRECTION_VECTORS[direction];
  const currentHead = state.snake[0];
  const nextHead = {
    x: currentHead.x + movement.x,
    y: currentHead.y + movement.y,
  };

  if (isOutOfBounds(nextHead, state.size)) {
    return {
      ...state,
      direction,
      status: "game-over",
    };
  }

  const willEat = positionsEqual(nextHead, state.food);
  const bodyToCheck = willEat ? state.snake : state.snake.slice(0, -1);

  if (bodyToCheck.some((segment) => positionsEqual(segment, nextHead))) {
    return {
      ...state,
      direction,
      status: "game-over",
    };
  }

  const nextSnake = [nextHead, ...state.snake];
  if (!willEat) {
    nextSnake.pop();
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    queuedDirection: direction,
    food: willEat
      ? findNextFoodPosition(nextSnake, state.size, foodSeed)
      : state.food,
    score: willEat ? state.score + 1 : state.score,
  };
}

export function findNextFoodPosition(snake, size, seed = 0) {
  const occupied = new Set(snake.map(toKey));
  const openCells = [];

  for (let y = 0; y < size; y += 1) {
    for (let x = 0; x < size; x += 1) {
      const cell = { x, y };
      if (!occupied.has(toKey(cell))) {
        openCells.push(cell);
      }
    }
  }

  if (openCells.length === 0) {
    return null;
  }

  return openCells[seed % openCells.length];
}

export function positionsEqual(a, b) {
  return Boolean(a && b) && a.x === b.x && a.y === b.y;
}

export function isOutOfBounds(position, size) {
  return (
    position.x < 0 ||
    position.y < 0 ||
    position.x >= size ||
    position.y >= size
  );
}

function toKey(position) {
  return `${position.x},${position.y}`;
}
