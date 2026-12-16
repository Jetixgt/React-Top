// Рисунки для игры «Ударь крота» в стиле интерфейса: толстая обводка цвета чернил
const INK = "#1b1340";

export function Mole({ golden, hit }) {
  const body = golden ? "#ffcf3f" : "#a0673f";
  const belly = golden ? "#fff1b8" : "#e8c39c";

  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet">
      <path
        d="M12 106 V56 C12 26 30 8 50 8 C70 8 88 26 88 56 V106 Z"
        fill={body}
        stroke={INK}
        strokeWidth="4"
      />
      {golden && (
        <path
          d="M80 6 l3 8 8 3 -8 3 -3 8 -3 -8 -8 -3 8 -3z"
          fill="#ffffff"
          stroke={INK}
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
      )}
      <ellipse cx="50" cy="66" rx="25" ry="19" fill={belly} stroke={INK} strokeWidth="3" />
      <ellipse cx="26" cy="56" rx="6" ry="4" fill="#ff7fa0" opacity="0.5" />
      <ellipse cx="74" cy="56" rx="6" ry="4" fill="#ff7fa0" opacity="0.5" />
      {hit ? (
        <path
          d="M30 33 l10 10 M40 33 l-10 10 M60 33 l10 10 M70 33 l-10 10"
          stroke={INK}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      ) : (
        <>
          <circle cx="35" cy="38" r="4.5" fill={INK} />
          <circle cx="65" cy="38" r="4.5" fill={INK} />
        </>
      )}
      <ellipse cx="50" cy="55" rx="9" ry="6.5" fill="#ff7fa0" stroke={INK} strokeWidth="3" />
      <rect x="44" y="67" width="12" height="9" rx="1.5" fill="#ffffff" stroke={INK} strokeWidth="2.5" />
      <path d="M50 67 v9" stroke={INK} strokeWidth="2" />
      <ellipse cx="27" cy="90" rx="10" ry="7" fill="#ffb3c6" stroke={INK} strokeWidth="3" />
      <ellipse cx="73" cy="90" rx="10" ry="7" fill="#ffb3c6" stroke={INK} strokeWidth="3" />
    </svg>
  );
}

// Колючки ёжика: зубчатая дуга вокруг мордочки
const SPIKES = (() => {
  const count = 13;
  const start = Math.PI * 1.08;
  const end = -Math.PI * 0.08;
  const points = [];
  for (let step = 0; step <= count * 2; step += 1) {
    const angle = start + (end - start) * (step / (count * 2));
    const radius = step % 2 === 0 ? 33 : 47;
    points.push(
      `${(50 + Math.cos(angle) * radius).toFixed(1)},${(74 - Math.sin(angle) * radius).toFixed(1)}`
    );
  }
  return [...points, "84,106", "16,106"].join(" ");
})();

export function Hedgehog({ hit }) {
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMax meet">
      <polygon points={SPIKES} fill="#6f5a4c" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <ellipse cx="50" cy="76" rx="26" ry="21" fill="#f2d3ae" stroke={INK} strokeWidth="3" />
      <ellipse cx="32" cy="80" rx="5" ry="3.5" fill="#ff7fa0" opacity="0.5" />
      <ellipse cx="68" cy="80" rx="5" ry="3.5" fill="#ff7fa0" opacity="0.5" />
      {hit ? (
        <path
          d="M36 66 l8 8 M44 66 l-8 8 M56 66 l8 8 M64 66 l-8 8"
          stroke={INK}
          strokeWidth="3.5"
          strokeLinecap="round"
        />
      ) : (
        <>
          <circle cx="41" cy="70" r="3.8" fill={INK} />
          <circle cx="59" cy="70" r="3.8" fill={INK} />
        </>
      )}
      <circle cx="50" cy="81" r="5" fill={INK} />
    </svg>
  );
}
