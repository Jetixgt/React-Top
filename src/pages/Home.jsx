// npm install react-router-dom
import { Link } from "react-router-dom";
import { Mole } from "../components/MoleSprites";
import Post from "../components/Post";
import { usePosts } from "../context/PostsContext";
import { SCORE_KEYS, getLeaderboard, readBestScores } from "../utils/gameScores";

const PROMO_GAMES = [
  { to: "/game", title: "Поймай игрушку", scoreKey: SCORE_KEYS.toys },
  { to: "/game/mole", title: "Ударь крота", scoreKey: SCORE_KEYS.mole },
];

function Home() {
  // const posts = [
  //   {
  //     id: 1,
  //     title: "Полезные новшества ECMAScript 2026",
  //     text: "JavaScript получает новый стандарт языка каждый год. Некоторые редакции представляют синтаксис, который меняет то, как программы пишутся или как они выполняются. Версия ECMAScript 2026 (ES17) представила набор полезных возможностей, которые мы рассмотрим в этой статье. Эти возможности добавляют API для задач, которые сейчас решаются с помощью небольших утилит, повторяющихся проверок или обходных путей, подверженных ошибкам.",
  //     author: "Viktor",
  //   },
  //   {
  //     id: 2,
  //     title:
  //       "Это больше не ХИ‑ХИ: как использовать ИИ — и не разучиться думать",
  //     text: "«Ну понятно, до нормального результата ещё года два». Так можно было сказать про нейронки… примерно полгода назад. И вот мы здесь. ИИ уже делает кучу вещей сильно быстрее и проще. И вот здесь начинается самое дискуссионное. Потому что вместе с рабочей задачей есть риск передать искусственному интеллекту и кое‑что важное: поиск и анализ информации, который влияет на развитие собственного интеллекта. ",
  //     author: "Viktor",
  //   },
  //   {
  //     id: 3,
  //     title: "Зря вы не используете эти HTML-элементы",
  //     text: "Я говорю о семантической вёрстке уже десять лет. Только как-то так получилось, что в последнее время я ничего не писал на эту тему. Надо исправляться!<br> В современных веб-интерфейсах я часто встречаю определённый набор семантических элементов. Это header, main, nav, footer. Даже элемент button встречается. Реже, чем другие, но всё же есть. Не будем на этом останавливаться! Сегодня мы с вами рассмотрим ещё несколько элементов, которые почему-то редко используются. Хотя с ними ваша вёрстка станет ещё более семантичной, а значит, и интерфейсы станут ещё лучше.",
  //     author: "Viktor",
  //   },
  // ];

  const { posts } = usePosts();

  return (
    <section>
      <h1>Главная</h1>

      <aside className="game-promo">
        <div className="game-promo-text">
          <h2>Мини-игры</h2>
          <p>Лови падающие игрушки коробкой или бей кротов, пока не кончилось время.</p>
          <ul className="game-promo-list">
            {PROMO_GAMES.map((game) => {
              const [leader] = getLeaderboard(readBestScores(game.scoreKey), 1);
              return (
                <li key={game.to}>
                  <Link to={game.to} className="button-primary">{game.title}</Link>
                  {leader && (
                    <span className="game-promo-record">
                      Рекорд <strong>{leader.score}</strong>, {leader.name}
                    </span>
                  )}
                </li>
              );
            })}
          </ul>
        </div>
        <div className="game-promo-toys" aria-hidden="true">
          <span>🧸</span>
          <span>🎈</span>
          <span><Mole /></span>
          <span>🧩</span>
          <span>🔨</span>
        </div>
      </aside>

      <div className="feed">
        <h2>Лента</h2>
        {posts.length > 0 ? (
          posts.map((post) => (
            <Post
              key={post.id}
              author={post.author}
              title={post.title}
              text={post.text}
              id={post.id}
            />
          ))
        ) : (
          <p>Пока нет публикаций</p>
        )}
      </div>
    </section>
  );
}

export default Home;
