import { useState } from "react";
import { apiRequest } from "../api";

export default function AuthForm({ onAuthenticated }) {
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const isRegistering = mode === "register";

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const path = isRegistering ? "/auth/register" : "/auth/login";
      const payload = isRegistering ? { name, email, password } : { email, password };
      const result = await apiRequest(path, { method: "POST", body: payload });
      onAuthenticated(result);
    } catch (requestError) {
      setError(requestError.message || "Unable to sign in right now.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function changeMode(nextMode) {
    setMode(nextMode);
    setError("");
  }

  return (
    <main className="auth-page">
      <section className="auth-card" aria-labelledby="auth-title">
        <div className="brand-mark" aria-hidden="true">D</div>
        <p className="eyebrow">Developer workspace</p>
        <h1 id="auth-title">{isRegistering ? "Create your account" : "Welcome back"}</h1>
        <p className="muted">
          {isRegistering ? "Keep your bugs and tasks moving forward." : "Sign in to pick up where you left off."}
        </p>

        <div className="auth-tabs" role="tablist" aria-label="Account options">
          <button
            type="button"
            className={mode === "login" ? "active" : ""}
            role="tab"
            aria-selected={mode === "login"}
            onClick={() => changeMode("login")}
          >
            Sign in
          </button>
          <button
            type="button"
            className={mode === "register" ? "active" : ""}
            role="tab"
            aria-selected={mode === "register"}
            onClick={() => changeMode("register")}
          >
            Create account
          </button>
        </div>

        <form className="form-stack" onSubmit={handleSubmit}>
          {isRegistering && (
            <label>
              Your name
              <input
                autoComplete="name"
                maxLength={80}
                value={name}
                onChange={(event) => setName(event.target.value)}
                required
              />
            </label>
          )}
          <label>
            Email
            <input
              type="email"
              autoComplete="email"
              maxLength={254}
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
            />
          </label>
          <label>
            Password
            <input
              type="password"
              autoComplete={isRegistering ? "new-password" : "current-password"}
              minLength={8}
              maxLength={72}
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary full-width" type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Please wait…" : isRegistering ? "Create account" : "Sign in"}
          </button>
        </form>
        <p className="auth-footnote">Personal issue tracking, built for focused work.</p>
      </section>
    </main>
  );
}
