"use client";

import { useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { setFollow } from "@/app/actions/engagement";

/**
 * Follow / Following pill. Flips straight away, then tells the database; undoes on failure.
 * Visitors are sent to /login and brought back to this page.
 */
export function FollowButton({
  writerId,
  initial,
  className = "",
  onChange,
}: {
  writerId: string;
  initial: boolean;
  className?: string;
  onChange?: (following: boolean) => void;
}) {
  const [on, setOn] = useState(initial);
  const [hover, setHover] = useState(false);
  const [, start] = useTransition();
  const router = useRouter();
  const path = usePathname();

  const toggle = () => {
    const next = !on;
    setOn(next);
    onChange?.(next);
    start(async () => {
      const res = await setFollow(writerId, next).catch(() => ({ ok: false }) as const);
      if ("signIn" in res && res.signIn) {
        setOn(!next);
        onChange?.(!next);
        router.push(`/login?callbackUrl=${encodeURIComponent(path)}`);
      } else if (!res.ok) {
        setOn(!next);
        onChange?.(!next);
      }
    });
  };

  return (
    <button
      type="button"
      className={`follow-btn ${className}`}
      aria-pressed={on}
      onClick={toggle}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      {on ? (hover ? "Unfollow" : "Following") : "Follow"}
    </button>
  );
}
