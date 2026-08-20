import type { SessionRole } from "@/auth";

const roleRank: Record<SessionRole, number> = {
  reader: 1,
  writer: 2,
  admin: 3,
};

export function hasRole(current: SessionRole | undefined, required: SessionRole) {
  if (!current) return false;
  return roleRank[current] >= roleRank[required];
}

export function canModerate(role: SessionRole | undefined) {
  return role === "admin";
}
