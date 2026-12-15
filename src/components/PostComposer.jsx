import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { usePosts } from "../context/PostsContext";
import { POST_LIMIT, TOPICS } from "../utils/feed";

// Форма нового поста: заголовок, текст со счётчиком символов и тема
function PostComposer() {
  const { currentUser } = useAuth();
  const { addPost } = usePosts();
  const [title, setTitle] = useState("");
  const [text, setText] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [error, setError] = useState("");

  const left = POST_LIMIT - text.length;

  function handleSubmit(event) {
    event.preventDefault();
    if (!title.trim() || !text.trim()) {
      setError("Добавь заголовок и текст поста");
      return;
    }
    addPost({
      title: title.trim(),
      text: text.trim(),
      topic,
      author: currentUser.name.trim() || "Без имени",
      authorId: currentUser.id,
    });
    setTitle("");
    setText("");
    setError("");
  }

  return (
    <form className="composer" onSubmit={handleSubmit}>
      {error && <p className="form-error" role="alert">{error}</p>}
      <input
        type="text"
        aria-label="Заголовок поста"
        placeholder="О чём пост?"
        value={title}
        maxLength={80}
        onChange={(event) => setTitle(event.target.value)}
      />
      <textarea
        aria-label="Текст поста"
        placeholder="Расскажи одногруппникам"
        value={text}
        maxLength={POST_LIMIT}
        rows={3}
        onChange={(event) => setText(event.target.value)}
      />
      <div className="composer-bar">
        <div className="topic-picker" role="radiogroup" aria-label="Тема поста">
          {TOPICS.map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={topic === item}
              className={topic === item ? `topic topic-${item} is-active` : "topic"}
              onClick={() => setTopic(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <span className={left < 50 ? "counter is-low" : "counter"}>{left}</span>
        <button type="submit" className="primary-button">Опубликовать</button>
      </div>
    </form>
  );
}

export default PostComposer;
