"use client";

import { useEffect, useRef } from "react";

const titles = ["Premier Estate.", "Interior Design.", "Elevated living."];

const description =
  "We create and curate exceptional spaces for people who value quality, character and thoughtful design. Whether you are buying, developing, renovating or furnishing a property, our team brings every detail together to create spaces that feel as good as they look.";
const descriptionWords = description.split(" ");

// Was 40px. Blur re-rasterises every word each frame; 16px still reads as a clear dissolve.
const MAX_BLUR = 16;

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

export function PhilosophySection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const descriptionRef = useRef<HTMLDivElement>(null);
  const titleRefs = useRef<(HTMLHeadingElement | null)[]>([]);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);

  // Scroll values are written straight to the DOM once per frame (no React state),
  // so nothing re-renders while scrolling.
  useEffect(() => {
    let raf = 0;

    const apply = () => {
      raf = 0;
      const section = sectionRef.current;
      if (!section) return;

      const h = window.innerHeight;

      // Titles rotate in/out through the sticky section
      const range = section.offsetHeight - h;
      const progress =
        range > 0 ? clamp01(-section.getBoundingClientRect().top / range) : 0;
      const seg = 1 / titles.length;

      titles.forEach((_, index) => {
        const el = titleRefs.current[index];
        if (!el) return;
        const start = index * seg;
        const end = (index + 1) * seg;
        const isLast = index === titles.length - 1;

        let rotateX = 90;
        let opacity = 0;
        if (progress >= start && progress < end) {
          const local = (progress - start) / seg;
          rotateX = (1 - local) * 90;
          opacity = local;
        } else if (progress >= end) {
          rotateX = isLast ? 0 : -90;
          opacity = isLast ? 1 : 0;
        }

        el.style.transform = `rotateX(${rotateX}deg) translateZ(0)`;
        el.style.opacity = String(opacity);
      });

      // Description words fade/unblur as the paragraph crosses the viewport
      const desc = descriptionRef.current;
      if (desc) {
        const top = desc.getBoundingClientRect().top;
        const startTrigger = h * 0.8;
        const endTrigger = h * 0.2;
        const dp = clamp01((startTrigger - top) / (startTrigger - endTrigger));

        for (let i = 0; i < descriptionWords.length; i++) {
          const el = wordRefs.current[i];
          if (!el) continue;
          const w = clamp01(dp * descriptionWords.length - i);
          const o = w < 0.01 ? 0 : w;
          const b = Math.round((1 - w) * MAX_BLUR);
          el.style.opacity = String(o);
          el.style.filter = o === 0 || b <= 0 ? "none" : `blur(${b}px)`;
        }
      }
    };

    const onScroll = () => {
      if (raf) return;
      raf = requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <section id="products" className="bg-background">
      {/* Scroll-Animated Title */}
      <div ref={sectionRef} className="relative" style={{ height: "200vh" }}>
        <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden">
          <div className="relative w-full max-w-7xl px-4">
            {/* Title - centered with 3D rotation */}
            <div
              className="pointer-events-none flex items-center justify-center"
              style={{ perspective: "1000px" }}
            >
              <div
                className="relative w-full"
                style={{ transformStyle: "preserve-3d", minHeight: "150px" }}
              >
                {titles.map((title, index) => (
                  <h2
                    key={title}
                    ref={(el) => {
                      titleRefs.current[index] = el;
                    }}
                    className="absolute inset-0 flex items-center justify-center px-4 text-center text-[8vw] font-medium leading-tight tracking-tighter text-foreground sm:text-[7vw] md:text-[6vw] lg:text-[5vw]"
                    style={{
                      transform: "rotateX(90deg) translateZ(0)",
                      opacity: 0,
                      transformStyle: "preserve-3d",
                      backfaceVisibility: "hidden",
                      WebkitBackfaceVisibility: "hidden",
                      willChange: "transform, opacity",
                    }}
                  >
                    {title}
                  </h2>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Description */}
      <div
        ref={descriptionRef}
        className="px-6 pt-8 pb-20 md:px-12 md:pt-12 md:pb-28 lg:px-20 lg:pt-16 lg:pb-36"
      >
        <div className="text-center">
          <p className="mt-8 text-center text-3xl leading-relaxed text-muted-foreground">
            {descriptionWords.map((word, index) => (
              <span
                key={index}
                ref={(el) => {
                  wordRefs.current[index] = el;
                }}
                style={{ opacity: 0 }}
              >
                {word}
                {index < descriptionWords.length - 1 ? " " : ""}
              </span>
            ))}
          </p>
        </div>
      </div>
    </section>
  );
}