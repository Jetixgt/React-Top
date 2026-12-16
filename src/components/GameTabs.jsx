import { NavLink } from "react-router-dom";

const GAMES = [
    { to: "/game", label: "Поймай игрушку", icon: "🧸" },
    { to: "/game/mole", label: "Ударь крота", icon: "🔨" },
];

// Переключатель между мини-играми
function GameTabs() {
    return (
        <nav className="game-tabs" aria-label="Мини-игры">
            {GAMES.map((game) => (
                <NavLink
                    key={game.to}
                    to={game.to}
                    end
                    className={({ isActive }) => `game-tab${isActive ? " active" : ""}`}
                >
                    <span aria-hidden="true">{game.icon}</span>
                    {game.label}
                </NavLink>
            ))}
        </nav>
    );
}

export default GameTabs;
