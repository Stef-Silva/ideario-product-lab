import { useCallback, useState, type FormEvent } from "react";
import {
  createIdeaComment,
  deleteIdeaComment,
  loadIdeaComments,
  updateIdeaComment,
  type IdeaComment,
} from "../lib/ideas";
import UserAvatar from "./UserAvatar";

type Props = { ideaId: string; currentUserId: string };

function countCharacters(value: string) {
  return Array.from(value).length;
}

function limitCommentCharacters(value: string) {
  return Array.from(value).slice(0, 300).join("");
}

function formatCommentDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "numeric", month: "short", year: "numeric",
  }).format(new Date(value));
}

function IdeaComments({ ideaId, currentUserId }: Props) {
  const [comments, setComments] = useState<IdeaComment[]>([]);
  const [hasLoadedComments, setHasLoadedComments] = useState(false);
  const [content, setContent] = useState("");
  const [editingCommentId, setEditingCommentId] = useState<string | null>(null);
  const [editContent, setEditContent] = useState("");
  const [isExpanded, setIsExpanded] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [actionError, setActionError] = useState("");

  const refreshComments = useCallback(async () => {
    setIsLoading(true);
    setLoadError("");
    try {
      const nextComments = await loadIdeaComments(ideaId);
      setComments(nextComments);
      setHasLoadedComments(true);
    } catch {
      setLoadError("Não foi possível carregar os comentários. Tente novamente.");
    } finally {
      setIsLoading(false);
    }
  }, [ideaId]);

  const handleToggleComments = () => {
    const nextExpanded = !isExpanded;
    setIsExpanded(nextExpanded);
    if (nextExpanded) void refreshComments();
  };

  const handleCreate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedContent = content.trim();
    if (!trimmedContent || countCharacters(trimmedContent) > 300) return;
    setIsSaving(true);
    setActionError("");
    try {
      await createIdeaComment(ideaId, currentUserId, trimmedContent);
      setContent("");
      await refreshComments();
    } catch {
      setActionError("Não foi possível publicar o comentário. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdate = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!editingCommentId) return;
    const trimmedContent = editContent.trim();
    if (!trimmedContent || countCharacters(trimmedContent) > 300) return;
    setIsSaving(true);
    setActionError("");
    try {
      await updateIdeaComment(editingCommentId, trimmedContent);
      setEditingCommentId(null);
      setEditContent("");
      await refreshComments();
    } catch {
      setActionError("Não foi possível editar o comentário. Tente novamente.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (comment: IdeaComment) => {
    if (!window.confirm("Excluir este comentário?")) return;
    setActionError("");
    try {
      await deleteIdeaComment(comment.id);
      if (editingCommentId === comment.id) setEditingCommentId(null);
      await refreshComments();
    } catch {
      setActionError("Não foi possível excluir o comentário. Tente novamente.");
    }
  };

  return (
    <section className="mt-5 border-t border-slate-100 pt-4" aria-label="Comentários da ideia">
      <div className="flex items-center justify-between gap-3">
        <h4 className="text-sm font-semibold text-slate-800">
          Comentários {hasLoadedComments ? <span className="font-normal text-slate-400">({comments.length})</span> : null}
        </h4>
        <button type="button" aria-expanded={isExpanded} onClick={handleToggleComments}
          className="rounded-lg px-3 py-2 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-50">
          {isExpanded ? "Ocultar comentários" : "Ver comentários"}
        </button>
      </div>

      {isExpanded ? <div className="mt-3">
        {loadError ? <div className="flex items-center gap-3">
          <p role="alert" className="text-sm text-rose-600">{loadError}</p>
          <button type="button" onClick={() => void refreshComments()} className="text-sm font-semibold text-indigo-700 hover:underline">Tentar novamente</button>
        </div> : null}
        {isLoading && comments.length === 0 ? <p className="text-sm text-slate-500">Carregando comentários…</p> : null}
        {!isLoading && !loadError && comments.length === 0 ? <p className="text-sm text-slate-500">Ainda não há comentários. Comece a conversa.</p> : null}
        {comments.length > 0 ? <ul className="space-y-3">
          {comments.map((comment) => {
            const isAuthor = comment.author_id === currentUserId;
            const isEditing = editingCommentId === comment.id;
            return (
              <li key={comment.id} className="flex gap-3 rounded-2xl bg-slate-50 px-4 py-3">
                <UserAvatar name={comment.author_name} size="sm" />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-700">{comment.author_name}<span className="ml-2 font-normal text-slate-400">{formatCommentDate(comment.created_at)}</span></p>
                    {isAuthor && !isEditing ? <div className="flex gap-2">
                      <button type="button" onClick={() => { setEditingCommentId(comment.id); setEditContent(comment.content); setActionError(""); }} className="text-xs font-semibold text-slate-600 hover:text-indigo-700">Editar</button>
                      <button type="button" onClick={() => void handleDelete(comment)} className="text-xs font-semibold text-rose-600 hover:text-rose-700">Excluir</button>
                    </div> : null}
                  </div>
                  {isEditing ? <form className="mt-3" onSubmit={(event) => void handleUpdate(event)}>
                    <label className="sr-only" htmlFor={`edit-comment-${comment.id}`}>Editar comentário</label>
                    <textarea id={`edit-comment-${comment.id}`} rows={2} value={editContent}
                      onChange={(event) => setEditContent(limitCommentCharacters(event.target.value))}
                      className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" />
                    <div className="mt-2 flex items-center justify-between gap-3">
                      <span className="text-xs text-slate-400">{countCharacters(editContent)}/300</span>
                      <div className="flex gap-2">
                        <button type="button" onClick={() => { setEditingCommentId(null); setEditContent(""); setActionError(""); }} className="rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-white">Cancelar</button>
                        <button type="submit" disabled={isSaving || !editContent.trim()} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">{isSaving ? "Salvando…" : "Salvar"}</button>
                      </div>
                    </div>
                  </form> : <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{comment.content}</p>}
                </div>
              </li>
            );
          })}
        </ul> : null}

        {actionError ? <p role="alert" className="mt-3 text-sm text-rose-600">{actionError}</p> : null}
        {editingCommentId === null ? <form className="mt-4" onSubmit={(event) => void handleCreate(event)}>
          <label className="sr-only" htmlFor={`new-comment-${ideaId}`}>Escreva um comentário</label>
          <textarea id={`new-comment-${ideaId}`} rows={2} value={content}
            onChange={(event) => setContent(limitCommentCharacters(event.target.value))}
            placeholder="Escreva um comentário…" className="w-full resize-y rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400 focus:border-indigo-300 focus:ring-2 focus:ring-indigo-100" />
          <div className="mt-2 flex items-center justify-between gap-3">
            <span className="text-xs text-slate-400">{countCharacters(content)}/300 caracteres</span>
            <button type="submit" disabled={isSaving || !content.trim()} className="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50">{isSaving ? "Publicando…" : "Comentar"}</button>
          </div>
        </form> : null}
      </div> : null}
    </section>
  );
}

export default IdeaComments;

