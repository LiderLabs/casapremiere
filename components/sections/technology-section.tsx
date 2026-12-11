"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

// Was 40px. Blur is the most expensive thing on this page (it re-rasterises every word),
// 16px still reads as a clear dissolve. Raise it if you want the old look back.
const MAX_BLUR = 16;

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

function setWord(el: HTMLElement | null, opacity: number, blur: number) {
  if (!el) return;
  const o = opacity < 0.01 ? 0 : opacity;
  const b = Math.round(blur);
  el.style.opacity = String(o);
  // no filter at all when hidden or fully sharp, so the browser skips the blur pass
  el.style.filter = o === 0 || b <= 0 ? "none" : `blur(${b}px)`;
}

function ScrollRevealText({ text }: { text: string }) {
  const containerRef = useRef<HTMLParagraphElement>(null);
  const wordRefs = useRef<(HTMLSpanElement | null)[]>([]);
  const words = text.split(" ");

  useEffect(() => {
    let raf = 0;

    const apply = () => {
      raf = 0;
      const el = containerRef.current;
      if (!el) return;

      const h = window.innerHeight;
      const start = h * 0.9;
      const end = h * 0.1;
      const progress = clamp01((start - el.getBoundingClientRect().top) / (start - end));
      const appear = progress * (words.length + 1);

      for (let i = 0; i < words.length; i++) {
        const w = clamp01(appear - i);
        setWord(wordRefs.current[i], w, (1 - w) * MAX_BLUR);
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
  }, [words.length]);

  return (
    <p
      ref={containerRef}
      className="text-3xl font-semibold leading-snug text-white md:text-4xl lg:text-5xl"
    >
      {words.map((word, index) => (
        <span
          key={index}
          ref={(el) => {
            wordRefs.current[index] = el;
          }}
          className="inline-block"
          style={{ opacity: 0, marginRight: "0.3em" }}
        >
          {word}
        </span>
      ))}
    </p>
  );
}

const sideImages = [
  {
    src: "/images/side1.jpg",
    darkSrc: "/images/height day 5.jpeg",
    alt: "Interior view with landscape",
    position: "left",
  },
  {
    src: "/images/side2.jpg",
    darkSrc: "/images/side2-dark.jpg",
    alt: "Rusted metal texture",
    position: "right",
  },
];

const textCycles = [
  "Thoughtful Design.",
  "Timeless Materials.",
  "Personal Spaces.",
];
const cycleWords = textCycles.map((t) => t.split(" "));

const descriptionText =
  "Designed around the way you live. A beautiful space should do more than impress — it should feel right. Exceptional interiors begin with understanding the people who inhabit them. Every material, proportion, colour and detail is carefully considered to create spaces that are sophisticated, functional and deeply personal.";

export function TechnologySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const layer2Ref = useRef<HTMLDivElement>(null);
  const layer3Ref = useRef<HTMLDivElement>(null);
  const layer4Ref = useRef<HTMLDivElement>(null);
  const titleWordRefs = useRef<(HTMLSpanElement | null)[][]>(
    textCycles.map(() => []),
  );

  // All scroll-driven values are written straight to the DOM once per frame.
  // No React state, so nothing re-renders while scrolling.
  useEffect(() => {
    let raf = 0;

    const apply = () => {
      raf = 0;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const sp = clamp01(-rect.top / (window.innerHeight * 4));

      // Grid: title fades first (0 to 0.2), then images expand (0.2 to 1)
      const p = clamp01((sp - 0.2) / 0.8);
      const centerWidth = 100 - p * 58;
      const sideWidth = p * 22;
      const gap = p * 16;

      if (gridRef.current) {
        gridRef.current.style.gap = `${gap}px`;
        gridRef.current.style.padding = `${p * 16}px`;
      }
      if (centerRef.current) centerRef.current.style.width = `${centerWidth}%`;

      if (leftRef.current) {
        leftRef.current.style.width = `${sideWidth}%`;
        leftRef.current.style.opacity = String(p);
        leftRef.current.style.transform = `translate3d(${-100 + p * 100}%, 0, 0)`;
      }
      if (rightRef.current) {
        rightRef.current.style.width = `${sideWidth}%`;
        rightRef.current.style.opacity = String(p);
        rightRef.current.style.transform = `translate3d(${100 - p * 100}%, 0, 0)`;
      }

      // Layered images cross-fade (no CSS transition: it fights per-frame updates)
      if (layer2Ref.current) layer2Ref.current.style.opacity = String(clamp01((sp - 0.1) / 0.2));
      if (layer3Ref.current) layer3Ref.current.style.opacity = String(clamp01((sp - 0.4) / 0.2));
      if (layer4Ref.current) layer4Ref.current.style.opacity = String(clamp01((sp - 0.7) / 0.2));

      // Title cycles
      const n = textCycles.length;
      for (let c = 0; c < n; c++) {
        const words = cycleWords[c];
        const start = c / n;
        const end = (c + 1) / n;
        const active = sp >= start && sp < end;
        const local = active ? (sp - start) / (end - start) : 0;

        for (let w = 0; w < words.length; w++) {
          let o = 0;
          let b = MAX_BLUR;
          if (active) {
            if (local < 0.5) {
              const a = clamp01((local / 0.5) * (words.length + 1) - w);
              o = a;
              b = (1 - a) * MAX_BLUR;
            } else {
              const d = clamp01(((local - 0.5) / 0.5) * (words.length + 1) - w);
              o = 1 - d;
              b = d * MAX_BLUR;
            }
          }
          setWord(titleWordRefs.current[c][w], o, b);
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
    <section ref={sectionRef} className="relative bg-background dark:bg-black">
      {/* Sticky container for scroll animation */}
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="flex h-full w-full items-center justify-center">
          {/* Bento Grid Container */}
          <div
            ref={gridRef}
            className="relative flex h-full w-full items-stretch justify-center"
            style={{ gap: 0, padding: 0 }}
          >
            {/* Left Column */}
            <div
              ref={leftRef}
              className="relative h-full overflow-hidden will-change-transform"
              style={{ width: "0%", transform: "translate3d(-100%, 0, 0)", opacity: 0 }}
            >
              {sideImages
                .filter((img) => img.position === "left")
                .map((img) => (
                  <div key={img.src} className="relative h-full w-full">
                    {/* Light Mode Image */}
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="22vw"
                      className="object-cover dark:hidden"
                    />
                    {/* Dark Mode Image */}
                    <Image
                      src={img.darkSrc}
                      alt={img.alt}
                      fill
                      sizes="22vw"
                      className="hidden object-cover dark:block"
                    />
                  </div>
                ))}
            </div>

            {/* Main Center Image */}
            <div
              ref={centerRef}
              className="relative h-full overflow-hidden"
              style={{ width: "100%", flex: "0 0 auto" }}
            >
              {/* Layer 1 - base (light + dark variants) */}
              <Image
                src="/images/herobg3.jpg"
                alt="Modern architecture"
                fill
                sizes="100vw"
                className="object-cover dark:hidden"
              />
              <Image
                src="/images/herobg3-dark.jpg"
                alt="Modern architecture"
                fill
                sizes="100vw"
                className="hidden object-cover dark:block"
              />

              {/* Layer 2 - fades in during first text cycle */}
              <div ref={layer2Ref} className="absolute inset-0" style={{ opacity: 0 }}>
                <Image
                  src="/images/herobg4.jpg"
                  alt="Modern architecture"
                  fill
                  sizes="100vw"
                  className="object-cover dark:hidden"
                />
                <Image
                  src="/images/herobg4-dark.jpg"
                  alt="Modern architecture"
                  fill
                  sizes="100vw"
                  className="hidden object-cover dark:block"
                />
              </div>

              {/* Layer 3 - fades in during second text cycle */}
              <div ref={layer3Ref} className="absolute inset-0" style={{ opacity: 0 }}>
                <Image
                  src="/images/hero-bg1.jpg"
                  alt="Modern architecture"
                  fill
                  sizes="100vw"
                  className="object-cover"
                />
              </div>

              {/* Layer 4 - fades in during third text cycle */}
              <div ref={layer4Ref} className="absolute inset-0" style={{ opacity: 0 }}>
                <Image
                  src="/images/herobg2.jpg"
                  alt="Modern architecture"
                  fill
                  sizes="100vw"
                  className="object-cover dark:hidden"
                />
                <Image
                  src="/images/herobg2-dark.jpg"
                  alt="Modern architecture"
                  fill
                  sizes="100vw"
                  className="hidden object-cover dark:block"
                />
              </div>

              <div className="absolute inset-0 bg-black/20 dark:bg-black/60" />

              {/* Title Text - cycles through 3 texts with blur effect */}
              <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
                {textCycles.map((text, cycleIndex) => (
                  <h2
                    key={text}
                    className="absolute max-w-3xl text-5xl font-medium leading-tight tracking-tight text-white md:text-5xl lg:text-7xl"
                  >
                    {cycleWords[cycleIndex].map((word, wordIndex) => (
                      <span
                        key={wordIndex}
                        ref={(el) => {
                          titleWordRefs.current[cycleIndex][wordIndex] = el;
                        }}
                        className="inline-block"
                        style={{ opacity: 0, marginRight: "0.3em" }}
                      >
                        {word}
                      </span>
                    ))}
                  </h2>
                ))}
              </div>
            </div>

            {/* Right Column */}
            <div
              ref={rightRef}
              className="relative h-full overflow-hidden will-change-transform"
              style={{ width: "0%", transform: "translate3d(100%, 0, 0)", opacity: 0 }}
            >
              {sideImages
                .filter((img) => img.position === "right")
                .map((img) => (
                  <div key={img.src} className="relative h-full w-full">
                    {/* Light Mode Image */}
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes="22vw"
                      className="object-cover dark:hidden"
                    />
                    {/* Dark Mode Image */}
                    <Image
                      src={img.darkSrc}
                      alt={img.alt}
                      fill
                      sizes="22vw"
                      className="hidden object-cover dark:block"
                    />
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      {/* Scroll space to enable animation - increased for 3 text cycles */}
      <div className="h-[400vh]" />

      {/* Description Section with Scroll Reveal */}
      <div className="relative overflow-hidden bg-black px-6 py-24 md:px-12 md:py-32 lg:px-20 lg:py-40">
        {/* Gradient Overlay - Top to transparent */}
        <div
          className="pointer-events-none absolute left-0 right-0 top-0 z-0"
          style={{
            height: "150px",
            background:
              "linear-gradient(to bottom, rgba(0, 0, 0, 1) 0%, rgba(0, 0, 0, 0) 100%)",
          }}
        />

        {/* Text Content */}
        <div className="relative z-10 mx-auto max-w-4xl">
          <ScrollRevealText text={descriptionText} />
        </div>
      </div>
    </section>
  );
}