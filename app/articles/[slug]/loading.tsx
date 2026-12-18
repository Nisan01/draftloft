"use client";

import { useSyncExternalStore } from "react";
import { SiteHeader } from "@/components/site/header";
import { DEFAULT_PREFS, loadPrefs, type ReadingPrefs } from "@/components/reader/store";
import type { PaletteName } from "@/types/theme";
import { palettes } from "@/lib/theme/palettes";
import "@/components/landing/landing.css";
import "@/components/explore/explore.css";
import "@/components/account/account.css";
import "@/components/reader/reader.css";

// The reader's look is kept in this browser, so the placeholder reads it too and opens in the
// same paper colour and texture as the story it stands in for (the server render uses the default).
// The snapshot is a plain string so React sees the same value until the look changes.
const key = (p: ReadingPrefs) => `${p.palette}|${p.texture}|${p.size}`;
const readKey = () => key(loadPrefs());
const serverKey = () => key(DEFAULT_PREFS);
const noop = () => () => {};

/** Placeholder while a story loads: the reader's own page, with soft bars where the words will be. */
export default function Loading() {
  const [palette, texture, size] = useSyncExternalStore(noop, readKey, serverKey).split("|") as [PaletteName, ReadingPrefs["texture"], ReadingPrefs["size"]];
  const prefs = { palette, texture, size };
  const css = palettes[palette].css;
  return (
    <div className="landing explore reader rd--pill" style={css as React.CSSProperties} aria-busy="true" aria-label="Loading story">
      <SiteHeader />
      <main className="rd-page tex" data-texture={prefs.texture}>
        <div className="rd-article rd-skel" data-size={prefs.size}>
          <div className="rd-head">
            <span className="rd-skel__bar" style={{ width: "6rem", height: "0.7rem" }} />
            <span className="rd-skel__bar" style={{ width: "92%", height: "2.6rem", marginTop: "1.2rem" }} />
            <span className="rd-skel__bar" style={{ width: "64%", height: "2.6rem" }} />
            <span className="rd-skel__bar" style={{ width: "80%", height: "1.1rem", marginTop: "0.8rem" }} />
            <div className="rd-skel__by">
              <span className="rd-skel__bar" style={{ width: "2.6rem", height: "2.6rem", borderRadius: "50%" }} />
              <span className="rd-skel__bar" style={{ width: "9rem", height: "0.8rem" }} />
            </div>
          </div>
          <div className="rd-cover rd-skel__bar" />
          <div className="rd-head rd-skel__lines">
            {[100, 97, 99, 92, 96, 58, 0, 100, 94, 98, 71].map((w, i) => (w ? <span key={i} className="rd-skel__bar" style={{ width: `${w}%` }} /> : <span key={i} className="rd-skel__gap" />))}
          </div>
        </div>
      </main>
    </div>
  );
}
