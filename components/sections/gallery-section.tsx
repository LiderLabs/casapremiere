"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";

const images = [
  { src: "/images/mono_01.jpg", alt: "Modern architecture at sunrise" },
  { src: "/images/mono_2.jpg", alt: "Modern architecture in daylight" },
  { src: "/images/mono_3.jpg", alt: "Modern architecture at sunset" },
  { src: "/images/mono_4.jpg", alt: "Modern architecture at dusk" },
  { src: "/images/mono_1.jpg", alt: "Modern architecture at night" },
];

const LAST = images.length - 1;
const FULLSCREEN_START = 0.6;

export function GallerySection() {
  const sectionRef = useRef<HTMLElement>(null);
  const layerRefs = useRef<(HTMLDivElement | null)[]>([]);
  const frameRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Scroll progress is applied straight to the DOM, once per animation frame.
  // No React state, so nothing re-renders while scrolling.
  useEffect(() => {
    let raf = 0;

    const apply = () => {
      raf = 0;
      const section = sectionRef.current;
      if (!section) return;

      const rect = section.getBoundingClientRect();
      const range = section.offsetHeight - window.innerHeight;
      const progress =
        range > 0 ? Math.max(0, Math.min(1, -rect.top / range)) : 0;

      const fullscreen = Math.max(
        0,
        Math.min(1, (progress - FULLSCREEN_START) / (1 - FULLSCREEN_START)),
      );
      const eased = 1 - Math.pow(1 - fullscreen, 3);

      for (let i = 0; i < images.length; i++) {
        const layer = layerRefs.current[i];
        if (!layer) continue;

        const stack = Math.max(0, Math.min(1, progress * images.length - i));
        const translateY = (1 - stack) * 100;
        let scale = 0.8 + stack * 0.2;

        if (i === LAST) {
          const normal = scale;
          const expanded = 1 + eased * 0.8;
          scale = normal + Math.max(0, stack - 0.8) * 5 * (expanded - normal);
        }

        layer.style.transform = `translate3d(0, ${translateY}%, 0) scale(${scale})`;
        layer.style.opacity = String(stack);

        if (i === LAST) {
          const frame = frameRefs.current[i];
          if (frame) {
            frame.style.borderRadius =
              eased > 0.3 ? `${(1 - eased) * 16}px` : "";
          }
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
    <section
      id="gallery"
      ref={sectionRef}
      className="relative bg-black"
      style={{ minHeight: `${(images.length + 1) * 100}vh` }}
    >
      {/* Sticky container */}
      <div className="sticky top-0 flex h-screen items-center justify-center overflow-hidden px-4">
        <div className="relative h-[70vh] w-full max-w-5xl md:h-[80vh]">
          {images.map((image, index) => {
            const isLast = index === LAST;
            return (
              <div
                key={image.src}
                ref={(el) => {
                  layerRefs.current[index] = el;
                }}
                className="absolute inset-0 flex items-center justify-center will-change-transform"
                style={{
                  zIndex: index,
                  transform: "translate3d(0, 100%, 0) scale(0.8)",
                  opacity: 0,
                }}
              >
                <div
                  ref={(el) => {
                    frameRefs.current[index] = el;
                  }}
                  className="relative h-full w-full overflow-hidden rounded-xl md:rounded-2xl"
                >
                  <Image
                    src={image.src}
                    alt={image.alt}
                    fill
                    // last image scales up to ~1.8x, so give it the larger source
                    sizes={isLast ? "100vw" : "(max-width: 1024px) 100vw, 1024px"}
                    // lazy images inside the clipped sticky box load late and pop in mid-scroll
                    loading="eager"
                    priority={index === 0}
                    className="object-cover"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}