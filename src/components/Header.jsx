import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const links = [
    { to: "/", label: "Лента", icon: "◎" },
    { to: "/profile", label: "Мой профиль", icon: "☺", authOnly: true },
    { to: "/settings", label: "Настройки", icon: "⚙", authOnly: true },
    { to: "/weather", label: "Погода", icon: "☁" },
    { to: "/currency", label: "Курс валют", icon: "₽" },
    { to: "/about", label: "О «Перемене»", icon: "i" },
];

// Боковая панель: логотип, навигация, тема и аккаунт
function Header() {
    const { theme, toggleTheme } = useTheme();
    const { currentUser, logout } = useAuth();
    const visibleLinks = links.filter((link) => currentUser || !link.authOnly);

    return (
        <header className="rail">
            <Link to="/" className="logo" aria-label="Перемена — на главную">
                <span className="logo-mark" aria-hidden="true" />
                <span className="logo-text">перемена</span>
            </Link>

            <nav className="navigation" aria-label="Основная навигация">
                {visibleLinks.map((link) => (
                    <NavLink
                        key={link.to}
                        to={link.to}
                        end
                        className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
                    >
                        <span className="nav-icon" aria-hidden="true">{link.icon}</span>
                        {link.label}
                    </NavLink>
                ))}
            </nav>

            <div className="rail-bottom">
                <button className="theme-toggle" onClick={toggleTheme}>
                    {theme === "light" ? "Тёмная тема" : "Светлая тема"}
                </button>
                {currentUser ? (
                    <div className="rail-user">
                        <span className="rail-avatar" aria-hidden="true">
                            {currentUser.avatar
                                ? <img src={currentUser.avatar} alt="" />
                                : currentUser.name.charAt(0).toUpperCase()}
                        </span>
                        <span className="rail-name">{currentUser.name}</span>
                        <button className="text-button" onClick={logout}>Выйти</button>
                    </div>
                ) : (
                    <div className="rail-auth">
                        <Link className="primary-button" to="/register">Создать аккаунт</Link>
                        <Link className="text-button" to="/login">Войти</Link>
                    </div>
                )}
            </div>
        </header>
    );
}

export default Header;
