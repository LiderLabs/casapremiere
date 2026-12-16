"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

const DURATION = 1100;
const SEEN = "casa-tap-theme-seen";

type ViewTransitionDocument = Document & {
  startViewTransition?: (update: () => void) => {
    ready: Promise<void>;
    finished: Promise<void>;
  };
};

/**
 * Mobile only: tapping the hero switches light/dark, with the new theme
 * spreading out in a circle from the finger. Also renders the hint pill.
 */
export function TapThemeReveal() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const busy = useRef(false);

  useEffect(() => setMounted(true), []);

  // First visit: open a small window onto the other version of the photo,
  // so people see what a tap will do.
  useEffect(() => {
    if (!mounted) return;
    if (!window.matchMedia("(max-width: 767px)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let peek: HTMLDivElement | null = null;
    const timer = window.setTimeout(() => {
      const section = ref.current?.closest("section");
      if (!section || window.scrollY > 40 || busy.current) return;
      try {
        if (localStorage.getItem(SEEN)) return;
        localStorage.setItem(SEEN, "1");
      } catch {}
      const dark = document.documentElement.classList.contains("dark");
      const photo = Array.from(section.querySelectorAll("img")).find(
        (img) => img.alt.startsWith("CASA Premier home -") && img.offsetParent,
      );
      if (!photo) return;
      const r = photo.getBoundingClientRect();
      peek = document.createElement("div");
      Object.assign(peek.style, {
        position: "fixed",
        left: `${r.left}px`,
        top: `${r.top}px`,
        width: `${r.width}px`,
        height: `${r.height}px`,
        zIndex: "11",
        pointerEvents: "none",
        background: `url(/images/${dark ? "casabuild-day" : "casabuild"}.webp) center / cover`,
      });
      photo.parentElement?.appendChild(peek);
      const at = "at 68% 42%";
      const el = peek;
      el.animate(
        [
          { clipPath: `circle(0px ${at})` },
          { clipPath: `circle(105px ${at})`, offset: 0.3 },
          { clipPath: `circle(118px ${at})`, offset: 0.7 },
          { clipPath: `circle(0px ${at})` },
        ],
        { duration: 2600, easing: "ease-in-out", fill: "both" },
      ).onfinish = () => el.remove();
    }, 1400);
    return () => {
      window.clearTimeout(timer);
      peek?.remove();
    };
  }, [mounted]);

  const isDark = mounted && resolvedTheme === "dark";

  const toggle = useCallback(
    (x: number, y: number) => {
      if (busy.current) return;
      const next = isDark ? "light" : "dark";
      const root = document.documentElement;
      const apply = () => {
        root.classList.remove("light", "dark");
        root.classList.add(next);
        root.style.colorScheme = next;
        flushSync(() => setTheme(next));
      };

      navigator.vibrate?.(15);

      const doc = document as ViewTransitionDocument;
      if (
        !doc.startViewTransition ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ) {
        apply();
        return;
      }

      busy.current = true;
      const style = document.createElement("style");
      style.textContent =
        "::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}";
      document.head.appendChild(style);

      const transition = doc.startViewTransition(apply);
      const radius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );
      transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${radius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: DURATION,
              easing: "cubic-bezier(0.65, 0, 0.35, 1)",
              fill: "both",
              pseudoElement: "::view-transition-new(root)",
            },
          );
        })
        .catch(() => {});
      transition.finished.finally(() => {
        style.remove();
        busy.current = false;
      });
    },
    [isDark, setTheme],
  );

  useEffect(() => {
    const section = ref.current?.closest("section");
    if (!section) return;

    const onClick = (e: MouseEvent) => {
      if (!window.matchMedia("(max-width: 767px)").matches) return;
      if ((e.target as Element).closest("a, button")) return;
      // Only while the full-screen photo is showing, before the grid opens.
      if (-section.getBoundingClientRect().top > window.innerHeight * 0.4) return;
      toggle(e.clientX, e.clientY);
    };

    section.addEventListener("click", onClick);
    return () => section.removeEventListener("click", onClick);
  }, [toggle]);

  const options = [
    { label: "Day", Icon: Sun, active: !isDark },
    { label: "Night", Icon: Moon, active: isDark },
  ];

  return (
    <div ref={ref} className="mb-4 flex justify-center md:hidden">
      <div className="pointer-events-auto relative grid grid-cols-2 rounded-full border border-white/25 bg-black/40 p-1 backdrop-blur-md">
        <span
          aria-hidden="true"
          className={`absolute inset-y-1 left-1 w-[calc(50%-4px)] rounded-full shadow-lg transition-all duration-700 ease-[cubic-bezier(0.34,1.4,0.64,1)] motion-reduce:transition-none ${
            isDark
              ? "translate-x-full bg-indigo-500 shadow-indigo-500/50"
              : "translate-x-0 bg-amber-400 shadow-amber-400/50"
          }`}
        />
        {options.map(({ label, Icon, active }) => (
          <button
            key={label}
            type="button"
            aria-pressed={active}
            onClick={(e) => {
              if (active) return;
              const r = e.currentTarget.getBoundingClientRect();
              toggle(r.left + r.width / 2, r.top + r.height / 2);
            }}
            className={`relative flex items-center justify-center gap-2 rounded-full px-5 py-2.5 text-xs font-medium transition-colors ${
              active && !isDark ? "text-black" : "text-white"
            }`}
          >
            <Icon className="size-4" aria-hidden="true" />
            {label}
          </button>
        ))}
      </div>
    </div>
  );
}
