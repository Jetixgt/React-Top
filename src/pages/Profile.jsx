import { useState } from "react";
import ProfileCard from "../components/ProfileCard";
import Post from "../components/Post";
import PostComposer from "../components/PostComposer";
import { useAuth } from "../context/AuthContext";
import { usePosts } from "../context/PostsContext";

function Profile() {
  const { currentUser } = useAuth();
  const { posts, setPosts, deletePost } = usePosts();
  const [confirmClear, setConfirmClear] = useState(false);

  const myPosts = posts
    .filter((post) => post.authorId === currentUser.id)
    .sort((a, b) => b.createdAt - a.createdAt);
  const likes = myPosts.reduce((sum, post) => sum + post.likedBy.length, 0);

  // удаление всех своих постов — по второму нажатию
  function clearPosts() {
    if (!confirmClear) {
      setConfirmClear(true);
      setTimeout(() => setConfirmClear(false), 5000);
      return;
    }
    setPosts(posts.filter((post) => post.authorId !== currentUser.id));
    setConfirmClear(false);
  }

  return (
    <section className="profile-page">
      <ProfileCard postsCount={myPosts.length} likesCount={likes} />

      <div className="feed">
        <div className="section-head">
          <h2>Мои посты</h2>
          {myPosts.length > 0 && (
            <button
              type="button"
              className={confirmClear ? "text-button danger is-confirm" : "text-button danger"}
              onClick={clearPosts}
            >
              {confirmClear ? "Точно удалить все? Нажми ещё раз" : "Удалить все посты"}
            </button>
          )}
        </div>

        <PostComposer />

        {myPosts.length > 0 ? (
          myPosts.map((post) => <Post key={post.id} post={post} onDelete={deletePost} />)
        ) : (
          <p className="empty">Здесь появятся твои посты. Напиши первый — его увидит вся лента.</p>
        )}
      </div>
    </section>
  );
}

export default Profile;
