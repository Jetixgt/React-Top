import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePosts } from "../context/PostsContext";
import { timeAgo } from "../utils/feed";

function Post({ post, onDelete }) {
  const { currentUser } = useAuth();
  const { toggleLike } = usePosts();
  const liked = currentUser ? post.likedBy.includes(currentUser.id) : false;
  const initial = post.author.trim().charAt(0).toUpperCase() || "?";

  return (
    <article className="post">
      <header className="post-head">
        <span className="post-avatar" aria-hidden="true">{initial}</span>
        <div className="post-who">
          <b>{post.author}</b>
          <time dateTime={new Date(post.createdAt).toISOString()}>{timeAgo(post.createdAt)}</time>
        </div>
        <span className={`topic topic-${post.topic}`}>{post.topic}</span>
      </header>

      <h2 className="post-title">{post.title}</h2>
      <p className="post-text">{post.text}</p>

      <footer className="post-foot">
        {currentUser ? (
          <button
            type="button"
            className={liked ? "like is-liked" : "like"}
            aria-pressed={liked}
            onClick={() => toggleLike(post.id, currentUser.id)}
          >
            <span aria-hidden="true">{liked ? "♥" : "♡"}</span>
            {post.likedBy.length}
          </button>
        ) : (
          <Link className="like" to="/login" title="Войди, чтобы отмечать посты">
            <span aria-hidden="true">♡</span>
            {post.likedBy.length}
          </Link>
        )}

        {onDelete && (
          <button type="button" className="text-button danger" onClick={() => onDelete(post.id)}>
            Удалить
          </button>
        )}
      </footer>
    </article>
  );
}

export default Post;
