import { useEffect, useState } from "react";
import { BELLS, bellState, formatLeft } from "../utils/feed";

// Виджет «До звонка»: обратный отсчёт по расписанию пар, обновляется раз в секунду
function BellWidget() {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const state = bellState(now);
  const progress = state.total ? 1 - state.left / state.total : 0;
  // за две минуты до звонка колокольчик начинает звенеть
  const soon = state.left !== undefined && state.left <= 120;

  return (
    <section className={`bell bell-${state.kind}${soon ? " is-soon" : ""}`} aria-live="off">
      <div className="bell-head">
        <span className="bell-icon" aria-hidden="true">🔔</span>
        <h2>{state.title}</h2>
      </div>

      {state.left !== undefined ? (
        <>
          <p className="bell-time">{formatLeft(state.left)}</p>
          <p className="bell-caption">{state.caption}</p>
          {state.total && (
            <div className="bell-track">
              <div className="bell-fill" style={{ width: `${Math.round(progress * 100)}%` }} />
            </div>
          )}
        </>
      ) : (
        state.caption && <p className="bell-caption">{state.caption}</p>
      )}

      <ol className="bell-list">
        {BELLS.map(([start, end], index) => (
          <li key={start} className={state.kind === "lesson" && state.pair === index + 1 ? "is-now" : undefined}>
            <span>{index + 1}</span>
            {start}–{end}
          </li>
        ))}
      </ol>
    </section>
  );
}

export default BellWidget;
