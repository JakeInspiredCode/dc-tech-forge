"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { HINTS, isHintSeen, markHintSeen, type HintId } from "@/lib/hints";

// Room left between the tip and the page content above it.
const GAP_PX = 8;

// A one-line "what is this screen" note, shown once per browser, fixed to the
// bottom of the window. It used to float over the page, where at 1024×768 it
// sat on Battlestation's Start button and took the click. Now it publishes its
// height as --hint-h and the page ends above it (globals.css: `h-below-chrome`
// and `main`), so nothing is ever underneath.
export default function Hint({ id }: { id: HintId }) {
  // Storage is only readable in the browser: start hidden so the server and the
  // first client render agree.
  const [show, setShow] = useState(false);
  useEffect(() => setShow(!isHintSeen(id)), [id]);

  // Measured, not assumed: the text wraps to two lines on a desktop and four
  // on a phone.
  const ref = useRef<HTMLElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!show || !el) return;
    const root = document.documentElement;
    const publish = () =>
      root.style.setProperty("--hint-h", `${Math.ceil(el.getBoundingClientRect().height) + GAP_PX}px`);
    publish();
    const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(publish);
    observer?.observe(el);
    return () => {
      observer?.disconnect();
      root.style.removeProperty("--hint-h");
    };
  }, [show]);

  if (!show) return null;

  return (
    <aside
      ref={ref}
      role="note"
      aria-label="Tip"
      className="fixed inset-x-0 bottom-0 z-30 flex justify-center px-3 pb-3 pointer-events-none"
    >
      <div
        className="pointer-events-auto max-w-xl w-full flex items-start gap-3 rounded-lg px-4 py-3 text-sm text-v2-text"
        style={{
          background: "color-mix(in srgb, var(--color-v2-bg-overlay) 96%, transparent)",
          border: "1px solid color-mix(in srgb, var(--color-v2-cyan) 45%, transparent)",
          boxShadow: "0 8px 32px rgba(0, 0, 0, 0.6)",
        }}
      >
        <span aria-hidden="true" className="text-v2-cyan mt-0.5">
          ?
        </span>
        <p className="flex-1 leading-snug">{HINTS[id]}</p>
        <button
          type="button"
          onClick={() => {
            markHintSeen(id);
            setShow(false);
          }}
          className="shrink-0 inline-flex items-center justify-center min-h-[44px] md:min-h-0 px-3 py-1 rounded text-xs text-v2-cyan border border-v2-cyan/40 hover:bg-v2-cyan/15 transition-colors"
        >
          Got it
        </button>
      </div>
    </aside>
  );
}
