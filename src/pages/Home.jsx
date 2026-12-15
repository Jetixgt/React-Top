import { useState } from "react";
import { Link } from "react-router-dom";
import BellWidget from "../components/BellWidget";
import Post from "../components/Post";
import PostComposer from "../components/PostComposer";
import { useAuth } from "../context/AuthContext";
import { usePosts } from "../context/PostsContext";
import { TOPICS } from "../utils/feed";

const sorts = {
  new: (a, b) => b.createdAt - a.createdAt,
  popular: (a, b) => b.likedBy.length - a.likedBy.length || b.createdAt - a.createdAt,
};

function Home() {
  const { posts } = usePosts();
  const { currentUser } = useAuth();
  const [search, setSearch] = useState("");
  const [topic, setTopic] = useState("Все");
  const [sort, setSort] = useState("new");

  const query = search.trim().toLowerCase();
  const visible = posts
    .filter((post) => topic === "Все" || post.topic === topic)
    .filter((post) =>
      !query ||
      post.title.toLowerCase().includes(query) ||
      post.text.toLowerCase().includes(query) ||
      post.author.toLowerCase().includes(query)
    )
    .sort(sorts[sort]);

  return (
    <div className="home">
      <section className="feed">
        <h1 className="page-title">Лента</h1>

        {currentUser ? (
          <PostComposer />
        ) : (
          <p className="guest-note">
            <Link to="/login">Войди</Link> или <Link to="/register">зарегистрируйся</Link>, чтобы писать посты и ставить отметки.
          </p>
        )}

        <div className="feed-tools">
          <input
            type="search"
            className="feed-search"
            aria-label="Поиск по ленте"
            placeholder="Поиск по постам и авторам"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
          <div className="segmented" role="group" aria-label="Сортировка">
            <button type="button" className={sort === "new" ? "is-active" : ""} onClick={() => setSort("new")}>
              Новые
            </button>
            <button type="button" className={sort === "popular" ? "is-active" : ""} onClick={() => setSort("popular")}>
              Популярные
            </button>
          </div>
        </div>

        {visible.length > 0 ? (
          visible.map((post) => <Post key={post.id} post={post} />)
        ) : (
          <p className="empty">
            {query ? `По запросу «${search.trim()}» постов нет.` : "В этой теме пока пусто. Напиши первый пост."}
          </p>
        )}
      </section>

      <aside className="side">
        <BellWidget />
        <section className="side-card">
          <h2>Темы</h2>
          <div className="topic-filter">
            {["Все", ...TOPICS].map((item) => {
              const count = item === "Все" ? posts.length : posts.filter((post) => post.topic === item).length;
              return (
                <button
                  key={item}
                  type="button"
                  className={topic === item ? `topic-row is-active` : "topic-row"}
                  aria-pressed={topic === item}
                  onClick={() => setTopic(item)}
                >
                  <span className={item === "Все" ? "dot" : `dot dot-${item}`} aria-hidden="true" />
                  {item}
                  <b>{count}</b>
                </button>
              );
            })}
          </div>
        </section>
      </aside>
    </div>
  );
}

export default Home;
