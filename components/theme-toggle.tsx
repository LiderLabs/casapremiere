"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";

import { cn } from "@/lib/utils";

/**
 * Light/dark switch for the estate site, with a visible prompt on hover/focus.
 */
export function ThemeToggle({ className }: { className?: string }) {
  const { resolvedTheme, setTheme } = useTheme();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => setIsMounted(true), []);

  const isDark = isMounted && resolvedTheme === "dark";
  const prompt = isDark ? "Switch to light mode" : "Switch to dark mode";

  return (
    <div className="group relative inline-flex">
      <button
        type="button"
        onClick={() => setTheme(isDark ? "light" : "dark")}
        aria-label={prompt}
        title={prompt}
        className={cn(
          "flex size-9 shrink-0 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground",
          className,
        )}
      >
        {/* Both icons are always laid out, so the header never shifts on mount. */}
        <span className="relative block size-4" aria-hidden="true">
          <Sun
            className={cn(
              "absolute inset-0 size-4 transition-all duration-300 motion-reduce:transition-none",
              isDark ? "rotate-90 scale-0 opacity-0" : "rotate-0 scale-100 opacity-100",
            )}
          />
          <Moon
            className={cn(
              "absolute inset-0 size-4 transition-all duration-300 motion-reduce:transition-none",
              isDark ? "rotate-0 scale-100 opacity-100" : "-rotate-90 scale-0 opacity-0",
            )}
          />
        </span>
      </button>

      {/* Visible tooltip prompt on hover / keyboard focus */}
      <span
        role="tooltip"
        className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-foreground px-2.5 py-1 text-xs font-medium text-background opacity-0 shadow-md transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
      >
        {prompt}
      </span>
    </div>
  );
}