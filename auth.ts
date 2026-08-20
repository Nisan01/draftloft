export type SessionRole = "reader" | "writer" | "admin";

export type DraftloftSession = {
  user?: {
    id: string;
    name?: string | null;
    email?: string | null;
    image?: string | null;
    role: SessionRole;
  };
};

export async function auth(): Promise<DraftloftSession | null> {
  return null;
}

export async function signIn(_provider?: string) {
  void _provider;
  throw new Error("NextAuth is not installed yet. Install next-auth before wiring signIn.");
}

export async function signOut() {
  throw new Error("NextAuth is not installed yet. Install next-auth before wiring signOut.");
}

export const handlers = {
  GET() {
    return Response.json(
      { message: "NextAuth route placeholder. Install next-auth and replace auth.ts." },
      { status: 501 },
    );
  },
  POST() {
    return Response.json(
      { message: "NextAuth route placeholder. Install next-auth and replace auth.ts." },
      { status: 501 },
    );
  },
};
