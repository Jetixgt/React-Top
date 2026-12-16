import { useEffect, useRef, useState } from "react";
import { scrollGameIntoView } from "../utils/scrollGameIntoView";
import { Hedgehog, Mole } from "./MoleSprites";

const ROUND_MS = 30000;
const HOLE_COUNT = 9;
const HIT_MS = 380;
const DOWN_MS = 170;
const POPUP_MS = 600;

// Лунки 3×3 повторяют раскладку клавиш Q W E / A S D / Z X C и цифр на Numpad
const HOLE_KEYS = ["Q", "W", "E", "A", "S", "D", "Z", "X", "C"];
const KEY_TO_HOLE = {
  KeyQ: 0, KeyW: 1, KeyE: 2,
  KeyA: 3, KeyS: 4, KeyD: 5,
  KeyZ: 6, KeyX: 7, KeyC: 8,
  Numpad7: 0, Numpad8: 1, Numpad9: 2,
  Numpad4: 3, Numpad5: 4, Numpad6: 5,
  Numpad1: 6, Numpad2: 7, Numpad3: 8,
};

function random(min, max) {
  return min + Math.random() * (max - min);
}

function comboMultiplier(combo) {
  return Math.min(1 + Math.floor(combo / 5), 5);
}

function createGame() {
  return {
    elapsed: 0,
    holes: Array(HOLE_COUNT).fill(null),
    popups: [],
    nextSpawn: 400,
    nextId: 1,
    lastHole: -1,
    score: 0,
    combo: 0,
    hits: 0,
    clicks: 0,
  };
}

function secondsLeft(game) {
  return Math.max(0, Math.ceil((ROUND_MS - game.elapsed) / 1000));
}

function snapshot(game) {
  return {
    holes: game.holes.map((hole) => hole && { id: hole.id, kind: hole.kind, phase: hole.phase }),
    popups: game.popups.map(({ id, index, text, tone }) => ({ id, index, text, tone })),
    score: game.score,
    combo: game.combo,
    secondsLeft: secondsLeft(game),
  };
}

function addPopup(game, index, text, tone) {
  game.popups.push({ id: game.nextId++, index, text, tone, until: game.elapsed + POPUP_MS });
}

// Чем дальше раунд, тем чаще и короче появляются кроты и тем больше их сразу
function spawnMole(game) {
  const progress = Math.min(game.elapsed / ROUND_MS, 1);
  const maxUp = progress < 0.3 ? 1 : progress < 0.7 ? 2 : 3;
  const upCount = game.holes.filter((hole) => hole && hole.phase === "up").length;
  if (upCount >= maxUp) return false;

  const free = [];
  game.holes.forEach((hole, index) => {
    if (!hole && index !== game.lastHole) free.push(index);
  });
  if (free.length === 0) return false;

  const index = free[Math.floor(Math.random() * free.length)];
  const roll = Math.random();
  let kind = "mole";
  if (game.elapsed > 4000 && roll < 0.16) kind = "hedgehog";
  else if (roll > 0.92) kind = "golden";

  const stay = (1150 - 550 * progress) * (kind === "golden" ? 0.7 : 1);
  game.holes[index] = {
    id: game.nextId++,
    kind,
    phase: "up",
    phaseEnds: game.elapsed + stay,
  };
  game.lastHole = index;
  return true;
}

// Удар по лунке: попадание по кроту, по ёжику или промах
function whackHole(game, index) {
  game.clicks += 1;
  const hole = game.holes[index];

  if (!hole || hole.phase !== "up") {
    game.combo = 0;
    addPopup(game, index, "Мимо", "miss");
    return;
  }

  game.holes[index] = { ...hole, phase: "hit", phaseEnds: game.elapsed + HIT_MS };

  if (hole.kind === "hedgehog") {
    game.score = Math.max(0, game.score - 20);
    game.combo = 0;
    addPopup(game, index, "Ай! −20", "bad");
    return;
  }

  game.hits += 1;
  game.combo += 1;
  const multiplier = comboMultiplier(game.combo);
  const points = (hole.kind === "golden" ? 50 : 10) * multiplier;
  game.score += points;
  addPopup(
    game,
    index,
    multiplier > 1 ? `+${points} ×${multiplier}` : `+${points}`,
    hole.kind === "golden" ? "bonus" : "good"
  );
}

// Возвращает true, если на поле что-то изменилось
function updateGame(game, dt) {
  game.elapsed += dt;
  const progress = Math.min(game.elapsed / ROUND_MS, 1);
  let changed = false;

  game.holes = game.holes.map((hole) => {
    if (!hole || game.elapsed < hole.phaseEnds) return hole;
    changed = true;

    if (hole.phase === "up" || hole.phase === "hit") {
      // Убежавший крот сжигает комбо, а ёжика пропускать можно
      if (hole.phase === "up" && hole.kind !== "hedgehog") game.combo = 0;
      return { ...hole, phase: "down", phaseEnds: game.elapsed + DOWN_MS };
    }
    return null;
  });

  if (game.elapsed >= game.nextSpawn) {
    changed = spawnMole(game) || changed;
    game.nextSpawn = game.elapsed + (750 - 380 * progress) * random(0.8, 1.2);
  }

  const popupCount = game.popups.length;
  game.popups = game.popups.filter((popup) => popup.until > game.elapsed);
  return changed || game.popups.length !== popupCount;
}

function WhackMoleGame({ bestScore, onFinish }) {
  const rootRef = useRef(null);
  const gameRef = useRef(null);
  const onFinishRef = useRef(onFinish);
  const [status, setStatus] = useState("ready");
  const [view, setView] = useState(() => snapshot(createGame()));
  const [result, setResult] = useState(null);

  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  // Игровой цикл: время идёт только во время игры, на паузе оно стоит
  useEffect(() => {
    if (status !== "playing") return;

    let last = performance.now();
    let shownSeconds = null;
    let frameId;

    function frame(now) {
      const game = gameRef.current;
      const dt = Math.min(now - last, 100);
      last = now;

      const changed = updateGame(game, dt);
      const seconds = secondsLeft(game);
      if (changed || seconds !== shownSeconds) {
        shownSeconds = seconds;
        setView(snapshot(game));
      }

      if (game.elapsed >= ROUND_MS) {
        const accuracy = game.clicks ? Math.round((game.hits / game.clicks) * 100) : 0;
        const finalResult = { score: game.score, hits: game.hits, accuracy };
        const isRecord = onFinishRef.current?.(finalResult) ?? false;
        setResult({ ...finalResult, isRecord });
        setStatus("over");
        return;
      }

      frameId = requestAnimationFrame(frame);
    }

    frameId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(frameId);
  }, [status]);

  // Клавиатура: QWE/ASD/ZXC или Numpad бьют по лункам, Esc или P ставят паузу
  useEffect(() => {
    if (status !== "playing" && status !== "paused") return;

    function handleKey(event) {
      if (event.repeat || event.ctrlKey || event.metaKey || event.altKey) return;

      if (event.code === "Escape" || event.code === "KeyP") {
        setStatus(status === "playing" ? "paused" : "playing");
        return;
      }

      const index = KEY_TO_HOLE[event.code];
      if (status === "playing" && index !== undefined) {
        event.preventDefault();
        whackHole(gameRef.current, index);
        setView(snapshot(gameRef.current));
      }
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [status]);

  // Если вкладку свернули или переключились на другое окно, игра встаёт на паузу
  useEffect(() => {
    if (status !== "playing") return;

    function handleVisibility() {
      if (document.hidden) setStatus("paused");
    }
    function handleBlur() {
      setStatus("paused");
    }
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
    };
  }, [status]);

  function startGame() {
    gameRef.current = createGame();
    setView(snapshot(gameRef.current));
    setResult(null);
    setStatus("playing");
    scrollGameIntoView(rootRef.current);
  }

  function hit(index) {
    if (status !== "playing" || !gameRef.current) return;
    whackHole(gameRef.current, index);
    setView(snapshot(gameRef.current));
  }

  const multiplier = comboMultiplier(view.combo);
  const timeRunningOut = status === "playing" && view.secondsLeft <= 5;

  return (
    <div className="mole-game" ref={rootRef}>
      <div className="game-hud">
        <div className="hud-item">
          <span>Очки</span>
          <strong>{view.score}</strong>
        </div>
        <div className={`hud-item${multiplier > 1 ? " hot" : ""}`}>
          <span>Комбо</span>
          <strong>×{multiplier}</strong>
        </div>
        <div className={`hud-item${timeRunningOut ? " hot" : ""}`}>
          <span>Время</span>
          <strong>{view.secondsLeft} с</strong>
        </div>
        <div className="hud-item">
          <span>Рекорд</span>
          <strong>{Math.max(bestScore, view.score)}</strong>
        </div>
        {status === "playing" && (
          <button type="button" className="hud-pause" onClick={() => setStatus("paused")}>
            Пауза
          </button>
        )}
      </div>

      <div className={`mole-field${status === "playing" ? " is-playing" : ""}`}>
        {view.holes.map((hole, index) => (
          <button
            key={index}
            type="button"
            className={`mole-hole${hole ? ` is-${hole.phase}` : ""}`}
            aria-label={`Лунка ${HOLE_KEYS[index]}`}
            onPointerDown={(event) => {
              event.preventDefault();
              hit(index);
            }}
            onClick={(event) => {
              // Мышь и палец уже обработаны в onPointerDown, здесь только Enter и пробел
              if (event.detail === 0) hit(index);
            }}
          >
            <span className="hole-dirt" aria-hidden="true" />
            <span className="mole-window" aria-hidden="true">
              {hole && (
                <span key={hole.id} className="mole-sprite">
                  {hole.kind === "hedgehog" ? (
                    <Hedgehog hit={hole.phase === "hit"} />
                  ) : (
                    <Mole golden={hole.kind === "golden"} hit={hole.phase === "hit"} />
                  )}
                </span>
              )}
            </span>
            <span className="hole-key" aria-hidden="true">{HOLE_KEYS[index]}</span>
            {view.popups
              .filter((popup) => popup.index === index)
              .map((popup) => (
                <span key={popup.id} className={`mole-popup ${popup.tone}`} aria-hidden="true">
                  {popup.text}
                </span>
              ))}
          </button>
        ))}

        {status === "ready" && (
          <div className="game-overlay">
            <div className="game-card">
              <h2>Готов бить?</h2>
              <p>
                У тебя 30 секунд. Бей кротов мышью, пальцем или клавишами{" "}
                <span className="nowrap">Q W E</span>, <span className="nowrap">A S D</span>,{" "}
                <span className="nowrap">Z X C</span>. Ёжика не трогай.
              </p>
              <button type="button" className="button-primary" onClick={startGame}>
                Начать игру
              </button>
            </div>
          </div>
        )}

        {status === "paused" && (
          <div className="game-overlay">
            <div className="game-card">
              <h2>Пауза</h2>
              <p>Кроты сидят в норах. Продолжить можно кнопкой или клавишей Esc.</p>
              <div className="game-card-actions">
                <button
                  type="button"
                  className="button-primary"
                  autoFocus
                  onClick={() => setStatus("playing")}
                >
                  Продолжить
                </button>
                <button type="button" className="button-secondary" onClick={startGame}>
                  Начать заново
                </button>
              </div>
            </div>
          </div>
        )}

        {status === "over" && result && (
          <div className="game-overlay">
            <div className={`game-card${result.isRecord ? " record" : ""}`} role="status">
              <h2>{result.isRecord ? "Новый рекорд!" : "Время вышло"}</h2>
              <p className="game-result">
                <strong>{result.score}</strong> очков
              </p>
              <p>
                Попаданий: {result.hits}, точность {result.accuracy}%
              </p>
              <button
                type="button"
                className="button-primary"
                autoFocus
                onClick={startGame}
              >
                Сыграть ещё
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default WhackMoleGame;
