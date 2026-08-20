import type { ModerationReport } from "@/types/admin";

export function isValidModerationStatus(status: string): status is ModerationReport["status"] {
  return ["pending", "dismissed", "removed"].includes(status);
}
