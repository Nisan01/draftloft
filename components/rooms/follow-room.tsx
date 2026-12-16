"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isRoomFollowed, setRoomFollowed } from "@/app/actions/reader";

/** "Add to my Rooms" pill on a Room page. Flips straight away, then saves to the database. */
export function FollowRoom({ slug, name }: { slug: string; name: string }) {
  const [on, setOn] = useState<boolean | null>(null); // null while we ask the database
  const router = useRouter();

  useEffect(() => {
    let live = true;
    isRoomFollowed(slug)
      .then((v) => live && setOn(v))
      .catch(() => live && setOn(false));
    return () => {
      live = false;
    };
  }, [slug]);

  const toggle = () => {
    if (on === null) return;
    const next = !on;
    setOn(next);
    setRoomFollowed(slug, next)
      .then((r) => {
        if ("signIn" in r && r.signIn) {
          setOn(!next);
          router.push(`/login?callbackUrl=${encodeURIComponent(`/rooms/${slug}`)}`);
        }
      })
      .catch(() => setOn(!next));
  };

  return (
    <button type="button" className="ex-follow" aria-pressed={!!on} disabled={on === null} onClick={toggle} aria-label={on ? `Remove ${name} from my Rooms` : `Add ${name} to my Rooms`}>
      <svg viewBox="0 0 16 16" aria-hidden="true">
        {on ? <path d="M3.5 8.5l3 3 6-7" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" /> : <path d="M8 3.5v9M3.5 8h9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />}
      </svg>
      {on ? "In my Rooms" : "Add to my Rooms"}
    </button>
  );
}
