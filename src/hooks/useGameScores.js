import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { GUEST_ID, getLeaderboard, readBestScores, saveResult } from "../utils/gameScores";

// Рекорды одной игры: личный лучший результат, таблица и сохранение
function useGameScores(storageKey) {
    const { currentUser } = useAuth();
    const [scores, setScores] = useState(() => readBestScores(storageKey));

    const playerId = currentUser?.id ?? GUEST_ID;
    const myBest = scores[playerId]?.score ?? 0;

    // Возвращает true, если результат стал новым личным рекордом
    function saveScore(score) {
        setScores(
            saveResult(storageKey, {
                playerId,
                name: currentUser?.name || "Гость",
                score,
            })
        );
        return score > 0 && score > myBest;
    }

    return {
        playerId,
        myBest,
        leaders: getLeaderboard(scores),
        isGuest: !currentUser,
        saveScore,
    };
}

export default useGameScores;
