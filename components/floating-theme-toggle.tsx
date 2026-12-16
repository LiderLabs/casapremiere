"use client";

import { ThemeToggle } from "@/components/theme-toggle";

export function FloatingThemeToggle() {
  return (
    <div className="fixed bottom-6 right-6 z-[100]">
      <div className="rounded-full border border-border bg-background/80 shadow-lg backdrop-blur-md">
        <ThemeToggle className="size-10" />
      </div>
    </div>
  );
}