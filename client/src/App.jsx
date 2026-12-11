import { useCallback, useEffect, useState } from "react";
import { ApiError, apiRequest } from "./api";
import AuthForm from "./components/AuthForm";
import Dashboard from "./components/Dashboard";

const TOKEN_KEY = "devtrack-token";

export default function App() {
  const [session, setSession] = useState(null);
  const [isCheckingSession, setIsCheckingSession] = useState(true);
  const [sessionError, setSessionError] = useState("");

  useEffect(() => {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (!token) {
      setIsCheckingSession(false);
      return;
    }

    apiRequest("/auth/me", { token })
      .then(({ user }) => setSession({ token, user }))
      .catch((error) => {
        if (error instanceof ApiError && error.status === 401) {
          window.localStorage.removeItem(TOKEN_KEY);
        } else {
          setSessionError(error.message || "Could not reach DevTrack. Check your connection.");
        }
      })
      .finally(() => setIsCheckingSession(false));
  }, []);

  function handleAuthenticated(data) {
    window.localStorage.setItem(TOKEN_KEY, data.token);
    setSession({ token: data.token, user: data.user });
  }

  const handleLogout = useCallback(() => {
    window.localStorage.removeItem(TOKEN_KEY);
    setSession(null);
    setSessionError("");
  }, []);

  if (isCheckingSession) {
    return <main className="page-loading" aria-live="polite">Checking your session…</main>;
  }

  if (!session) {
    return <AuthForm onAuthenticated={handleAuthenticated} />;
  }

  if (sessionError) {
    return (
      <main className="page-loading" role="alert">
        {sessionError}
        <div className="session-actions">
          <button className="button button-secondary" onClick={() => window.location.reload()}>Retry</button>
          <button className="text-button" onClick={handleLogout}>Sign out</button>
        </div>
      </main>
    );
  }

  return <Dashboard session={session} onLogout={handleLogout} />;
}
