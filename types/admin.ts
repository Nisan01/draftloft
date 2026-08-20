export type ModerationReport = {
  id: string;
  targetType: "article" | "comment" | "user";
  reason: string;
  status: "pending" | "dismissed" | "removed";
};
