import GameTabs from "../components/GameTabs";
import Leaderboard from "../components/Leaderboard";
import { Hedgehog, Mole } from "../components/MoleSprites";
import WhackMoleGame from "../components/WhackMoleGame";
import useGameScores from "../hooks/useGameScores";
import { SCORE_KEYS } from "../utils/gameScores";

const RULES = [
  { id: "mole", icon: <Mole />, text: "Крот: 10 очков. Убежал — комбо сгорает" },
  { id: "golden", icon: <Mole golden />, text: "Золотой крот: 50 очков, прячется быстрее" },
  { id: "hedgehog", icon: <Hedgehog />, text: "Ёжик: не бей, минус 20 очков" },
  { id: "keys", icon: "⌨️", text: "Клавиши Q W E, A S D, Z X C повторяют лунки" },
];

function MolePage() {
  const { playerId, myBest, leaders, isGuest, saveScore } = useGameScores(SCORE_KEYS.mole);

  return (
    <section className="game-page">
      <GameTabs />
      <h1>Ударь крота</h1>
      <p className="page-lead">
        Полминуты, девять нор и всё больше кротов. Бей точно: промах тоже
        обнуляет комбо.
      </p>

      <WhackMoleGame bestScore={myBest} onFinish={({ score }) => saveScore(score)} />

      <div className="game-info">
        <div className="game-panel">
          <h2>Кто вылезает</h2>
          <ul className="game-rules">
            {RULES.map((rule) => (
              <li key={rule.id}>
                <span className="rule-emoji" aria-hidden="true">{rule.icon}</span>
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

export default MolePage;
