import { NavLink } from "react-router-dom";
import { useTheme } from "../context/ThemeContext";

const links = [
    { to: "/", label: "Главная" },
    { to: "/profile", label: "Профиль" },
    { to: "/settings", label: "Настройки" },
    { to: "/about", label: "О проекте" },
    { to: "/weather", label: "Погода" },
    { to: "/currency", label: "Курс валют" },
];

function Header() {
    const { theme, toggleTheme } = useTheme();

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
                <button className="theme-toggle" onClick={toggleTheme}>
                    {theme === "light" ? "🌙 Тёмная" : "☀️ Светлая"}
                </button>
            </div>
            <nav className="navigation">
                {links.map((link) => (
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
