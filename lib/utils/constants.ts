/** Reactions a reader can give a story. Ids match the `reaction_kind` enum in the database. */
export const REACTIONS = [
  { id: "insightful", label: "Insightful", emoji: "💡" },
  { id: "loved", label: "Loved it", emoji: "❤️" },
  { id: "think", label: "Made me think", emoji: "🤔" },
  { id: "inspiring", label: "Inspiring", emoji: "✨" },
  { id: "learned", label: "Learned something", emoji: "📚" },
] as const;
export type ReactionId = (typeof REACTIONS)[number]["id"];
export const isReactionId = (v: unknown): v is ReactionId => REACTIONS.some((r) => r.id === v);

export const reactionLabels = REACTIONS.map((r) => r.label);

export const articleTagLimit = 5;
