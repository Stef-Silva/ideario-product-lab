import type { Idea } from "../lib/ideas";
import IdeaComments from "./IdeaComments";
import UserAvatar from "./UserAvatar";

type Props = {
  idea: Idea; currentUserId: string; hasVoted: boolean; isVoting: boolean;
  onToggleVote: () => void; onEdit: () => void; onDelete: () => void;
};

function IdeaCard({ idea, currentUserId, hasVoted, isVoting, onToggleVote, onEdit, onDelete }: Props) {
  const isAuthor = idea.author_id === currentUserId;
  const publishedDate = new Intl.DateTimeFormat("pt-BR", {
    day: "numeric", month: "short", year: "numeric",
  }).format(new Date(idea.created_at));

  return (
    <article className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-indigo-200 sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-indigo-700">
              {isAuthor ? "Sua ideia" : "Ideia da equipe"}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-slate-600">
              {idea.category}
            </span>
            <span className="text-xs text-slate-400">por {idea.author_name} · {publishedDate}</span>
          </div>
          <h3 className="break-words text-lg font-semibold leading-7 text-slate-900">{idea.title}</h3>
          {idea.description ? <p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6 text-slate-600">{idea.description}</p> : null}
        </div>
        <button type="button" onClick={onToggleVote} disabled={isVoting} aria-pressed={hasVoted}
          aria-label={hasVoted ? `Desfazer voto em ${idea.title}` : `Votar em ${idea.title}`}
          className={`flex min-w-20 shrink-0 flex-col items-center rounded-2xl border px-3 py-2.5 text-sm transition disabled:cursor-wait disabled:opacity-60 ${hasVoted ? "border-indigo-200 bg-indigo-50 text-indigo-700" : "border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"}`}>
          <span className="text-lg leading-5" aria-hidden="true">{hasVoted ? "▲" : "△"}</span>
          <span className="mt-1 font-semibold tabular-nums">{idea.vote_count}</span>
          <span className="mt-0.5 text-[11px] font-medium">{isVoting ? "…" : hasVoted ? "Votado" : "Votar"}</span>
        </button>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-slate-500" role="group" aria-label="Pessoas que votaram nesta ideia">
        {idea.voter_names.length > 0 ? <div className="flex shrink-0 items-center -space-x-2" aria-hidden="true">
          {idea.voter_names.slice(0, 5).map((name, index) => <span key={`${name}-${index}`} className="rounded-full ring-2 ring-white">
            <UserAvatar name={name} size="sm" />
          </span>)}
          {idea.voter_names.length > 5 ? <span className="grid size-8 place-items-center rounded-full bg-indigo-200 text-[10px] font-semibold text-indigo-800 ring-2 ring-white">
            +{idea.voter_names.length - 5}
          </span> : null}
        </div> : null}
        <p className="min-w-0">
          <span className="font-semibold text-slate-600">{idea.voter_names.length === 1 ? "Votou: " : idea.voter_names.length > 1 ? "Votaram: " : "Votos: "}</span>
          {idea.voter_names.length ? idea.voter_names.join(", ") : "ninguém ainda"}
        </p>
      </div>
      {isAuthor ? <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4">
        <button type="button" onClick={onEdit} className="rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-100">Editar</button>
        <button type="button" onClick={onDelete} className="rounded-lg px-3 py-2 text-xs font-semibold text-rose-600 transition hover:bg-rose-50">Excluir</button>
      </div> : null}
      <IdeaComments ideaId={idea.id} currentUserId={currentUserId} />
    </article>
  );
}
export default IdeaCard;


