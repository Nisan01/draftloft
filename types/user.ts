import type { SessionRole } from "@/auth";

export type PublicUser = {
  id: string;
  username: string;
  displayName: string;
  bio: string;
  role: SessionRole;
  followerCount: number;
};
