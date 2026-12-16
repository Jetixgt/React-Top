// Лучшие результаты мини-игр: по одному на игрока в каждой игре
export const SCORE_KEYS = {
  toys: "toyCatchScores",
  mole: "whackMoleScores",
};

export const GUEST_ID = "guest";

export function readBestScores(storageKey) {
  try {
    const scores = JSON.parse(localStorage.getItem(storageKey));
    return scores && typeof scores === "object" && !Array.isArray(scores)
      ? scores
      : {};
  } catch {
    return {};
  }
}

// Сохраняет результат, если он лучше прежнего, и возвращает все рекорды игры
export function saveResult(storageKey, { playerId, name, score }) {
  const scores = readBestScores(storageKey);
  const previous = scores[playerId];

  if (previous && previous.score >= score) {
    scores[playerId] = { ...previous, name };
  } else {
    scores[playerId] = { name, score, date: Date.now() };
  }

  try {
    localStorage.setItem(storageKey, JSON.stringify(scores));
  } catch (error) {
    console.error("Не удалось сохранить рекорд:", error);
  }
  return scores;
}

export function getLeaderboard(scores, limit = 5) {
  return Object.entries(scores)
    .map(([playerId, record]) => ({ playerId, ...record }))
    .filter((record) => record.score > 0)
    .sort((a, b) => b.score - a.score || a.date - b.date)
    .slice(0, limit);
}
