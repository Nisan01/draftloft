"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ROOM_LINES, roomCover, roomSlug, storiesFor, type Room } from "@/components/explore/content";
import "./rooms.css";

/** Cover colours follow the landing page's featured books (olive, ink, clay) plus the Room colour. */
const COVER: Record<Room, string> = {
  Tech: "#3F4A55",
  Travel: "#5A6840",
  Creativity: "#A3563B",
  Lifestyle: "#6E7D52",
  Fiction: "#23251C",
  Poetry: "#5E4763",
  History: "#6B4F33",
  Nature: "#3E5F47",
  Work: "#3A4653",
  Learning: "#8C6230",
  Food: "#94502F",
};

/**
 * One Room as a 3D book, styled like the featured books pulled off the landing shelf:
 * cloth cover, Room name, short rule, and a tipped-in photograph. Turned slightly to show
 * the spine; on hover it turns to face you and lifts.
 */
export function RoomBook({ room, compact = false, count: known }: { room: Room; compact?: boolean; count?: number }) {
  const card = useRef<HTMLAnchorElement>(null);
  const count = known ?? storiesFor(room).length;
  const color = COVER[room];

  useEffect(() => {
    const el = card.current;
    if (!el) return;
    const book = el.querySelector<HTMLElement>(".rbook__body")!;
    const shadow = el.querySelector<HTMLElement>(".rbook__shadow")!;
    gsap.set(book, { rotationY: 30, rotationX: 0 });
    const ease = "power3.out";
    const enter = () => {
      gsap.to(book, { rotationY: 12, rotationX: 0, y: -14, duration: 0.8, ease, overwrite: "auto" });
      gsap.to(shadow, { scaleX: 0.85, opacity: 0.55, duration: 0.8, ease, overwrite: "auto" });
    };
    const leave = () => {
      gsap.to(book, { rotationY: 30, rotationX: 0, y: 0, duration: 0.9, ease, overwrite: "auto" });
      gsap.to(shadow, { scaleX: 1, opacity: 1, duration: 0.9, ease, overwrite: "auto" });
    };
    const ev: [string, () => void][] = [["pointerenter", enter], ["pointerleave", leave], ["focus", enter], ["blur", leave]];
    ev.forEach(([n, f]) => el.addEventListener(n, f));
    return () => ev.forEach(([n, f]) => el.removeEventListener(n, f));
  }, []);

  return (
    <Link ref={card} href={`/rooms/${roomSlug(room)}`} className="rbook" data-room style={{ ["--cover" as string]: color }} aria-label={`${room}: ${count} stories`}>
      <div className="rbook__stage" aria-hidden="true">
        <div className="rbook__body">
          <div className="rbook__face rbook__front">
            <span className="rbook__tag">Room</span>
            <span className="rbook__rule" />
            <span className="rbook__title">{room}</span>
            <span className="rbook__by">{count} stories</span>
            <span className="rbook__plate">
              <img src={roomCover(room)} alt="" loading="lazy" />
            </span>
          </div>
          <div className="rbook__face rbook__back" />
          <div className="rbook__face rbook__spine">
            <span>{room}</span>
          </div>
          <div className="rbook__face rbook__pages" />
          <div className="rbook__face rbook__top" />
          <div className="rbook__face rbook__bottom" />
        </div>
        <span className="rbook__shadow" />
      </div>
      {!compact && <p className="rbook__line">{ROOM_LINES[room]}</p>}
    </Link>
  );
}
