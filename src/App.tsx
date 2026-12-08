import { useEffect, useState } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import type { Session } from "@supabase/supabase-js";
import StatusPanel from "./components/StatusPanel";
import AuthPage from "./pages/AuthPage";
import IdeasPage from "./pages/IdeasPage";
import { supabase } from "./lib/supabase";

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [startupError, setStartupError] = useState("");

  useEffect(() => {
    let active = true;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, next) => {
      if (active) { setSession(next); setLoading(false); }
    });
    void supabase.auth.getSession().then(({ data, error }) => {
      if (!active) return;
      setSession(data.session);
      if (error) setStartupError("Não foi possível recuperar sua sessão. Entre novamente.");
      setLoading(false);
    }).catch(() => {
      if (!active) return;
      setStartupError("Não foi possível conectar à autenticação. Tente novamente.");
      setLoading(false);
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, []);

  return <BrowserRouter>
    {loading ? <main className="grid min-h-screen place-items-center px-5"><StatusPanel tone="loading">Carregando sua sessão…</StatusPanel></main> : <>
      {startupError && !session ? <div className="mx-auto max-w-3xl px-5 pt-6"><StatusPanel tone="error">{startupError}</StatusPanel></div> : null}
      <Routes>
        <Route path="/" element={<Navigate to={session ? "/ideias" : "/login"} replace />} />
        <Route path="/login" element={session ? <Navigate to="/ideias" replace /> : <AuthPage mode="login" />} />
        <Route path="/cadastro" element={session ? <Navigate to="/ideias" replace /> : <AuthPage mode="signup" />} />
        <Route path="/ideias" element={session ? <IdeasPage user={session.user} /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to={session ? "/ideias" : "/login"} replace />} />
      </Routes>
    </>}
  </BrowserRouter>;
}
export default App;