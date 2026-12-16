import { useEffect, useRef, useState } from "react";
import { useTheme } from "../context/ThemeContext";
import { scrollGameIntoView } from "../utils/scrollGameIntoView";

const TOYS = ["🧸", "🎈", "🚂", "🤖", "🧩", "🦆", "🎲", "🪀", "🪁", "⚽", "🚗", "🎁"];
const START_LIVES = 3;
const MAX_LIVES = 5;
const BOX = { width: 108, height: 48, bottom: 20 };
const ITEM_SIZE = 42;
const BOX_SPEED = 640;
const EMOJI_FONT = '"Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif';
const TEXT_FONT = '"Shantell Sans Variable", "Ysabeau Infant Variable", sans-serif';

function random(min, max) {
  return min + Math.random() * (max - min);
}

function clampBox(game) {
  const half = BOX.width / 2;
  game.boxX = Math.min(Math.max(game.boxX, half), Math.max(game.width - half, half));
}

// Множитель растёт на 1 за каждые 5 игрушек подряд, но не больше ×5
function comboMultiplier(combo) {
  return Math.min(1 + Math.floor(combo / 5), 5);
}

function createGame(width, height) {
  return {
    width,
    height,
    boxX: width / 2,
    targetX: null,
    keys: { left: false, right: false },
    items: [],
    popups: [],
    score: 0,
    lives: START_LIVES,
    combo: 0,
    caught: 0,
    elapsed: 0,
    spawnIn: 0.6,
    shake: 0,
    flash: 0,
  };
}

function spawnItem(game) {
  const roll = Math.random();
  const bombChance = Math.min(0.12 + game.elapsed * 0.003, 0.28);
  let type = "toy";
  if (roll < bombChance) type = "bomb";
  else if (roll < bombChance + 0.04) type = "star";
  else if (roll < bombChance + 0.07 && game.lives < MAX_LIVES) type = "heart";

  const emoji = {
    toy: TOYS[Math.floor(Math.random() * TOYS.length)],
    star: "⭐",
    heart: "❤️",
    bomb: "💣",
  }[type];
  const size = type === "toy" ? ITEM_SIZE : ITEM_SIZE - 4;

  game.items.push({
    type,
    emoji,
    size,
    x: random(size, game.width - size),
    y: -size,
    speed: Math.min(150 + game.elapsed * 5, 470) * random(0.85, 1.2),
    angle: random(-0.4, 0.4),
    spin: random(-1.5, 1.5),
  });
}

function addPopup(game, x, y, text, tone) {
  game.popups.push({ x, y, text, tone, life: 1 });
}

function catchItem(game, item, boxTop) {
  const y = boxTop - 18;

  if (item.type === "bomb") {
    game.lives -= 1;
    game.combo = 0;
    game.shake = 0.35;
    game.flash = 0.45;
    addPopup(game, item.x, y, "Бах!", "bad");
    return;
  }

  if (item.type === "heart") {
    game.lives = Math.min(game.lives + 1, MAX_LIVES);
    addPopup(game, item.x, y, "+1 жизнь", "bonus");
    return;
  }

  game.combo += 1;
  game.caught += 1;
  const multiplier = comboMultiplier(game.combo);
  const points = (item.type === "star" ? 50 : 10) * multiplier;
  game.score += points;
  addPopup(
    game,
    item.x,
    y,
    multiplier > 1 ? `+${points} ×${multiplier}` : `+${points}`,
    item.type === "star" ? "bonus" : "good"
  );
}

function missItem(game, item) {
  // Бомбу, звезду и сердце можно пропустить без штрафа
  if (item.type !== "toy") return;

  game.lives -= 1;
  game.combo = 0;
  game.flash = 0.3;
  addPopup(game, item.x, game.height - BOX.bottom - 12, "Мимо!", "bad");
}

function updateGame(game, dt) {
  game.elapsed += dt;
  game.shake = Math.max(0, game.shake - dt);
  game.flash = Math.max(0, game.flash - dt * 1.5);

  const direction = Number(game.keys.right) - Number(game.keys.left);
  if (direction !== 0) {
    game.boxX += direction * BOX_SPEED * dt;
    game.targetX = null;
  } else if (game.targetX !== null) {
    game.boxX += (game.targetX - game.boxX) * Math.min(1, dt * 16);
  }
  clampBox(game);

  game.spawnIn -= dt;
  if (game.spawnIn <= 0) {
    spawnItem(game);
    game.spawnIn = Math.max(0.36, 0.95 - game.elapsed * 0.01) * random(0.75, 1.25);
  }

  const boxTop = game.height - BOX.bottom - BOX.height;
  const half = BOX.width / 2;
  const falling = [];

  for (const item of game.items) {
    item.y += item.speed * dt;
    item.angle += item.spin * dt;
    const radius = item.size / 2;

    const inBox =
      item.y + radius >= boxTop &&
      item.y - radius <= boxTop + BOX.height / 2 &&
      Math.abs(item.x - game.boxX) <= half + radius * 0.3;

    if (inBox) {
      catchItem(game, item, boxTop);
    } else if (item.y - radius > game.height) {
      missItem(game, item);
    } else {
      falling.push(item);
    }
  }
  game.items = falling;

  for (const popup of game.popups) {
    popup.y -= 46 * dt;
    popup.life -= dt * 1.2;
  }
  game.popups = game.popups.filter((popup) => popup.life > 0);
}

function roundedRect(ctx, x, y, width, height, radius) {
  ctx.beginPath();
  if (ctx.roundRect) {
    ctx.roundRect(x, y, width, height, radius);
  } else {
    ctx.rect(x, y, width, height);
  }
}

// Коробка в стиле интерфейса: жёлтая, с обводкой и жёсткой тенью
function drawBox(ctx, centerX, top, colors) {
  const left = centerX - BOX.width / 2;

  ctx.fillStyle = colors.shadow;
  roundedRect(ctx, left + 5, top + 5, BOX.width, BOX.height, 10);
  ctx.fill();

  ctx.fillStyle = colors.yellow;
  roundedRect(ctx, left, top, BOX.width, BOX.height, 10);
  ctx.fill();

  ctx.fillStyle = colors.red;
  ctx.fillRect(centerX - 8, top + 18, 16, BOX.height - 19.5);

  ctx.lineWidth = 3;
  ctx.strokeStyle = colors.ink;
  roundedRect(ctx, left, top, BOX.width, BOX.height, 10);
  ctx.stroke();

  ctx.fillStyle = colors.ink;
  roundedRect(ctx, left + 9, top + 7, BOX.width - 18, 9, 5);
  ctx.fill();
}

function drawGame(ctx, game, colors, calm) {
  if (!colors) return;
  const { width, height } = game;
  ctx.clearRect(0, 0, width, height);

  ctx.save();
  if (game.shake > 0 && !calm) {
    ctx.translate(random(-6, 6), random(-4, 4));
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (const item of game.items) {
    ctx.save();
    ctx.translate(item.x, item.y);
    ctx.rotate(item.angle);
    ctx.font = `${item.size}px ${EMOJI_FONT}`;
    ctx.fillText(item.emoji, 0, 0);
    ctx.restore();
  }

  drawBox(ctx, game.boxX, height - BOX.bottom - BOX.height, colors);

  ctx.font = `700 17px ${TEXT_FONT}`;
  ctx.lineJoin = "round";
  for (const popup of game.popups) {
    ctx.globalAlpha = Math.max(popup.life, 0);
    ctx.lineWidth = 5;
    ctx.strokeStyle = colors.surface;
    ctx.strokeText(popup.text, popup.x, popup.y);
    ctx.fillStyle = colors[popup.tone];
    ctx.fillText(popup.text, popup.x, popup.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();

  if (game.flash > 0) {
    ctx.globalAlpha = game.flash * 0.35;
    ctx.fillStyle = colors.bad;
    ctx.fillRect(0, 0, width, height);
    ctx.globalAlpha = 1;
  }
}

function readColors(element) {
  const styles = getComputedStyle(element);
  const read = (name) => styles.getPropertyValue(name).trim();
  return {
    ink: read("--ink"),
    shadow: read("--shadow-ink"),
    surface: read("--surface"),
    yellow: read("--yellow"),
    red: read("--red"),
    good: read("--blue"),
    bonus: read("--mint-text"),
    bad: read("--red"),
  };
}

function Hearts({ lives }) {
  const slots = Math.max(lives, START_LIVES);
  return (
    <strong aria-label={`Жизней: ${lives}`}>
      {Array.from({ length: slots }, (_, index) => (index < lives ? "❤️" : "🤍")).join("")}
    </strong>
  );
}

function ToyCatchGame({ bestScore, onFinish }) {
  const { theme } = useTheme();
  const rootRef = useRef(null);
  const canvasRef = useRef(null);
  const gameRef = useRef(null);
  const colorsRef = useRef(null);
  const onFinishRef = useRef(onFinish);
  const [status, setStatus] = useState("ready");
  const [hud, setHud] = useState({ score: 0, lives: START_LIVES, combo: 0 });
  const [result, setResult] = useState(null);

  useEffect(() => {
    onFinishRef.current = onFinish;
  });

  // Размер холста следует за размером сцены, с учётом плотности пикселей
  useEffect(() => {
    const canvas = canvasRef.current;
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);

      const ctx = canvas.getContext("2d");
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);

      if (!gameRef.current) {
        gameRef.current = createGame(width, height);
      }
      const game = gameRef.current;
      game.width = width;
      game.height = height;
      clampBox(game);
      drawGame(ctx, game, colorsRef.current, true);
    });

    observer.observe(canvas);
    return () => observer.disconnect();
  }, []);

  // Цвета холста берём из переменных текущей темы
  useEffect(() => {
    const canvas = canvasRef.current;
    colorsRef.current = readColors(canvas);
    if (gameRef.current) {
      drawGame(canvas.getContext("2d"), gameRef.current, colorsRef.current, true);
    }
  }, [theme]);

  // Игровой цикл
  useEffect(() => {
    if (status !== "playing") return;

    const ctx = canvasRef.current.getContext("2d");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let shown = {
      score: gameRef.current.score,
      lives: gameRef.current.lives,
      combo: gameRef.current.combo,
    };
    let last = performance.now();
    let frameId;

    function frame(now) {
      const game = gameRef.current;
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;

      updateGame(game, dt);
      drawGame(ctx, game, colorsRef.current, calm);

      if (
        game.score !== shown.score ||
        game.lives !== shown.lives ||
        game.combo !== shown.combo
      ) {
        shown = { score: game.score, lives: game.lives, combo: game.combo };
        setHud(shown);
      }

      if (game.lives <= 0) {
        const finalResult = { score: game.score, caught: game.caught };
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

  // Клавиатура: стрелки или A/D двигают коробку, Esc или P ставят паузу
  useEffect(() => {
    if (status !== "playing" && status !== "paused") return;

    function handleKey(event) {
      const game = gameRef.current;
      const pressed = event.type === "keydown";
      const isLeft = event.code === "ArrowLeft" || event.code === "KeyA";
      const isRight = event.code === "ArrowRight" || event.code === "KeyD";

      if (status === "playing" && (isLeft || isRight)) {
        event.preventDefault();
        game.keys[isLeft ? "left" : "right"] = pressed;
        return;
      }

      if (pressed && !event.repeat && (event.code === "Escape" || event.code === "KeyP")) {
        setStatus(status === "playing" ? "paused" : "playing");
      }
    }

    window.addEventListener("keydown", handleKey);
    window.addEventListener("keyup", handleKey);
    return () => {
      window.removeEventListener("keydown", handleKey);
      window.removeEventListener("keyup", handleKey);
      if (gameRef.current) {
        gameRef.current.keys = { left: false, right: false };
      }
    };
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
    const canvas = canvasRef.current;
    gameRef.current = createGame(canvas.clientWidth, canvas.clientHeight);
    setHud({ score: 0, lives: START_LIVES, combo: 0 });
    setResult(null);
    setStatus("playing");
    scrollGameIntoView(rootRef.current);
  }

  function handlePointer(event) {
    const game = gameRef.current;
    if (!game || status !== "playing") return;
    const rect = canvasRef.current.getBoundingClientRect();
    game.targetX = event.clientX - rect.left;
  }

  const multiplier = comboMultiplier(hud.combo);

  return (
    <div className="toy-game" ref={rootRef}>
      <div className="game-hud">
        <div className="hud-item">
          <span>Очки</span>
          <strong>{hud.score}</strong>
        </div>
        <div className={`hud-item${multiplier > 1 ? " hot" : ""}`}>
          <span>Комбо</span>
          <strong>×{multiplier}</strong>
        </div>
        <div className="hud-item">
          <span>Жизни</span>
          <Hearts lives={hud.lives} />
        </div>
        <div className="hud-item">
          <span>Рекорд</span>
          <strong>{Math.max(bestScore, hud.score)}</strong>
        </div>
        {status === "playing" && (
          <button
            type="button"
            className="hud-pause"
            onClick={() => setStatus("paused")}
          >
            Пауза
          </button>
        )}
      </div>

      <div
        className={`game-stage${status === "playing" ? " is-playing" : ""}`}
        onPointerMove={handlePointer}
        onPointerDown={handlePointer}
      >
        <canvas
          ref={canvasRef}
          className="game-canvas"
          aria-label="Игровое поле: падающие игрушки и коробка"
        />

        {status === "ready" && (
          <div className="game-overlay">
            <div className="game-card">
              <h2>Готов ловить?</h2>
              <p>
                Двигай коробку мышью, пальцем или стрелками. Не роняй игрушки
                и не лови бомбы.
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
              <p>Игрушки подождут. Продолжить можно кнопкой или клавишей Esc.</p>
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
              <h2>{result.isRecord ? "Новый рекорд!" : "Игра окончена"}</h2>
              <p className="game-result">
                <strong>{result.score}</strong> очков
              </p>
              <p>Поймано игрушек: {result.caught}</p>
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

export default ToyCatchGame;
