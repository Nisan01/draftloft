"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { SiteHeader } from "@/components/site/header";
import { ago } from "@/components/reader/engagement";
import type { NotificationView } from "@/lib/db/queries/engagement";
import "../landing/landing.css";
import "../explore/explore.css";
import "../account/account.css";
import "./writers.css";

function Who({ a }: { a: NotificationView["actor"] }) {
  if (!a) return <span>Someone</span>;
  return a.username ? <Link href={`/writers/${a.username}`}>{a.name}</Link> : <span>{a.name}</span>;
}

function Story({ s, hash }: { s: NotificationView["story"]; hash?: string }) {
  if (!s) return <span>a story</span>;
  return <Link href={`/articles/${s.slug}${hash ?? ""}`}>{s.title}</Link>;
}

function Line({ n }: { n: NotificationView }) {
  switch (n.type) {
    case "comment":
      return (
        <>
          <Who a={n.actor} /> responded to <Story s={n.story} hash="#responses" />
        </>
      );
    case "reply":
      return (
        <>
          <Who a={n.actor} /> replied to you on <Story s={n.story} hash="#responses" />
        </>
      );
    case "reaction":
      return (
        <>
          <Who a={n.actor} /> reacted to <Story s={n.story} />
        </>
      );
    case "follow":
      return (
        <>
          <Who a={n.actor} /> started following you
        </>
      );
    case "new_story":
      return (
        <>
          <Who a={n.actor} /> published <Story s={n.story} />
        </>
      );
  }
}

export function NotificationsView({ items }: { items: NotificationView[] }) {
  const headerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const h = headerRef.current;
    const on = () => h?.classList.toggle("is-scrolled", window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const fresh = items.filter((n) => n.unread).length;

  return (
    <div className="landing explore account-page">
      <SiteHeader headerRef={headerRef} />
      <main>
        <section className="ex-sec nt" aria-labelledby="nt-t">
          <div className="nt-head">
            <h1 id="nt-t" className="ex-h2">
              Notifications
            </h1>
            {fresh > 0 && <span className="ac-count">{fresh} new</span>}
          </div>
          {items.length === 0 ? (
            <p className="ex-empty">
              Responses to your stories, replies, reactions and new followers will show up here. <Link href="/explore">Explore stories</Link>
            </p>
          ) : (
            <ol className="nt-list">
              {items.map((n) => (
                <li key={n.id} className="nt-item" data-unread={n.unread}>
                  {n.actor?.image ? (
                    // eslint-disable-next-line @next/next/no-img-element -- profile photos from Google/GitHub or our bucket
                    <img className="nt-face" src={n.actor.image} alt="" referrerPolicy="no-referrer" />
                  ) : (
                    <span className="nt-face" aria-hidden="true">
                      {(n.actor?.name ?? "?")[0].toUpperCase()}
                    </span>
                  )}
                  <div>
                    <p className="nt-text">
                      <Line n={n} />
                    </p>
                    {n.excerpt && <p className="nt-quote">{n.excerpt}</p>}
                    <time className="nt-when" dateTime={n.createdAt}>
                      {ago(n.createdAt)}
                    </time>
                  </div>
                </li>
              ))}
            </ol>
          )}
        </section>
      </main>
    </div>
  );
}
