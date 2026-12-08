import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import StatusPanel from "../components/StatusPanel";
import { supabase } from "../lib/supabase";

type Props = { mode: "login" | "signup" };

function authErrorMessage(message: string, mode: Props["mode"]) {
  const text = message.toLowerCase();
  if (text.includes("already registered") || text.includes("already exists")) {
    return "Este e-mail já está cadastrado. Entre com sua conta.";
  }
  if (text.includes("invalid login credentials")) return "E-mail ou senha incorretos.";
  return mode === "signup"
    ? "Não foi possível criar sua conta. Confira os dados e tente novamente."
    : "Não foi possível entrar. Confira seus dados e tente novamente.";
}

function AuthPage({ mode }: Props) {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [displayName, setDisplayName] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const isSignup = mode === "signup";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    setSubmitting(true);
    try {
      const cleanEmail = email.trim();
      if (isSignup) {
        const cleanDisplayName = displayName.trim();
        const { data, error: authError } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { data: { display_name: cleanDisplayName } },
        });
        if (authError) throw authError;
        if (data.session) navigate("/ideias", { replace: true });
        else setSuccess("Cadastro iniciado. Confira seu e-mail para concluir a confirmação e depois entre.");
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (authError) throw authError;
        navigate("/ideias", { replace: true });
      }
    } catch (submissionError) {
      const message = submissionError instanceof Error ? submissionError.message : "";
      setError(authErrorMessage(message, mode));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10 sm:px-6">
      <section className="w-full max-w-md rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_24px_80px_-40px_rgba(30,41,59,0.3)] sm:p-9">
        <Link to="/" className="inline-flex items-center gap-2 text-sm font-bold tracking-tight text-indigo-700">
          <span className="grid size-9 place-items-center rounded-xl bg-indigo-600 text-base text-white" aria-hidden="true">I</span>
          Ideário
        </Link>
        <p className="mt-8 text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">Ideias melhores, juntas</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-tight text-slate-900">
          {isSignup ? "Crie sua conta" : "Que bom ter você de volta"}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {isSignup ? "Entre para compartilhar e votar em ideias de produto." : "Entre para acompanhar e apoiar as ideias da equipe."}
        </p>

        {error ? <div className="mt-6"><StatusPanel tone="error">{error}</StatusPanel></div> : null}
        {success ? <div className="mt-6"><StatusPanel tone="success">{success}</StatusPanel></div> : null}

        <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
          {isSignup ? <div>
            <label htmlFor="display-name" className="mb-1.5 block text-sm font-medium text-slate-700">Nome para exibição</label>
            <input id="display-name" name="display-name" type="text" autoComplete="name" required maxLength={80}
              value={displayName} onChange={(event) => setDisplayName(event.target.value)} placeholder="Seu nome"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
          </div> : null}
          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-slate-700">E-mail</label>
            <input id="email" name="email" type="email" autoComplete="email" required value={email}
              onChange={(event) => setEmail(event.target.value)} placeholder="voce@empresa.com"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
          </div>
          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-slate-700">Senha</label>
            <input id="password" name="password" type="password" autoComplete={isSignup ? "new-password" : "current-password"}
              required minLength={6} value={password} onChange={(event) => setPassword(event.target.value)}
              placeholder="Pelo menos 6 caracteres"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
          </div>
          <button type="submit" disabled={submitting}
            className="w-full rounded-xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60">
            {submitting ? "Aguarde…" : isSignup ? "Criar conta" : "Entrar"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-500">
          {isSignup ? "Já tem uma conta?" : "Ainda não tem conta?"}{" "}
          <Link to={isSignup ? "/login" : "/cadastro"} className="font-semibold text-indigo-700 hover:text-indigo-800">
            {isSignup ? "Entrar" : "Cadastre-se"}
          </Link>
        </p>
      </section>
    </main>
  );
}
export default AuthPage;
