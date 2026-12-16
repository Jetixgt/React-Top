import { Link } from "react-router-dom";

function About() {
    return (
        <section className="page about-page">
            <h1>О проекте</h1>
            <p>
                «Движ» — учебная соцсеть на React. Здесь можно завести аккаунт,
                публиковать посты и ставить лайки.
            </p>
            <ul className="about-list">
                <li>
                    Мини-игры <Link to="/game">«Поймай игрушку»</Link> и{" "}
                    <Link to="/game/mole">«Ударь крота»</Link> с таблицами рекордов.
                </li>
                <li>
                    <Link to="/capsule">Капсула времени</Link>: письмо себе в
                    будущее, которое откроется в выбранный день.
                </li>
                <li>
                    <Link to="/weather">Погода</Link> и{" "}
                    <Link to="/currency">курс валют</Link> из открытых API.
                </li>
            </ul>
            <p>
                Все данные хранятся только в этом браузере, в localStorage.
            </p>
        </section>
    );
}

export default About;
