import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

// Страницы только для вошедших пользователей
export function ProtectedRoute() {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (!currentUser) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

// Вход и регистрация: после входа возвращаем на страницу, с которой пришли
export function GuestRoute() {
  const { currentUser } = useAuth();
  const location = useLocation();

  if (currentUser) {
    return <Navigate to={location.state?.from || "/profile"} replace />;
  }
  return <Outlet />;
}
