import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import IdeaCard from "../components/IdeaCard";
import IdeaComposer from "../components/IdeaComposer";
import StatusPanel from "../components/StatusPanel";
import UserAvatar from "../components/UserAvatar";
import {
  addIdeaVote, createIdea, deleteIdea, loadIdeaBoard, removeIdeaVote, updateIdea,
  ideaCategories, type Idea, type IdeaCategory, type IdeaDraft,
} from "../lib/ideas";
import { supabase } from "../lib/supabase";

type Props = { user: User };

function errorCode(error: unknown) {
  if (typeof error === "object" && error !== null && "code" in error) return error.code;
  return undefined;
}

function IdeasPage({ user }: Props) {
  const displayName = typeof user.user_metadata.display_name === "string"
    ? user.user_metadata.display_name.trim()
    : "";
  const accountName = displayName || user.email || "Membro";
  const [ideas, setIdeas] = useState<Idea[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<IdeaCategory | "Todas">("Todas");
  const [votedIdeaIds, setVotedIdeaIds] = useState<Set<string>>(new Set());
  const [editingIdea, setEditingIdea] = useState<Idea | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [formError, setFormError] = useState("");
  const [actionError, setActionError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [votingIdeaId, setVotingIdeaId] = useState<string | null>(null);
  const visibleIdeas = categoryFilter === "Todas"
    ? ideas
    : ideas.filter((idea) => idea.category === categoryFilter);

  const refreshBoard = useCallback(async () => {
    try {
      const result = await loadIdeaBoard(user.id);
      setLoadError("");
      setIdeas(result.ideas);
      setVotedIdeaIds(result.votedIdeaIds);
    } catch {
      setLoadError("Não foi possível carregar as ideias. Verifique sua conexão e tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }, [user.id]);

  useEffect(() => {
    let active = true;
    void loadIdeaBoard(user.id)
      .then((result) => {
        if (!active) return;
        setLoadError("");
        setIdeas(result.ideas);
        setVotedIdeaIds(result.votedIdeaIds);
      })
      .catch(() => {
        if (active) setLoadError("Não foi possível carregar as ideias. Verifique sua conexão e tente novamente.");
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [user.id]);

  const handleSave = async (draft: IdeaDraft) => {
    setFormError("");
    setActionError("");
    setIsSaving(true);
    try {
      if (editingIdea) await updateIdea(editingIdea.id, draft);
      else await createIdea(user.id, draft);
      setEditingIdea(null);
      await refreshBoard();
    } catch {
      setFormError("Não foi possível salvar a ideia. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleVote = async (idea: Idea) => {
    setActionError("");
    setVotingIdeaId(idea.id);
    try {
      if (votedIdeaIds.has(idea.id)) await removeIdeaVote(idea.id, user.id);
      else await addIdeaVote(idea.id, user.id);
      await refreshBoard();
    } catch (error) {
      if (errorCode(error) === "23505") {
        setActionError("Seu voto já está registrado nesta ideia.");
        await refreshBoard();
      } else {
        setActionError("Não foi possível atualizar seu voto. Tente novamente.");
      }
    } finally {
      setVotingIdeaId(null);
    }
  };

  const handleDelete = async (idea: Idea) => {
    if (!window.confirm(`Excluir “${idea.title}”? Os votos dessa ideia também serão removidos.`)) return;
    setActionError("");
    try {
      await deleteIdea(idea.id);
      if (editingIdea?.id === idea.id) setEditingIdea(null);
      await refreshBoard();
    } catch {
      setActionError("Não foi possível excluir a ideia. Tente novamente.");
    }
  };

  const handleSignOut = async () => {
    setActionError("");
    const { error } = await supabase.auth.signOut();
    if (error) setActionError("Não foi possível sair da conta. Tente novamente.");
  };

  return (
    <main className="min-h-screen px-4 py-6 sm:px-6 sm:py-10">
      <div className="mx-auto max-w-6xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-11 place-items-center rounded-2xl bg-indigo-600 text-lg font-bold text-white shadow-sm" aria-hidden="true">I</span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">Quadro de produto</p>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900">Ideário</h1>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <UserAvatar name={accountName} />
            <div className="hidden min-w-0 sm:block">
              <p className="max-w-48 truncate text-sm font-semibold text-slate-700">{accountName}</p>
              {user.email ? <p className="max-w-48 truncate text-xs text-slate-500">{user.email}</p> : null}
            </div>
            <button type="button" onClick={() => void handleSignOut()}
              className="rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-indigo-200 hover:text-indigo-700">Sair</button>
          </div>
        </header>

        <section className="mb-8 rounded-[2rem] bg-indigo-600 px-6 py-8 text-white shadow-sm sm:px-9 sm:py-10">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-100">Ideias em movimento</p>
          <div className="mt-3 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">O próximo bom produto começa com uma ideia.</h2>
              <p className="mt-3 max-w-xl text-sm leading-6 text-indigo-100 sm:text-base">Publique uma proposta, apoie as favoritas e ajude a equipe a decidir o que vem depois.</p>
            </div>
            <div className="rounded-2xl bg-white/10 px-4 py-3 text-sm text-indigo-50">
              {ideas.length} {ideas.length === 1 ? "ideia publicada" : "ideias publicadas"}
            </div>
          </div>
        </section>

        {actionError ? <div className="mb-5"><StatusPanel tone="error">{actionError}</StatusPanel></div> : null}
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(300px,0.85fr)_minmax(0,1.15fr)]">
          <div className="lg:sticky lg:top-6">
            <IdeaComposer key={editingIdea?.id ?? "new-idea"} initialIdea={editingIdea} isSaving={isSaving} error={formError}
              onCancel={() => { setEditingIdea(null); setFormError(""); }}
              onSave={(draft) => void handleSave(draft)} />
          </div>

          <section aria-labelledby="ideas-heading">
            <div className="mb-4 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">O que a equipe propôs</p>
                <h2 id="ideas-heading" className="mt-1 text-xl font-semibold tracking-tight text-slate-900">Ideias em votação</h2>
              </div>
              <span className="text-sm text-slate-400">Mais votadas primeiro</span>
            </div>

            <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Filtrar ideias por categoria">
              {(["Todas", ...ideaCategories] as const).map((category) => (
                <button key={category} type="button" aria-pressed={categoryFilter === category}
                  onClick={() => setCategoryFilter(category)}
                  className={`rounded-full border px-3.5 py-2 text-sm font-medium transition ${categoryFilter === category ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"}`}>
                  {category}
                </button>
              ))}
            </div>

            {isLoading ? <StatusPanel tone="loading">Carregando ideias…</StatusPanel> :
              loadError ? <div className="space-y-3">
                <StatusPanel tone="error">{loadError}</StatusPanel>
                <button type="button" onClick={() => void refreshBoard()} className="rounded-xl px-3 py-2 text-sm font-semibold text-indigo-700 hover:bg-indigo-50">Tentar novamente</button>
              </div> :
              ideas.length === 0 ? <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-12 text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-indigo-50 text-xl text-indigo-600" aria-hidden="true">✦</span>
                <h3 className="mt-4 font-semibold text-slate-900">O quadro está começando</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">Seja a primeira pessoa a publicar uma ideia para a equipe votar.</p>
              </div> :
              visibleIdeas.length === 0 ? <div className="rounded-3xl border border-dashed border-slate-300 bg-white/70 px-6 py-10 text-center">
                <h3 className="font-semibold text-slate-900">Nenhuma ideia em {categoryFilter}</h3>
                <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-500">Escolha outra categoria ou veja todas as ideias.</p>
                <button type="button" onClick={() => setCategoryFilter("Todas")}
                  className="mt-4 rounded-xl px-3 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50">
                  Ver todas
                </button>
              </div> :
              <div className="space-y-4">
                {visibleIdeas.map((idea) => <IdeaCard key={idea.id} idea={idea} currentUserId={user.id}
                  hasVoted={votedIdeaIds.has(idea.id)} isVoting={votingIdeaId === idea.id}
                  onToggleVote={() => void handleToggleVote(idea)}
                  onEdit={() => { setFormError(""); setEditingIdea(idea); }}
                  onDelete={() => void handleDelete(idea)} />)}
              </div>}
          </section>
        </div>
      </div>
    </main>
  );
}
export default IdeasPage;
