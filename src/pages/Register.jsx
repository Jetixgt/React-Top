import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const MIN_PASSWORD_LENGTH = 8;

function validate({ name, email, password, confirm }) {
  if (!name.trim()) {
    return "Введите имя";
  }
  if (!/^\S+@\S+\.\S+$/.test(email.trim())) {
    return "Введите корректную почту";
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Пароль должен быть не короче ${MIN_PASSWORD_LENGTH} символов`;
  }
  if (password !== confirm) {
    return "Пароли не совпадают";
  }
  return "";
}

function Register() {
  const { register } = useAuth();
  const location = useLocation();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();

    const validationError = validate(form);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError("");
    setLoading(true);
    try {
      await register(form);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  }

  return (
    <section className="auth-page">
      <h1>Регистрация</h1>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && <p className="form-error" role="alert">{error}</p>}

        <label htmlFor="register-name">Имя</label>
        <input
          id="register-name"
          name="name"
          type="text"
          autoComplete="name"
          value={form.name}
          onChange={handleChange}
        />

        <label htmlFor="register-email">Почта</label>
        <input
          id="register-email"
          name="email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={handleChange}
        />

        <label htmlFor="register-password">Пароль</label>
        <input
          id="register-password"
          name="password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={handleChange}
        />

        <label htmlFor="register-confirm">Повторите пароль</label>
        <input
          id="register-confirm"
          name="confirm"
          type="password"
          autoComplete="new-password"
          value={form.confirm}
          onChange={handleChange}
        />

        <button type="submit" disabled={loading}>
          {loading ? "Создаём аккаунт..." : "Зарегистрироваться"}
        </button>
      </form>

      <p className="auth-switch">
        Уже есть аккаунт? <Link to="/login" state={location.state}>Войти</Link>
      </p>
    </section>
  );
}

export default Register;
