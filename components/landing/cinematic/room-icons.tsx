/**
 * Small "3D" icons that perch on the Room photos in scene 03. Drawn as SVG with gradient
 * shading, a highlight and a contact shadow so they read as objects, not glyphs.
 * Each Room has two: [a] sits on the main photo's top edge, [b] on the upper-right photo.
 */

type IconProps = { id: string };

const Shade = ({ id, from, to }: { id: string; from: string; to: string }) => (
  <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
    <stop offset="0" stopColor={from} />
    <stop offset="1" stopColor={to} />
  </linearGradient>
);

function Chip({ id }: IconProps) {
  return (
    <svg viewBox="0 0 64 64">
      <defs>
        <Shade id={`${id}-b`} from="#9fb3c8" to="#5d7187" />
        <Shade id={`${id}-t`} from="#dfe8f1" to="#a9bccf" />
      </defs>
      {[16, 26, 36, 46].map((x) => (
        <g key={x} fill="#c9a86c">
          <rect x={x} y="4" width="4" height="10" rx="1.5" />
          <rect x={x} y="50" width="4" height="10" rx="1.5" />
          <rect x="4" y={x} width="10" height="4" rx="1.5" />
          <rect x="50" y={x} width="10" height="4" rx="1.5" />
        </g>
      ))}
      <rect x="12" y="14" width="40" height="40" rx="7" fill={`url(#${id}-b)`} />
      <rect x="12" y="11" width="40" height="40" rx="7" fill={`url(#${id}-t)`} />
      <rect x="22" y="21" width="20" height="20" rx="4" fill="#5d7187" />
      <path d="M26 31h12M32 25v12" stroke="#dfe8f1" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M16 15h22" stroke="#fff" strokeOpacity=".7" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function Cursor({ id }: IconProps) {
  return (
    <svg viewBox="0 0 64 64">
      <defs>
        <Shade id={`${id}-a`} from="#ffffff" to="#cfd6de" />
      </defs>
      <path d="M18 10l30 22-13 2 8 15-7 3-8-15-10 9z" fill="#3c4652" transform="translate(2 3)" />
      <path d="M18 10l30 22-13 2 8 15-7 3-8-15-10 9z" fill={`url(#${id}-a)`} stroke="#3c4652" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

function Hiker({ id }: IconProps) {
  return (
    <svg viewBox="0 0 64 72">
      <defs>
        <Shade id={`${id}-p`} from="#d9814f" to="#a3563b" />
        <Shade id={`${id}-j`} from="#8b9a6e" to="#5a6840" />
      </defs>
      {/* walking stick */}
      <path d="M44 30l8 38" stroke="#7a5a3a" strokeWidth="3" strokeLinecap="round" />
      {/* legs swing in CSS */}
      <g className="hike-leg hike-leg--back">
        <path d="M30 44l-6 22" stroke="#3a3a32" strokeWidth="6" strokeLinecap="round" />
      </g>
      <g className="hike-leg hike-leg--front">
        <path d="M32 44l6 22" stroke="#4a4a40" strokeWidth="6" strokeLinecap="round" />
      </g>
      {/* backpack */}
      <rect x="14" y="20" width="14" height="22" rx="5" fill={`url(#${id}-p)`} />
      {/* body */}
      <rect x="24" y="20" width="16" height="26" rx="7" fill={`url(#${id}-j)`} />
      <path d="M38 26l8 6" stroke="#5a6840" strokeWidth="5" strokeLinecap="round" />
      {/* head + hat */}
      <circle cx="33" cy="13" r="7" fill="#e9c4a0" />
      <path d="M24 10c2-7 16-7 18 0z" fill="#37372f" />
      <rect x="22" y="9" width="22" height="3" rx="1.5" fill="#37372f" />
    </svg>
  );
}

function Compass({ id }: IconProps) {
  return (
    <svg viewBox="0 0 64 64">
      <defs>
        <Shade id={`${id}-r`} from="#e2c58b" to="#a88447" />
        <radialGradient id={`${id}-f`} cx=".4" cy=".35" r=".7">
          <stop offset="0" stopColor="#fffdf6" />
          <stop offset="1" stopColor="#e9dfc9" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="35" r="24" fill="#8a6a35" />
      <circle cx="32" cy="32" r="24" fill={`url(#${id}-r)`} />
      <circle cx="32" cy="32" r="18" fill={`url(#${id}-f)`} />
      <path d="M32 16l5 16h-10z" fill="#a3563b" />
      <path d="M32 48l-5-16h10z" fill="#37372f" />
      <circle cx="32" cy="32" r="3" fill="#c9a86c" />
    </svg>
  );
}

function Palette({ id }: IconProps) {
  return (
    <svg viewBox="0 0 64 64">
      <defs>
        <Shade id={`${id}-w`} from="#f0dcbc" to="#c9a77a" />
      </defs>
      <path d="M32 9C16 9 6 20 6 33c0 12 9 20 18 20 5 0 6-4 4-7s0-7 5-7h8c10 0 17-5 17-14C58 16 46 9 32 9z" fill="#9c7a52" transform="translate(0 3)" />
      <path d="M32 9C16 9 6 20 6 33c0 12 9 20 18 20 5 0 6-4 4-7s0-7 5-7h8c10 0 17-5 17-14C58 16 46 9 32 9z" fill={`url(#${id}-w)`} />
      <circle cx="20" cy="27" r="5" fill="#a3563b" />
      <circle cx="31" cy="19" r="5" fill="#e3b33c" />
      <circle cx="43" cy="21" r="5" fill="#5a8fb8" />
      <circle cx="17" cy="40" r="5" fill="#6f8f4e" />
    </svg>
  );
}

function Pencil({ id }: IconProps) {
  return (
    <svg viewBox="0 0 64 64">
      <defs>
        <linearGradient id={`${id}-y`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f5cf5a" />
          <stop offset="1" stopColor="#d49a1e" />
        </linearGradient>
      </defs>
      <g transform="rotate(45 32 32)">
        <rect x="26" y="6" width="12" height="38" rx="2" fill={`url(#${id}-y)`} />
        <rect x="26" y="6" width="4" height="38" fill="#fff" fillOpacity=".35" />
        <rect x="26" y="2" width="12" height="7" rx="2" fill="#e88a9a" />
        <path d="M26 44h12l-6 14z" fill="#f2d9b0" />
        <path d="M30 53h4l-2 5z" fill="#37372f" />
      </g>
    </svg>
  );
}

function Cup({ id }: IconProps) {
  return (
    <svg viewBox="0 0 64 64">
      <defs>
        <Shade id={`${id}-c`} from="#ffffff" to="#d8cfc0" />
      </defs>
      <path className="steam" d="M24 6c-3 4 3 6 0 10M33 4c-3 4 3 6 0 10" stroke="#b9ad99" strokeWidth="2.5" strokeLinecap="round" fill="none" />
      <path d="M44 28h4a7 7 0 0 1 0 14h-5" stroke="#cfc4b2" strokeWidth="4" fill="none" />
      <path d="M12 22h34v16a14 14 0 0 1-14 14h-6a14 14 0 0 1-14-14z" fill={`url(#${id}-c)`} />
      <ellipse cx="29" cy="22" rx="17" ry="4" fill="#7a4e2c" />
      <path d="M16 28v8" stroke="#fff" strokeWidth="3" strokeLinecap="round" strokeOpacity=".9" />
    </svg>
  );
}

function Plant({ id }: IconProps) {
  return (
    <svg viewBox="0 0 64 64">
      <defs>
        <Shade id={`${id}-pot`} from="#d9814f" to="#a3563b" />
        <Shade id={`${id}-l`} from="#9fb47a" to="#5a6840" />
      </defs>
      <path d="M32 36C24 30 16 30 12 20c10 0 18 4 20 16z" fill={`url(#${id}-l)`} />
      <path d="M32 36c6-8 14-10 20-20-10 0-18 6-20 20z" fill={`url(#${id}-l)`} />
      <path d="M32 38c-2-10 0-20 6-28 2 10 0 20-6 28z" fill="#7d935a" />
      <path d="M16 36h32l-4 22H20z" fill={`url(#${id}-pot)`} />
      <rect x="14" y="34" width="36" height="6" rx="2" fill="#c06a3f" />
    </svg>
  );
}

function OpenBook({ id }: IconProps) {
  return (
    <svg viewBox="0 0 64 64">
      <defs>
        <Shade id={`${id}-p`} from="#ffffff" to="#e6dccb" />
      </defs>
      <path d="M6 18l26 6 26-6v32l-26 6-26-6z" fill="#5a6840" transform="translate(0 3)" />
      <path d="M8 16c9-2 17 0 24 6v30c-7-6-15-8-24-6z" fill={`url(#${id}-p)`} />
      <path d="M56 16c-9-2-17 0-24 6v30c7-6 15-8 24-6z" fill={`url(#${id}-p)`} />
      <path d="M14 26c5-1 9 0 13 2M14 32c5-1 9 0 13 2M37 28c4-2 8-3 13-2M37 34c4-2 8-3 13-2" stroke="#b9ad99" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function Star({ id }: IconProps) {
  return (
    <svg viewBox="0 0 64 64">
      <defs>
        <Shade id={`${id}-s`} from="#ffe08a" to="#d49a1e" />
      </defs>
      <path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" fill="#a67514" transform="translate(0 3)" />
      <path d="M32 8l7 15 16 2-12 11 3 16-14-8-14 8 3-16L9 25l16-2z" fill={`url(#${id}-s)`} />
      <path d="M27 22l5-10" stroke="#fff" strokeOpacity=".7" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

const ICONS: Record<string, [React.FC<IconProps>, React.FC<IconProps>]> = {
  technology: [Chip, Cursor],
  travel: [Hiker, Compass],
  creativity: [Palette, Pencil],
  lifestyle: [Cup, Plant],
  fiction: [OpenBook, Star],
};

export function RoomIcons({ slug }: { slug: string }) {
  const [A, B] = ICONS[slug] ?? ICONS.fiction;
  const walker = slug === "travel";
  return (
    <>
      <span className={`gallery__icon gallery__icon--a ${walker ? "is-walker" : ""}`} data-icon data-walker={walker || undefined}>
        <span className="gallery__bob">
          <A id={`${slug}-a`} />
        </span>
        <span className="gallery__contact" />
      </span>
      <span className="gallery__icon gallery__icon--b" data-icon>
        <span className="gallery__bob">
          <B id={`${slug}-b`} />
        </span>
        <span className="gallery__contact" />
      </span>
    </>
  );
}
