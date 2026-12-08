import { useState, type FormEvent } from "react";
import { ideaCategories, type Idea, type IdeaDraft, type IdeaCategory } from "../lib/ideas";
import StatusPanel from "./StatusPanel";

type Props = {
  initialIdea: Idea | null;
  isSaving: boolean;
  error: string;
  onCancel: () => void;
  onSave: (draft: IdeaDraft) => void;
};
const charCount = (value: string) => Array.from(value).length;

function IdeaComposer({ initialIdea, isSaving, error, onCancel, onSave }: Props) {
  const [title, setTitle] = useState(initialIdea?.title ?? "");
  const [description, setDescription] = useState(initialIdea?.description ?? "");
  const [category, setCategory] = useState<IdeaCategory>(initialIdea?.category ?? "Produto");
  const [validationError, setValidationError] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    const cleanDescription = description.trim();
    const titleLength = charCount(cleanTitle);
    if (titleLength < 1 || titleLength > 80) {
      setValidationError("O título precisa ter entre 1 e 80 caracteres.");
      return;
    }
    if (charCount(cleanDescription) > 500) {
      setValidationError("A descrição pode ter no máximo 500 caracteres.");
      return;
    }
    setValidationError("");
    onSave({ title: cleanTitle, description: cleanDescription, category });
  };

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
        {initialIdea ? "Sua ideia" : "Contribua"}
      </p>
      <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-900">
        {initialIdea ? "Editar ideia" : "Publique uma ideia"}
      </h2>
      <p className="mt-1 text-sm leading-6 text-slate-500">
        {initialIdea ? "Ajuste os detalhes e salve quando estiver pronto." : "Registre uma proposta para a equipe votar e acompanhar."}
      </p>
      {validationError ? <div className="mt-4"><StatusPanel tone="error">{validationError}</StatusPanel></div> : null}
      {error ? <div className="mt-4"><StatusPanel tone="error">{error}</StatusPanel></div> : null}

      <form className="mt-5 space-y-4" onSubmit={handleSubmit} noValidate>
        <div>
          <label htmlFor="idea-category" className="mb-1.5 block text-sm font-medium text-slate-700">Categoria</label>
          <select id="idea-category" name="category" value={category}
            onChange={(event) => { setCategory(event.target.value as IdeaCategory); setValidationError(""); }}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm outline-none transition focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100">
            {ideaCategories.map((option) => <option key={option} value={option}>{option}</option>)}
          </select>
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="idea-title" className="text-sm font-medium text-slate-700">Título</label>
            <span className={`text-xs ${charCount(title) > 80 ? "text-rose-600" : "text-slate-400"}`}>{charCount(title)}/80</span>
          </div>
          <input id="idea-title" name="title" type="text" value={title} required
            onChange={(event) => { setTitle(event.target.value); setValidationError(""); }}
            placeholder="Ex.: Um onboarding mais simples"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
          <p className="mt-1.5 text-xs text-slate-400">De 1 a 80 caracteres.</p>
        </div>
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label htmlFor="idea-description" className="text-sm font-medium text-slate-700">
              Descrição <span className="font-normal text-slate-400">(opcional)</span>
            </label>
            <span className={`text-xs ${charCount(description) > 500 ? "text-rose-600" : "text-slate-400"}`}>{charCount(description)}/500</span>
          </div>
          <textarea id="idea-description" name="description" rows={5} value={description}
            onChange={(event) => { setDescription(event.target.value); setValidationError(""); }}
            placeholder="Qual problema ela resolve? Para quem?"
            className="w-full resize-y rounded-xl border border-slate-200 px-3.5 py-3 text-sm leading-6 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100" />
          <p className="mt-1.5 text-xs text-slate-400">Até 500 caracteres.</p>
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button type="submit" disabled={isSaving}
            className="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-indigo-700 disabled:cursor-wait disabled:opacity-60">
            {isSaving ? "Salvando…" : initialIdea ? "Salvar alterações" : "Publicar ideia"}
          </button>
          {initialIdea ? <button type="button" onClick={onCancel} disabled={isSaving}
            className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-100 disabled:opacity-60">Cancelar</button> : null}
        </div>
      </form>
    </section>
  );
}
export default IdeaComposer;
