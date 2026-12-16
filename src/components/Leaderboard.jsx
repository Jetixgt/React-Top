function Leaderboard({ leaders, playerId, isGuest }) {
    return (
        <div className="game-panel">
            <h2>Рекорды</h2>
            {leaders.length > 0 ? (
                <ol className="leaderboard">
                    {leaders.map((leader) => (
                        <li
                            key={leader.playerId}
                            className={leader.playerId === playerId ? "is-me" : undefined}
                        >
                            <span className="leader-name">{leader.name}</span>
                            <strong>{leader.score}</strong>
                        </li>
                    ))}
                </ol>
            ) : (
                <p className="muted">Рекордов пока нет. Сыграй первым.</p>
            )}
            {isGuest && (
                <p className="muted small">
                    Гостевые результаты сохраняются под именем «Гость». Войди, чтобы
                    рекорд был подписан твоим именем.
                </p>
            )}
        </div>
    );
}

export default Leaderboard;
