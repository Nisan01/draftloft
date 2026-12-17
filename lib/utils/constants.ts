/** Reactions a reader can give a story. Ids match the `reaction_kind` enum in the database. */
export const REACTIONS = [
  { id: "insightful", label: "Insightful" },
  { id: "loved", label: "Loved it" },
  { id: "think", label: "Made me think" },
  { id: "inspiring", label: "Inspiring" },
  { id: "learned", label: "Learned something" },
] as const;
export type ReactionId = (typeof REACTIONS)[number]["id"];
export const isReactionId = (v: unknown): v is ReactionId => REACTIONS.some((r) => r.id === v);

export const reactionLabels = REACTIONS.map((r) => r.label);

export const articleTagLimit = 5;
