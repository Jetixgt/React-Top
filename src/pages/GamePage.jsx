import GameTabs from "../components/GameTabs";
import Leaderboard from "../components/Leaderboard";
import ToyCatchGame from "../components/ToyCatchGame";
import useGameScores from "../hooks/useGameScores";
import { SCORE_KEYS } from "../utils/gameScores";

const RULES = [
  { emoji: "🧸", text: "Игрушка: 10 очков. Уронишь — минус жизнь" },
  { emoji: "⭐", text: "Звезда: 50 очков" },
  { emoji: "❤️", text: "Сердце: ещё одна жизнь" },
  { emoji: "💣", text: "Бомба: минус жизнь, комбо сгорает" },
];

function GamePage() {
  const { playerId, myBest, leaders, isGuest, saveScore } = useGameScores(SCORE_KEYS.toys);

  return (
    <section className="game-page">
      <GameTabs />
      <h1>Поймай игрушку</h1>
      <p className="page-lead">
        Игрушки падают всё быстрее. Каждые пять пойманных подряд увеличивают
        множитель очков.
      </p>

      <ToyCatchGame bestScore={myBest} onFinish={({ score }) => saveScore(score)} />

      <div className="game-info">
        <div className="game-panel">
          <h2>Что падает</h2>
          <ul className="game-rules">
            {RULES.map((rule) => (
              <li key={rule.emoji}>
                <span className="rule-emoji" aria-hidden="true">{rule.emoji}</span>
                {rule.text}
              </li>
            ))}
          </ul>
        </div>

        <Leaderboard leaders={leaders} playerId={playerId} isGuest={isGuest} />
      </div>
    </section>
  );
}

export default GamePage;
