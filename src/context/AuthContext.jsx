import { createContext, useContext, useState } from "react";
import { createSalt, hashPassword } from "../utils/password";

const AuthContext = createContext(null);

const USERS_KEY = "users";
const CURRENT_USER_KEY = "currentUserId";

function readUsers() {
  try {
    const users = JSON.parse(localStorage.getItem(USERS_KEY));
    return Array.isArray(users) ? users : [];
  } catch {
    return [];
  }
}

// Данные для интерфейса: без хеша пароля и соли
function toPublicUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar || "",
    bio: user.bio || "",
  };
}

function readCurrentUser() {
  const id = localStorage.getItem(CURRENT_USER_KEY);
  const user = readUsers().find((item) => item.id === id);
  return user ? toPublicUser(user) : null;
}

function normalizeEmail(email) {
  return email.trim().toLowerCase();
}

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(readCurrentUser);

  function startSession(user) {
    localStorage.setItem(CURRENT_USER_KEY, user.id);
    setCurrentUser(toPublicUser(user));
  }

  async function register({ name, email, password }) {
    const salt = createSalt();
    const passwordHash = await hashPassword(password, salt);

    const users = readUsers();
    const userEmail = normalizeEmail(email);

    if (users.some((user) => user.email === userEmail)) {
      throw new Error("Пользователь с такой почтой уже зарегистрирован");
    }

    const newUser = {
      id: crypto.randomUUID(),
      name: name.trim(),
      email: userEmail,
      avatar: "",
      salt,
      passwordHash,
    };

    try {
      localStorage.setItem(USERS_KEY, JSON.stringify([...users, newUser]));
    } catch {
      throw new Error("Не удалось сохранить аккаунт: в браузере нет места");
    }
    startSession(newUser);
  }

  async function login({ email, password }) {
    const userEmail = normalizeEmail(email);
    const user = readUsers().find((item) => item.email === userEmail);
    const passwordHash = user && (await hashPassword(password, user.salt));

    if (!user || passwordHash !== user.passwordHash) {
      throw new Error("Неверная почта или пароль");
    }
    startSession(user);
  }

  function logout() {
    localStorage.removeItem(CURRENT_USER_KEY);
    setCurrentUser(null);
  }

  function updateCurrentUser(changes) {
    if (!currentUser) return;

    const users = readUsers().map((user) =>
      user.id === currentUser.id ? { ...user, ...changes } : user
    );

    try {
      localStorage.setItem(USERS_KEY, JSON.stringify(users));
    } catch (error) {
      console.error("Не удалось сохранить профиль:", error);
    }
    setCurrentUser((user) => ({ ...user, ...changes }));
  }

  return (
    <AuthContext.Provider
      value={{ currentUser, register, login, logout, updateCurrentUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth должен использоваться в AuthProvider");
  }
  return context;
}
