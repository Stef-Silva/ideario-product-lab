import { supabase } from "./supabase";
import type { Tables, TablesInsert, TablesUpdate } from "../types/database";

export type IdeaBoardRow = Tables<"idea_board">;
export type IdeaCategory = "Produto" | "Marketing" | "Interno";
export const ideaCategories: IdeaCategory[] = ["Produto", "Marketing", "Interno"];
export type Idea = {
  id: string;
  author_id: string;
  title: string;
  description: string;
  category: IdeaCategory;
  created_at: string;
  vote_count: number;
  author_name: string;
  voter_names: string[];
};
export type IdeaDraft = { title: string; description: string; category: IdeaCategory };
export type IdeaComment = {
  id: string;
  idea_id: string;
  author_id: string;
  content: string;
  created_at: string;
  author_name: string;
};

function normalizeIdea(row: IdeaBoardRow): Idea {
  if (row.id === null || row.author_id === null || row.title === null ||
      row.description === null || row.category === null || row.created_at === null || row.vote_count === null) {
    throw new Error("O quadro retornou uma ideia incompleta.");
  }
  if (!ideaCategories.includes(row.category as IdeaCategory)) {
    throw new Error("O quadro retornou uma categoria inválida.");
  }
  return {
    id: row.id, author_id: row.author_id, title: row.title,
    description: row.description, category: row.category as IdeaCategory,
    created_at: row.created_at, vote_count: row.vote_count,
    author_name: row.author_name ?? "Membro",
    voter_names: row.voter_names ?? [],
  };
}

export async function loadIdeaBoard(userId: string) {
  const boardQuery = supabase.from("idea_board").select("*")
    .order("vote_count", { ascending: false })
    .order("created_at", { ascending: false });
  const votesQuery = supabase.from("idea_votes").select("idea_id").eq("user_id", userId);
  const [boardResult, votesResult] = await Promise.all([boardQuery, votesQuery]);
  if (boardResult.error) throw boardResult.error;
  if (votesResult.error) throw votesResult.error;
  return {
    ideas: boardResult.data.map(normalizeIdea),
    votedIdeaIds: new Set(votesResult.data.map((vote) => vote.idea_id)),
  };
}

export async function loadIdeaComments(ideaId: string): Promise<IdeaComment[]> {
  const { data, error } = await supabase.from("idea_comments").select("id, idea_id, author_id, content, created_at")
    .eq("idea_id", ideaId).order("created_at", { ascending: true });
  if (error) throw error;
  if (data.length === 0) return [];

  const authorIds = [...new Set(data.map((comment) => comment.author_id))];
  const { data: profiles, error: profilesError } = await supabase.from("profiles")
    .select("id, display_name").in("id", authorIds);
  if (profilesError) throw profilesError;
  const namesById = new Map(profiles.map((profile) => [profile.id, profile.display_name]));
  return data.map((comment) => ({
    ...comment,
    author_name: namesById.get(comment.author_id) ?? "Membro",
  }));
}

export async function createIdea(userId: string, draft: IdeaDraft) {
  const input: TablesInsert<"ideas"> = {
    author_id: userId, title: draft.title, description: draft.description, category: draft.category,
  };
  const { error } = await supabase.from("ideas").insert(input);
  if (error) throw error;
}

export async function updateIdea(ideaId: string, draft: IdeaDraft) {
  const changes: TablesUpdate<"ideas"> = {
    title: draft.title, description: draft.description, category: draft.category,
  };
  const { data, error } = await supabase.from("ideas").update(changes)
    .eq("id", ideaId).select("id").maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("A ideia não está disponível para edição.");
}

export async function deleteIdea(ideaId: string) {
  const { data, error } = await supabase.from("ideas").delete()
    .eq("id", ideaId).select("id").maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("A ideia não está disponível para exclusão.");
}

export async function addIdeaVote(ideaId: string, userId: string) {
  const input: TablesInsert<"idea_votes"> = { idea_id: ideaId, user_id: userId };
  const { error } = await supabase.from("idea_votes").insert(input);
  if (error) throw error;
}

export async function removeIdeaVote(ideaId: string, userId: string) {
  const { error } = await supabase.from("idea_votes").delete()
    .eq("idea_id", ideaId).eq("user_id", userId);
  if (error) throw error;
}

export async function createIdeaComment(ideaId: string, authorId: string, content: string) {
  const input: TablesInsert<"idea_comments"> = { idea_id: ideaId, author_id: authorId, content };
  const { error } = await supabase.from("idea_comments").insert(input);
  if (error) throw error;
}

export async function updateIdeaComment(commentId: string, content: string) {
  const changes: TablesUpdate<"idea_comments"> = { content };
  const { data, error } = await supabase.from("idea_comments").update(changes)
    .eq("id", commentId).select("id").maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("O comentário não está disponível para edição.");
}

export async function deleteIdeaComment(commentId: string) {
  const { data, error } = await supabase.from("idea_comments").delete()
    .eq("id", commentId).select("id").maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("O comentário não está disponível para exclusão.");
}
