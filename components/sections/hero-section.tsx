"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { useBooking } from "@/components/booking/booking-provider";

const word = "";

const sideImages = [
  {
    src: "/images/hero-bg1.jpg",
    darkSrc: "/images/height day 1.webp",
    alt: "CASA Premier façade in corten steel, Adjiringanor, Accra",
    position: "left",
    span: 1,
  },
  {
    src: "/images/herobg2.jpg",
    darkSrc: "/images/herobg2-dark.jpg",
    alt: "Aerial view of the CASA Premier estate, Accra",
    position: "left",
    span: 1,
  },
  {
    src: "/images/herobg3.jpg",
    darkSrc: "/images/herobg3-dark.jpg",
    alt: "Living space opening onto the garden, CASA Premier",
    position: "right",
    span: 1,
  },
  {
    src: "/images/herobg4.jpg",
    darkSrc: "/images/herobg4-dark.jpg",
    alt: "CASA Premier home lit at dusk",
    position: "right",
    span: 1,
  },
];

// Each side tile ends up ~20vw wide, so never ship a full-width image to it.
const SIDE_SIZES = "(max-width: 768px) 25vw, 20vw";

export function HeroSection() {
  const { openBooking } = useBooking();

  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const leftRef = useRef<HTMLDivElement>(null);
  const rightRef = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const centerTextRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLDivElement>(null);

  // Scroll progress drives styles directly on the DOM (no setState), batched
  // into one write per animation frame. React never re-renders while scrolling.
  useEffect(() => {
    let frame = 0;

    const apply = () => {
      frame = 0;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const scrollableHeight = window.innerHeight * 2;
      const progress = Math.max(0, Math.min(1, -rect.top / scrollableHeight));

      const textOpacity = Math.max(0, 1 - progress / 0.2);
      const p = Math.max(0, Math.min(1, (progress - 0.2) / 0.8));

      const centerWidth = 100 - p * 80;
      const sideWidth = p * 40;
      const gap = p * 8;
      const translateY = -(p * 15);

      if (gridRef.current) gridRef.current.style.gap = `${gap}px`;

      if (centerRef.current) centerRef.current.style.width = `${centerWidth}%`;

      if (centerTextRef.current) {
        centerTextRef.current.style.opacity = String(textOpacity);
      }

      const left = leftRef.current;
      if (left) {
        left.style.width = `${sideWidth}%`;
        left.style.gap = `${gap}px`;
        left.style.opacity = String(p);
        left.style.transform = `translate3d(${-100 + p * 100}%, ${translateY}%, 0)`;
      }

      const right = rightRef.current;
      if (right) {
        right.style.width = `${sideWidth}%`;
        right.style.gap = `${gap}px`;
        right.style.opacity = String(p);
        right.style.transform = `translate3d(${100 - p * 100}%, ${translateY}%, 0)`;
      }

      const tagline = taglineRef.current;
      if (tagline) {
        tagline.style.opacity = String(textOpacity);
        // opacity:0 alone leaves the invisible buttons clickable over the whole page
        tagline.style.visibility = textOpacity <= 0.001 ? "hidden" : "visible";
      }
    };

    const onScroll = () => {
      if (frame) return;
      frame = requestAnimationFrame(apply);
    };

    apply();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section ref={sectionRef} className="relative bg-background">
      {/* Sticky container for scroll animation */}
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="flex h-full w-full items-center justify-center">
          {/* Bento Grid Container */}
          <div
            ref={gridRef}
            className="relative flex h-full w-full items-stretch justify-center"
            style={{ gap: 0 }}
          >
            {/* Left Column */}
            <div
              ref={leftRef}
              className="flex h-full flex-row will-change-transform"
              style={{
                width: "0%",
                gap: 0,
                transform: "translate3d(-100%, 0%, 0)",
                opacity: 0,
              }}
            >
              {sideImages
                .filter((img) => img.position === "left")
                .map((img) => (
                  <div
                    key={img.src}
                    className="relative h-full overflow-hidden"
                    style={{ flex: img.span }}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes={SIDE_SIZES}
                      className="object-cover dark:hidden"
                    />
                    <Image
                      src={img.darkSrc || img.src}
                      alt={img.alt}
                      fill
                      sizes={SIDE_SIZES}
                      className="hidden object-cover dark:block"
                    />
                  </div>
                ))}
            </div>

            {/* Main Hero Image - Center */}
            <div
              ref={centerRef}
              className="relative h-full overflow-hidden"
              style={{ width: "100%", flex: "0 0 auto" }}
            >
              {/* Text Behind - Fades out first */}
              <div
                ref={centerTextRef}
                className="absolute inset-0 z-0 flex items-center justify-center"
                style={{ opacity: 1, transform: "translateY(-160px)" }}
              >
                <h1 className="whitespace-nowrap text-[35vw] font-bold leading-[0.8] tracking-tighter text-black">
                  {word.split("").map((letter, index) => (
                    <span
                      key={index}
                      className="inline-block animate-[slideUp_0.8s_ease-out_forwards] opacity-0"
                      style={{
                        animationDelay: `${index * 0.08}s`,
                        transition: "all 1.5s",
                        transitionTimingFunction: "cubic-bezier(0.86, 0, 0.07, 1)",
                      }}
                    >
                      {letter}
                    </span>
                  ))}
                </h1>
              </div>

              {/* Center Image - Light Mode */}
              <Image
                src="/images/casabuild-day.webp"
                alt="CASA Premier home - Day"
                fill
                sizes="100vw"
                className="absolute inset-0 z-10 object-cover dark:hidden"
                priority
              />

              {/* Center Image - Dark Mode */}
              <Image
                src="/images/casabuild.webp"
                alt="CASA Premier home - Night"
                fill
                sizes="100vw"
                className="absolute inset-0 z-10 hidden object-cover dark:block"
                priority
              />
            </div>

            {/* Right Column */}
            <div
              ref={rightRef}
              className="flex h-full flex-row will-change-transform"
              style={{
                width: "0%",
                gap: 0,
                transform: "translate3d(100%, 0%, 0)",
                opacity: 0,
              }}
            >
              {sideImages
                .filter((img) => img.position === "right")
                .map((img) => (
                  <div
                    key={img.src}
                    className="relative h-full overflow-hidden"
                    style={{ flex: img.span }}
                  >
                    <Image
                      src={img.src}
                      alt={img.alt}
                      fill
                      sizes={SIDE_SIZES}
                      className="object-cover dark:hidden"
                    />
                    <Image
                      src={img.darkSrc || img.src}
                      alt={img.alt}
                      fill
                      sizes={SIDE_SIZES}
                      className="hidden object-cover dark:block"
                    />
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

              {/* Tagline Section - Fixed at bottom */}
      <div
        ref={taglineRef}
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-10 px-6 pb-4 md:px-12 md:pb-3 lg:px-20 lg:pb-4"
        style={{ opacity: 1 }}
      >
        {/* Hide this text on mobile, show on md and up */}
        <p className="mx-auto hidden max-w-2xl text-center text-xl leading-tight text-white md:block md:text-2xl lg:text-[2.2rem] lg:leading-tight">
          Designs crafted for modern living.
          <br />
          Built for generations.
        </p>

        {/* Buttons stay visible on all screens */}
        <div className="pointer-events-auto mt-0 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-3">
          <a
            href="#properties"
            className="inline-flex w-full items-center justify-center rounded-full bg-white px-5 py-2.5 text-sm font-medium text-black transition-opacity hover:opacity-80 sm:w-auto"
          >
            Explore Our Properties
          </a>
          <button
            type="button"
            onClick={() => openBooking()}
            className="inline-flex w-full items-center justify-center rounded-full border border-white/40 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10 sm:w-auto"
          >
            Start a Project
          </button>
        </div>
      </div>
        <p className="mx-auto max-w-2xl text-center text-xl leading-tight text-white dark:text-white md:text-2xl lg:text-[2.2rem] lg:leading-tight">
          Designs crafted for modern living.
          <br />
          Built for generations.
        </p>

        <div className="pointer-events-auto mt-2 flex flex-col items-center justify-center gap-2 sm:flex-row">
          <a
            href="#properties"
            className="inline-flex w-full items-center justify-center rounded-full bg-white px-4 py-2 text-xs font-medium text-black transition-opacity hover:opacity-80 sm:w-auto"
          >
            Explore Our Properties
          </a>
          <button
            type="button"
            onClick={() => openBooking()}
            className="inline-flex w-full items-center justify-center rounded-full border border-white/40 px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-white/10 sm:w-auto"
          >
            Start a Project
          </button>
        </div>

      {/* Scroll space to enable animation */}
      <div className="h-[200vh]" />
    </section>
  );
}