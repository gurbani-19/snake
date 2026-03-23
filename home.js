import { DEFAULT_LEVEL, LEVELS, getLevelConfig } from "./game-config.mjs";

const STORAGE_KEY = "snake-level";
const levelInputs = document.querySelectorAll('input[name="level"]');
const preview = document.querySelector("#level-preview");
const startButton = document.querySelector("#start-button");

const savedLevel = window.localStorage.getItem(STORAGE_KEY) ?? DEFAULT_LEVEL;
setSelectedLevel(savedLevel);
renderPreview(savedLevel);

levelInputs.forEach((input) => {
  input.addEventListener("change", () => {
    if (!input.checked) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEY, input.value);
    renderPreview(input.value);
  });
});

startButton.addEventListener("click", () => {
  const level = getSelectedLevel();
  window.localStorage.setItem(STORAGE_KEY, level);
  window.location.href = `./game.html?level=${encodeURIComponent(level)}`;
});

function getSelectedLevel() {
  const selected = Array.from(levelInputs).find((input) => input.checked);
  return selected?.value ?? DEFAULT_LEVEL;
}

function setSelectedLevel(level) {
  const safeLevel = LEVELS[level] ? level : DEFAULT_LEVEL;
  levelInputs.forEach((input) => {
    input.checked = input.value === safeLevel;
  });
}

function renderPreview(level) {
  const config = getLevelConfig(level);
  preview.textContent = `${config.label}: ${config.gridSize}x${config.gridSize} grid, ${config.tickMs} ms per move.`;
}
