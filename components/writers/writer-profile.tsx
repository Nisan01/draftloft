"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { SiteHeader } from "@/components/site/header";
import { roomColor } from "@/components/explore/content";
import type { getWriterProfile } from "@/lib/db/queries/users";
import { FollowButton } from "./follow-button";
import "../landing/landing.css";
import "../explore/explore.css";
import "../account/account.css";
import "./writers.css";

type Data = NonNullable<Awaited<ReturnType<typeof getWriterProfile>>>;

const plural = (n: number, one: string, many = `${one}s`) => `${n.toLocaleString("en-GB")} ${n === 1 ? one : many}`;

/** A writer's public page: who they are, follow, and their published stories. */
export function WriterProfile({ data }: { data: Data }) {
  const headerRef = useRef<HTMLElement>(null);
  const { writer } = data;
  const [followers, setFollowers] = useState(data.followers);

  useEffect(() => {
    const h = headerRef.current;
    const on = () => h?.classList.toggle("is-scrolled", window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);

  const initials = writer.name
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  const joined = new Date(writer.joined).toLocaleDateString("en-GB", { month: "long", year: "numeric" });

  return (
    <div className="landing explore account-page">
      <SiteHeader headerRef={headerRef} />
      <main>
        <section className="ex-sec ac-top" aria-labelledby="wr-name">
          <div className="ac-profile">
            {writer.image ? (
              // eslint-disable-next-line @next/next/no-img-element -- profile photos from Google/GitHub or our bucket
              <img className="ac-avatar" src={writer.image} alt="" referrerPolicy="no-referrer" />
            ) : (
              <span className="ac-avatar" aria-hidden="true">
                {initials}
              </span>
            )}
            <div className="ac-who">
              <h1 id="wr-name">{writer.name}</h1>
              <p className="ac-handle">
                <span>@{writer.username}</span>
                <span>Joined {joined}</span>
              </p>
              {writer.bio && <p className="ac-bio">{writer.bio}</p>}
              <p className="wp-stats">
                <span>{plural(followers, "follower")}</span>
                <span>{data.following.toLocaleString("en-GB")} following</span>
                <span>{plural(data.storyCount, "story", "stories")}</span>
              </p>
            </div>
            <div className="ac-actions">
              {data.isSelf ? (
                <Link className="ac-btn" href="/account">
                  Edit profile
                </Link>
              ) : (
                <FollowButton writerId={writer.id} initial={data.viewerFollows} onChange={(on) => setFollowers((n) => Math.max(0, n + (on ? 1 : -1)))} />
              )}
            </div>
          </div>
        </section>

        <section className="ex-sec ac-sec wp-stories" aria-labelledby="wp-stories-t">
          <h2 id="wp-stories-t" className="ex-h2">
            Stories
          </h2>
          {data.stories.length === 0 ? (
            <p className="ex-empty">{data.isSelf ? "Your published stories will appear here." : `${writer.name} has not published a story yet.`}</p>
          ) : (
            <div className="ac-grid">
              {data.stories.map((s) => (
                <article key={s.slug} className="ac-card">
                  {s.image ? (
                    <div className="ac-card__img">
                      {/* eslint-disable-next-line @next/next/no-img-element -- story covers from our bucket */}
                      <img src={s.image} alt="" loading="lazy" />
                    </div>
                  ) : (
                    <div className="ac-card__img ac-card__img--blank" style={{ ["--room" as string]: roomColor(s.room) }} />
                  )}
                  <div className="ac-card__body">
                    <span className="ex-tag">
                      <i style={{ background: roomColor(s.room) }} />
                      {s.room}
                    </span>
                    <h3>
                      <Link href={`/articles/${s.slug}`}>{s.title}</Link>
                    </h3>
                    <p className="ex-taste ac-clamp">{s.taste}</p>
                    <div className="ac-card__foot">
                      <span>{s.minutes} min read</span>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
