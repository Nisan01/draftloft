import Link from "next/link";
import { SiteHeader } from "@/components/site/header";
import { signInWith } from "@/app/actions/auth";
import "../landing/landing.css";
import "../explore/explore.css";
import "./auth.css";

/** Auth.js sends people back here with ?error=… when sign-in fails. */
const ERRORS: Record<string, string> = {
  OAuthAccountNotLinked: "That email already belongs to an account. Use the button you signed in with before.",
  AccessDenied: "Sign-in was cancelled.",
  Configuration: "Sign-in is not set up correctly yet. Please try again later.",
  Verification: "That sign-in link has expired. Try again.",
};

const GOOGLE = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="#4285F4" d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z" />
    <path fill="#34A853" d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z" />
    <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
    <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
  </svg>
);

const GITHUB = (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" fill="currentColor">
    <path d="M12 .5a11.5 11.5 0 0 0-3.6 22.4c.6.1.8-.3.8-.6v-2c-3.2.7-3.9-1.5-3.9-1.5-.5-1.3-1.3-1.7-1.3-1.7-1-.7.1-.7.1-.7 1.2.1 1.8 1.2 1.8 1.2 1 1.8 2.7 1.3 3.4 1 .1-.8.4-1.3.7-1.6-2.6-.3-5.3-1.3-5.3-5.7 0-1.3.5-2.3 1.2-3.1-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.2 1.2a11 11 0 0 1 5.8 0c2.2-1.5 3.2-1.2 3.2-1.2.6 1.6.2 2.8.1 3.1.8.8 1.2 1.8 1.2 3.1 0 4.4-2.7 5.4-5.3 5.7.4.4.8 1.1.8 2.2v3.2c0 .3.2.7.8.6A11.5 11.5 0 0 0 12 .5z" />
  </svg>
);

export function SignInPage({ mode, callbackUrl, error }: { mode: "login" | "signup"; callbackUrl?: string; error?: string }) {
  const google = !!process.env.AUTH_GOOGLE_ID;
  const github = !!process.env.AUTH_GITHUB_ID;
  const message = error ? ERRORS[error] ?? "Something went wrong while signing in. Try again." : null;

  return (
    <div className="landing explore auth-page">
      <SiteHeader />
      <main className="au-main">
        <section className="au-copy" aria-labelledby="au-title">
          <p className="kicker">{mode === "signup" ? "Join Draftloft" : "Sign in"}</p>
          <h1 id="au-title">
            {mode === "signup" ? (
              <>
                A shelf of <em className="font-display-italic">your own.</em>
              </>
            ) : (
              <>
                Welcome <em className="font-display-italic">back.</em>
              </>
            )}
          </h1>
          <p className="au-line">Save stories, keep your highlights and pick up where you left off. Publish your first story and you become a writer.</p>
        </section>

        <section className="au-card" aria-label="Sign-in options">
          {message && (
            <p className="au-error" role="alert">
              {message}
            </p>
          )}
          {google && (
            <form action={signInWith.bind(null, "google", callbackUrl)}>
              <button type="submit" className="au-btn">
                {GOOGLE}
                Continue with Google
              </button>
            </form>
          )}
          {github && (
            <form action={signInWith.bind(null, "github", callbackUrl)}>
              <button type="submit" className="au-btn">
                {GITHUB}
                Continue with GitHub
              </button>
            </form>
          )}
          {!google && !github && <p className="au-note">Sign-in is not available yet.</p>}
          <p className="au-note" hidden={!google && !github}>
            {mode === "signup" ? "Already reading here? " : "New to Draftloft? "}
            {mode === "signup" ? "The same buttons sign you back in." : "The same buttons create your free account."}
          </p>
          <Link className="au-back" href="/explore">
            Keep browsing without an account
          </Link>
        </section>
      </main>
    </div>
  );
}
