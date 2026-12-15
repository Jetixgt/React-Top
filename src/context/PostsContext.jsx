import { createContext, useContext, useEffect, useState } from "react";

const PostsContext = createContext(null);

const HOUR = 60 * 60 * 1000;

function seedPosts() {
  const now = Date.now();
  return [
    {
      id: 1,
      title: "Кто идёт на хакатон в субботу?",
      text: "Собираем команду из трёх человек: нужен ещё кто-то, кто умеет в дизайн. Тема — сервис для расписания колледжа. Пишите в комментарии или ловите на перемене у 214-й.",
      author: "Аня Морозова",
      topic: "Событие",
      createdAt: now - 2 * HOUR,
      likedBy: ["seed-1", "seed-2", "seed-3", "seed-4"],
    },
    {
      id: 2,
      title: "Как подружить useEffect и fetch без двойных запросов?",
      text: "В режиме разработки запрос уходит два раза. Это StrictMode или я что-то делаю не так? Пробовал флаг в useRef, но выглядит как костыль.",
      author: "Дима Ковалёв",
      topic: "Вопрос",
      createdAt: now - 5 * HOUR,
      likedBy: ["seed-1", "seed-5"],
    },
    {
      id: 3,
      title: "Шпаргалка по Context API",
      text: "Сделал себе короткий конспект: createContext, Provider, свой хук useSomething с проверкой на null. Если коротко — контекст нужен, когда данные нужны многим компонентам на разных уровнях.",
      author: "Никита Бубнов",
      topic: "Учёба",
      createdAt: now - 26 * HOUR,
      likedBy: ["seed-2", "seed-3", "seed-4", "seed-5", "seed-6", "seed-7"],
    },
  ];
}

// старые посты без новых полей получают значения по умолчанию
function normalize(post) {
  return {
    topic: "Оффтоп",
    createdAt: post.id,
    likedBy: [],
    ...post,
  };
}

export function PostsProvider({ children }) {
  const [posts, setPosts] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("posts"));
      if (Array.isArray(saved) && saved.length > 0) return saved.map(normalize);
    } catch {
      // повреждённые данные — начинаем с примеров
    }
    return seedPosts();
  });

  useEffect(() => {
    localStorage.setItem("posts", JSON.stringify(posts));
  }, [posts]);

  function addPost(post) {
    setPosts((current) => [
      { ...post, id: Date.now(), createdAt: Date.now(), likedBy: [] },
      ...current,
    ]);
  }

  function deletePost(id) {
    setPosts((current) => current.filter((post) => post.id !== id));
  }

  // один лайк от одного аккаунта: повторное нажатие убирает лайк
  function toggleLike(postId, userId) {
    setPosts((current) =>
      current.map((post) => {
        if (post.id !== postId) return post;
        const liked = post.likedBy.includes(userId);
        return {
          ...post,
          likedBy: liked
            ? post.likedBy.filter((id) => id !== userId)
            : [...post.likedBy, userId],
        };
      })
    );
  }

  return (
    <PostsContext.Provider value={{ posts, setPosts, addPost, deletePost, toggleLike }}>
      {children}
    </PostsContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function usePosts() {
  const context = useContext(PostsContext);
  if (context === null) {
    throw new Error("usePosts должен использоваться внутри PostsProvider");
  }
  return context;
}
