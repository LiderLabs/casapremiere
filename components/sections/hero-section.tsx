"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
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

export function HeroSection() {
  const { openBooking } = useBooking();
  const sectionRef = useRef<HTMLElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!sectionRef.current) return;
      
      const rect = sectionRef.current.getBoundingClientRect();
      const scrollableHeight = window.innerHeight * 2;
      const scrolled = -rect.top;
      const progress = Math.max(0, Math.min(1, scrolled / scrollableHeight));
      
      setScrollProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    
    return () => {
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  // Text fades out first (0 to 0.2)
  const textOpacity = Math.max(0, 1 - (scrollProgress / 0.2));
  
  // Image transforms start after text fades (0.2 to 1)
  const imageProgress = Math.max(0, Math.min(1, (scrollProgress - 0.2) / 0.8));
  
  // Smooth interpolations - More balanced distribution
  const centerWidth = 100 - (imageProgress * 80); // 100% to 20% (same as each side image)
  const centerHeight = 100; // Always 100% height
  const sideWidth = imageProgress * 40; // 0% to 40% (20% per image, 2 images = 40%)
  const sideOpacity = imageProgress;
  const sideTranslateLeft = -100 + (imageProgress * 100); // -100% to 0%
  const sideTranslateRight = 100 - (imageProgress * 100); // 100% to 0%
  const borderRadius = 0; // No border radius
  const gap = imageProgress * 8; // 0px to 8px
  
  // Vertical offset for side columns to move them up on mobile
  const sideTranslateY = -(imageProgress * 15); // Move up by 15% when fully expanded

  return (
    <section ref={sectionRef} className="relative bg-background">
      {/* Sticky container for scroll animation */}
      <div className="sticky top-0 h-screen overflow-hidden">
        <div className="flex h-full w-full items-center justify-center">
          {/* Bento Grid Container */}
          <div 
            className="relative flex h-full w-full items-stretch justify-center"
            style={{ gap: `${gap}px` }}
          >
            
            {/* Left Column */}
            <div 
              className="flex h-full flex-row will-change-transform"
              style={{
                width: `${sideWidth}%`,
                gap: `${gap}px`,
                transform: `translateX(${sideTranslateLeft}%) translateY(${sideTranslateY}%)`,
                opacity: sideOpacity,
              }}
            >
              {sideImages.filter(img => img.position === "left").map((img, idx) => (
                <div 
                  key={idx} 
                  className="relative h-full overflow-hidden will-change-transform"
                  style={{
                    flex: img.span,
                    borderRadius: `${borderRadius}px`,
                  }}
                >
                                    <Image
                    src={img.src || "/placeholder.svg"}
                    alt={img.alt}
                    fill
                    className="object-cover dark:hidden"
                  />
                  <Image
                    src={img.darkSrc || img.src || "/placeholder.svg"}
                    alt={img.alt}
                    fill
                    className="hidden object-cover dark:block"
                  />
                </div>
              ))}
            </div>

            {/* Main Hero Image - Center */}
            <div 
              className="relative overflow-hidden will-change-transform"
              style={{
                width: `${centerWidth}%`,
                height: `${centerHeight}%`,
                flex: "0 0 auto",
                borderRadius: `${borderRadius}px`,
              }}
            >
              {/* Text Behind - Fades out first */}
              <div 
                className="absolute inset-0 z-0 flex items-center justify-center"
                style={{ opacity: textOpacity, transform: 'translateY(-160px)' }}
              >
                <h1 className="whitespace-nowrap text-[35vw] font-bold leading-[0.8] tracking-tighter text-black">
                  {word.split("").map((letter, index) => (
                    <span
                      key={index}
                      className="inline-block animate-[slideUp_0.8s_ease-out_forwards] opacity-0"
                      style={{
                        animationDelay: `${index * 0.08}s`,
                        transition: 'all 1.5s',
                        transitionTimingFunction: 'cubic-bezier(0.86, 0, 0.07, 1)',
                      }}
                    >
                      {letter}
                    </span>
                  ))}
                </h1>
              </div>
              
             {/* Center Image - Light Mode */}
              <Image
                src="casabuild-dark.png"
                alt="CASA Premier home - Day"
                fill
                className="absolute inset-0 z-10 object-cover dark:hidden"
                priority
              />

              {/* Center Image - Dark Mode */}
              <Image
                src="/images/casabuild.png" /* Make sure this matches your actual file name! */
                alt="CASA Premier home - Night"
                fill
                className="absolute inset-0 z-10 object-cover hidden dark:block"
                priority
              />
            </div>

            {/* Right Column */}
            <div 
              className="flex h-full flex-row will-change-transform"
              style={{
                width: `${sideWidth}%`,
                gap: `${gap}px`,
                transform: `translateX(${sideTranslateRight}%) translateY(${sideTranslateY}%)`,
                opacity: sideOpacity,
              }}
            >
              {sideImages.filter(img => img.position === "right").map((img, idx) => (
                <div 
                  key={idx} 
                  className="relative h-full overflow-hidden will-change-transform"
                  style={{
                    flex: img.span,
                    borderRadius: `${borderRadius}px`,
                  }}
                > 
                    {/* Light Mode Image */}
                  <Image
                    src={img.src || "/placeholder.svg"}
                    alt={img.alt}
                    fill
                    className="object-cover dark:hidden"
                  />
                  {/* Dark Mode Image */}
                  <Image
                    src={img.darkSrc || img.src || "/placeholder.svg"}
                    alt={img.alt}
                    fill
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
        className="pointer-events-none fixed bottom-0 left-0 right-0 z-10 px-6 pb-8 md:px-12 md:pb-10 lg:px-20 lg:pb-12"
        style={{ opacity: textOpacity }}
      >
        <p className="mx-auto max-w-2xl text-center text-2xl leading-relaxed text-white md:text-3xl lg:text-[2.5rem] lg:leading-snug">
           Designs crafted for modern living.
          <br />
          Built for generations.
        </p>

        

        <div className="pointer-events-auto mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row md:mt-8">
          <a
            href="#properties"
            className="inline-flex w-full items-center justify-center rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition-opacity hover:opacity-80 sm:w-auto"
          >
            Explore Our Properties
          </a>
          <button
            type="button"
            onClick={() => openBooking()}
            className="inline-flex w-full items-center justify-center rounded-full border border-white/40 px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-white/10 sm:w-auto"
          >
            Start a Project
          </button>
        </div>
      </div>

      {/* Scroll space to enable animation */}
      <div className="h-[200vh]" />
    </section>
  );
}
