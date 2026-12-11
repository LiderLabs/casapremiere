"use client";

import { useEffect, useRef, useState } from "react";

const specs = [
  { label: "Luxury Homes", value: "Residential" },
  { label: "Workspaces ", value: "Commercial" },
  { label: "Complete Design Services", value: "Interior" },
  { label: "End-to-End Projects", value: "Development" },
];

const YOUTUBE_VIDEO_ID = "vJlmnCnwPjk";

// autoplay=1 only works together with mute=1 (browser autoplay policy);
// loop=1 is ignored by YouTube unless playlist=<same id> is present;
// playsinline keeps iOS from forcing fullscreen; controls=0 + disablekb=1 keep the player
// as a clean background video. enablejsapi=1 lets us pause it while it is off screen.
const YOUTUBE_EMBED_SRC =
  `https://www.youtube.com/embed/${YOUTUBE_VIDEO_ID}` +
  `?autoplay=1&mute=1&loop=1&playlist=${YOUTUBE_VIDEO_ID}` +
  `&controls=0&disablekb=1&modestbranding=1&rel=0&iv_load_policy=3&playsinline=1` +
  `&enablejsapi=1`;

export function EditorialSection() {
  const bandRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<HTMLDivElement>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const visibleRef = useRef(false);
  // The iframe is only created when the band is about to scroll into view, so the
  // YouTube player does not load, decode or run while the visitor is further up the page.
  const [mountPlayer, setMountPlayer] = useState(false);

  useEffect(() => {
    const band = bandRef.current;
    if (!band) return;

    let raf = 0;

    const sendCommand = (func: "playVideo" | "pauseVideo") => {
      iframeRef.current?.contentWindow?.postMessage(
        JSON.stringify({ event: "command", func, args: [] }),
        "*",
      );
    };

    const applyParallax = () => {
      raf = 0;
      const el = band;
      const player = playerRef.current;
      if (!player || !visibleRef.current) return;

      const rect = el.getBoundingClientRect();
      const h = window.innerHeight;
      const progress = Math.max(
        0,
        Math.min(1, 1 - (rect.top + rect.height / 2) / (h + rect.height)),
      );
      const y = (progress - 0.5) * 30; // -15px to +15px
      player.style.transform = `translate3d(-50%, calc(-50% + ${y}px), 0) scale(1.15)`;
    };

    const onScroll = () => {
      if (!visibleRef.current || raf) return;
      raf = requestAnimationFrame(applyParallax);
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        const nowVisible = entry.isIntersecting;
        if (nowVisible && !visibleRef.current) {
          setMountPlayer(true);
          sendCommand("playVideo");
        } else if (!nowVisible && visibleRef.current) {
          sendCommand("pauseVideo");
        }
        visibleRef.current = nowVisible;
        if (nowVisible) onScroll();
      },
      { rootMargin: "100px 0px" },
    );
    observer.observe(band);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section className="bg-background">
      {/* Decorative Icons */}
      <div className="flex items-center justify-center gap-6 pb-20" />

      {/* Full-width Video with Parallax */}
      <div
        ref={bandRef}
        className="relative aspect-[16/9] w-full overflow-hidden bg-black md:aspect-[21/9]"
      >
        {/* The 16:9 player is oversized to "cover" the wider band (the iframe equivalent of
            object-cover), so the overflow-hidden parent crops it instead of letterboxing. */}
        <div
          ref={playerRef}
          className="absolute left-1/2 top-1/2 h-[56.25vw] min-h-full w-[177.78vh] min-w-full will-change-transform"
          style={{ transform: "translate3d(-50%, -50%, 0) scale(1.15)" }}
        >
          {mountPlayer && (
            <iframe
              ref={iframeRef}
              src={YOUTUBE_EMBED_SRC}
              title="CASA Premier — a look around the estate"
              className="absolute inset-0 h-full w-full border-0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
              referrerPolicy="strict-origin-when-cross-origin"
              allowFullScreen
            />
          )}
        </div>
      </div>

      {/* Numbers heading */}
      <div className="px-6 pt-20 md:px-12 md:pt-24 lg:px-20">
        <p className="text-xs uppercase tracking-widest text-muted-foreground">At a Glance</p>
        <h2 className="mt-4 mb-12 text-3xl font-medium tracking-tight text-foreground md:mb-16 md:text-4xl">
          Experience, measured.
        </h2>
      </div>

      {/* Specs Grid */}
      <div className="grid grid-cols-2 border-t border-border md:grid-cols-4">
        {specs.map((spec) => (
          <div
            key={spec.label}
            className="border-b border-r border-border p-6 text-center md:p-8 max-md:[&:nth-child(2n)]:border-r-0 max-md:[&:nth-child(n+3)]:border-b-0 md:border-b-0 md:[&:nth-child(4)]:border-r-0"
          >
            <p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">
              {spec.label}
            </p>
            <p className="font-medium text-foreground text-3xl sm:text-4xl md:text-5xl">
              {spec.value}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}