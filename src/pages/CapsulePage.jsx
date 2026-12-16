import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";

const CAPSULES_KEY = "capsules";
const MAX_LENGTH = 1000;
const DAY = 24 * 60 * 60 * 1000;

const PRESETS = [
  { id: "minute", label: "Через минуту", getDate: (now) => new Date(now + 60 * 1000) },
  { id: "week", label: "Через неделю", getDate: (now) => new Date(now + 7 * DAY) },
  {
    id: "newyear",
    label: "В Новый год",
    getDate: (now) => new Date(new Date(now).getFullYear() + 1, 0, 1),
  },
  {
    id: "year",
    label: "Через год",
    getDate: (now) => {
      const date = new Date(now);
      date.setFullYear(date.getFullYear() + 1);
      return date;
    },
  },
  { id: "custom", label: "Своя дата" },
];

const dateFormat = new Intl.DateTimeFormat("ru-RU", {
  day: "numeric",
  month: "long",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

function formatDate(value) {
  return dateFormat.format(new Date(value));
}

function plural(number, [one, few, many]) {
  const lastTwo = number % 100;
  const last = number % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

function formatCountdown(ms) {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(total / 86400);
  const clock = [
    Math.floor((total % 86400) / 3600),
    Math.floor((total % 3600) / 60),
    total % 60,
  ]
    .map((part) => String(part).padStart(2, "0"))
    .join(":");

  return days > 0 ? `${days} ${plural(days, ["день", "дня", "дней"])} ${clock}` : clock;
}

// Значение для <input type="datetime-local"> в местном времени
function toInputValue(timestamp) {
  const date = new Date(timestamp);
  const pad = (part) => String(part).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(
    date.getHours()
  )}:${pad(date.getMinutes())}`;
}

function readCapsules() {
  try {
    const capsules = JSON.parse(localStorage.getItem(CAPSULES_KEY));
    return Array.isArray(capsules) ? capsules : [];
  } catch {
    return [];
  }
}

function writeCapsules(capsules) {
  try {
    localStorage.setItem(CAPSULES_KEY, JSON.stringify(capsules));
  } catch (error) {
    console.error("Не удалось сохранить капсулу:", error);
  }
}

function getState(capsule, now) {
  if (capsule.opened) return "opened";
  return now >= capsule.openAt ? "ready" : "sealed";
}

const STATE_ORDER = { ready: 0, sealed: 1, opened: 2 };

// Текущее время, которое обновляется раз в секунду
function useNow() {
  const [now, setNow] = useState(Date.now);

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  return now;
}

function CapsulePage() {
  const { currentUser } = useAuth();
  const now = useNow();
  const [capsules, setCapsules] = useState(readCapsules);
  const [text, setText] = useState("");
  const [preset, setPreset] = useState("newyear");
  const [customDate, setCustomDate] = useState("");
  const [error, setError] = useState("");
  const [justOpenedId, setJustOpenedId] = useState(null);

  const myCapsules = capsules
    .filter((capsule) => capsule.authorId === currentUser.id)
    .map((capsule) => ({ ...capsule, state: getState(capsule, now) }))
    .sort(
      (a, b) =>
        STATE_ORDER[a.state] - STATE_ORDER[b.state] ||
        (a.state === "opened" ? b.openedAt - a.openedAt : a.openAt - b.openAt)
    );

  function getOpenDate(timestamp) {
    if (preset === "custom") {
      return customDate ? new Date(customDate) : null;
    }
    return PRESETS.find((item) => item.id === preset).getDate(timestamp);
  }

  const previewDate = getOpenDate(now);

  function saveCapsules(next) {
    setCapsules(next);
    writeCapsules(next);
  }

  function sealCapsule(event) {
    event.preventDefault();
    const message = text.trim();
    const openDate = getOpenDate(Date.now());

    if (!message) {
      setError("Напиши письмо, прежде чем запечатать капсулу");
      return;
    }
    if (!openDate || Number.isNaN(openDate.getTime())) {
      setError("Выбери дату, когда открыть капсулу");
      return;
    }
    if (openDate.getTime() <= Date.now()) {
      setError("Дата открытия должна быть в будущем");
      return;
    }

    saveCapsules([
      ...capsules,
      {
        id: crypto.randomUUID(),
        authorId: currentUser.id,
        text: message,
        createdAt: Date.now(),
        openAt: openDate.getTime(),
        opened: false,
      },
    ]);
    setText("");
    setError("");
  }

  function openCapsule(id) {
    saveCapsules(
      capsules.map((capsule) =>
        capsule.id === id ? { ...capsule, opened: true, openedAt: Date.now() } : capsule
      )
    );
    setJustOpenedId(id);
  }

  function deleteCapsule(capsule) {
    if (
      capsule.state !== "opened" &&
      !window.confirm("Удалить капсулу, так и не прочитав письмо?")
    ) {
      return;
    }
    saveCapsules(capsules.filter((item) => item.id !== capsule.id));
  }

  return (
    <section className="capsule-page">
      <h1>Капсула времени</h1>
      <p className="page-lead">
        Напиши письмо себе в будущее. До выбранной даты его не откроешь даже
        ты сам.
      </p>

      <form className="capsule-form" onSubmit={sealCapsule} noValidate>
        <h2>Новое письмо</h2>
        {error && <p className="form-error" role="alert">{error}</p>}

        <label htmlFor="capsule-text">Что ты хочешь сказать себе?</label>
        <textarea
          id="capsule-text"
          maxLength={MAX_LENGTH}
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Какие у тебя сейчас планы, что радует, о чём волнуешься"
        />
        <p className="char-count">
          {text.length} / {MAX_LENGTH}
        </p>

        <fieldset className="capsule-when">
          <legend>Когда открыть</legend>
          <div className="chip-group">
            {PRESETS.map((item) => (
              <label
                key={item.id}
                className={`chip${preset === item.id ? " selected" : ""}`}
              >
                <input
                  type="radio"
                  name="capsule-when"
                  value={item.id}
                  checked={preset === item.id}
                  onChange={() => setPreset(item.id)}
                />
                {item.label}
              </label>
            ))}
          </div>

          {preset === "custom" && (
            <input
              type="datetime-local"
              className="capsule-date"
              aria-label="Дата и время открытия"
              min={toInputValue(now)}
              value={customDate}
              onChange={(event) => setCustomDate(event.target.value)}
            />
          )}

          {previewDate && !Number.isNaN(previewDate.getTime()) && (
            <p className="capsule-preview">Откроется {formatDate(previewDate)}</p>
          )}
        </fieldset>

        <button type="submit" className="button-primary">
          Запечатать
        </button>
      </form>

      <div className="capsule-list-section">
        <h2>Мои капсулы</h2>
        {myCapsules.length === 0 ? (
          <p className="muted">
            Капсул пока нет. Выбери «Через минуту», чтобы посмотреть, как
            письмо откроется.
          </p>
        ) : (
          <ul className="capsule-list">
            {myCapsules.map((capsule) => (
              <li
                key={capsule.id}
                className={`capsule capsule-${capsule.state}${
                  capsule.id === justOpenedId ? " is-new" : ""
                }`}
              >
                <span className="capsule-icon" aria-hidden="true">
                  {capsule.state === "sealed" ? "🔒" : capsule.state === "ready" ? "🔓" : "✉️"}
                </span>

                <div className="capsule-body">
                  {capsule.state === "sealed" && (
                    <>
                      <h3>Письмо запечатано</h3>
                      <p>Откроется {formatDate(capsule.openAt)}</p>
                      <p className="capsule-timer">
                        Осталось {formatCountdown(capsule.openAt - now)}
                      </p>
                    </>
                  )}

                  {capsule.state === "ready" && (
                    <>
                      <h3>Пора открывать</h3>
                      <p>Письмо от {formatDate(capsule.createdAt)}</p>
                    </>
                  )}

                  {capsule.state === "opened" && (
                    <>
                      <p className="capsule-text">{capsule.text}</p>
                      <p className="capsule-meta">
                        Написано {formatDate(capsule.createdAt)}, открыто{" "}
                        {formatDate(capsule.openedAt)}
                      </p>
                    </>
                  )}
                </div>

                <div className="capsule-actions">
                  {capsule.state === "ready" && (
                    <button
                      type="button"
                      className="button-primary"
                      onClick={() => openCapsule(capsule.id)}
                    >
                      Открыть
                    </button>
                  )}
                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => deleteCapsule(capsule)}
                  >
                    Удалить
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}

export default CapsulePage;
