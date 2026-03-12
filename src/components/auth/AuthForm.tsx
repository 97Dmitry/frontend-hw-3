import { FormEvent, useState } from "react";
import { ErrorMessage } from "../ui/ErrorMessage";

type Scope = "GIGACHAT_API_PERS" | "GIGACHAT_API_B2B" | "GIGACHAT_API_CORP";

export interface AuthFormProps {
  onLogin: () => void;
}

export const AuthForm = ({ onLogin }: AuthFormProps) => {
  const [credentials, setCredentials] = useState("");
  const [scope, setScope] = useState<Scope>("GIGACHAT_API_PERS");
  const [error, setError] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!credentials.trim()) {
      setError("Введите Base64‑credentials.");
      return;
    }

    setError("");
    onLogin();
  };

  return (
    <div className="auth-screen">
      <form className="auth-form" onSubmit={handleSubmit}>
        <div className="auth-form__header">
          <div className="auth-form__badge">GigaChat</div>
          <h1 className="auth-form__title">Вход в панель ассистента</h1>
          <p className="auth-form__subtitle">
            Укажите credentials и scope доступа, чтобы продолжить.
          </p>
        </div>

        <label className="auth-form__field">
          <span className="auth-form__label">
            Credentials (Base64) <span className="auth-form__label-mark">*</span>
          </span>
          <input
            type="password"
            className="auth-form__input"
            placeholder="dXNlcjpwYXNzd29yZA=="
            value={credentials}
            onChange={(event) => setCredentials(event.target.value)}
          />
        </label>
        {error && <ErrorMessage>{error}</ErrorMessage>}

        <fieldset className="auth-form__field auth-form__scopes">
          <legend className="auth-form__label">Scope</legend>
          <label className="auth-form__radio">
            <input
              type="radio"
              name="scope"
              value="GIGACHAT_API_PERS"
              checked={scope === "GIGACHAT_API_PERS"}
              onChange={() => setScope("GIGACHAT_API_PERS")}
            />
            <span>GIGACHAT_API_PERS</span>
          </label>
          <label className="auth-form__radio">
            <input
              type="radio"
              name="scope"
              value="GIGACHAT_API_B2B"
              checked={scope === "GIGACHAT_API_B2B"}
              onChange={() => setScope("GIGACHAT_API_B2B")}
            />
            <span>GIGACHAT_API_B2B</span>
          </label>
          <label className="auth-form__radio">
            <input
              type="radio"
              name="scope"
              value="GIGACHAT_API_CORP"
              checked={scope === "GIGACHAT_API_CORP"}
              onChange={() => setScope("GIGACHAT_API_CORP")}
            />
            <span>GIGACHAT_API_CORP</span>
          </label>
        </fieldset>

        <button
          type="submit"
          className="auth-form__submit"
          disabled={!credentials.trim()}
        >
          Войти
        </button>
      </form>
    </div>
  );
};

