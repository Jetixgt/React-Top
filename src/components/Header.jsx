import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const links = [
    { to: "/", label: "Главная" },
    { to: "/profile", label: "Профиль", authOnly: true },
    { to: "/settings", label: "Настройки", authOnly: true },
    { to: "/about", label: "О проекте" },
    { to: "/weather", label: "Погода" },
    { to: "/currency", label: "Курс валют" },
];

function Header() {
    const { theme, toggleTheme } = useTheme();
    const { currentUser, logout } = useAuth();
    const visibleLinks = links.filter((link) => currentUser || !link.authOnly);

    return (
        <header className="header">
            <div className="header-top">
                <div className="logo">
                    <span className="logo-mark">S</span>
                    <div>
                        <h1>SOCIAL NETWORK</h1>
                        <p>for communicate</p>
                    </div>
                </div>
                <div className="header-actions">
                    {currentUser ? (
                        <>
                            <span className="header-user">{currentUser.name}</span>
                            <button className="theme-toggle" onClick={logout}>Выйти</button>
                        </>
                    ) : (
                        <>
                            <Link className="header-link" to="/login">Войти</Link>
                            <Link className="header-link primary" to="/register">Регистрация</Link>
                        </>
                    )}
                    <button className="theme-toggle" onClick={toggleTheme}>
                        {theme === "light" ? "🌙 Тёмная" : "☀️ Светлая"}
                    </button>
                </div>
            </div>
            <nav className="navigation">
                {visibleLinks.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        end
                        className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                    >
                        {link.label}
                    </NavLink>
                ))}
            </nav>
        </header>
    )
}

export default Header;
