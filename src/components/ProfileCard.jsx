import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import useUserProfile from "../hooks/useUserProfile";

function ProfileCard({ postsCount = 0, likesCount = 0 }) {
  const { currentUser } = useAuth();
  const { userName, avatar } = useUserProfile();

  return (
    <section className="profile-card">
      <div className="profile-cover" aria-hidden="true" />
      <div className="profile-body">
        {avatar ? (
          <img src={avatar} alt="Аватар пользователя" className="profile-avatar" />
        ) : (
          <div className="avatar-placeholder profile-avatar">
            {userName.charAt(0).toUpperCase() || "?"}
          </div>
        )}
        <div className="profile-info">
          <h1>{userName || "Без имени"}</h1>
          <p className="profile-email">{currentUser.email}</p>
          <p className="profile-bio">
            {currentUser.bio || <Link to="/settings">Добавь пару слов о себе в настройках</Link>}
          </p>
        </div>
        <dl className="profile-stats">
          <div>
            <dt>Посты</dt>
            <dd>{postsCount}</dd>
          </div>
          <div>
            <dt>Отметки</dt>
            <dd>{likesCount}</dd>
          </div>
        </dl>
      </div>
    </section>
  );
}

export default ProfileCard;
