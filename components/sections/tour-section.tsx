"use client";

import { useEffect, useRef, useState } from "react";

const SECTION_VH = 1950;
const SMOOTH = 0.12;
const MIN_STEP = 1 / 30;

type Chapter = { t: number; label: string; note: string };

const SHOW_TIMER = false;
const CHAPTERS: Chapter[] = [
  { t: 0,   label: "The Estate",              note: "Approach" },
  { t: 52,  label: "Front Door",              note: "Step inside" },
  { t: 66,  label: "Open-Plan Living & Kitchen", note: "Ground floor" },
  { t: 80,  label: "Guest Washroom",          note: "Maid's quarters" },
  { t: 100, label: "Staircase",               note: "To the upper floor" },
  { t: 115, label: "Family Lounge",           note: "Upper floor" },
  { t: 130, label: "Master Bath",             note: "En-suite" },
  { t: 145, label: "Master Bedroom",          note: "Upper floor" },
  { t: 165, label: "Bedroom Two",             note: "Upper floor" },
  { t: 185, label: "Bedroom Three",           note: "Upper floor" },
];

export function TourSection() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const hintRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const timeRef = useRef<HTMLSpanElement>(null);
  const [started, setStarted] = useState(false);
  const [armed, setArmed] = useState(false);
  const [touring, setTouring] = useState(false);
  const [active, setActive] = useState(0);
  const [height, setHeight] = useState(100);
  const touringRef = useRef(false);
  touringRef.current = touring;

  const sectionTop = () => {
    const w = wrapRef.current;
    return w ? window.scrollY + w.getBoundingClientRect().top : 0;
  };

  const begin = () => {
    const top = sectionTop();
    setArmed(true);
    setStarted(true);
    setHeight(SECTION_VH);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => window.scrollTo(0, top))
    );
  };

  const exit = () => {
    const top = sectionTop();
    setTouring(false);
    setStarted(false);
    setArmed(false);
    setHeight(100);
    requestAnimationFrame(() =>
      requestAnimationFrame(() => window.scrollTo(0, top + window.innerHeight))
    );
  };

  useEffect(() => {
    if (!armed) return;
    const wrap = wrapRef.current;
    const video = videoRef.current;
    if (!wrap || !video) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let duration = 0;
    let target = 0;
    let current = 0;
    let seeking = false;
    let raf = 0;
    let chapter = -1;
    let pageY = 0;
    let pageYInit = false;

    const onMeta = () => { duration = video.duration; };
    const onSeeked = () => { seeking = false; };
    const setChapter = (i: number) => { if (i !== chapter) { chapter = i; setActive(i); } };
    const totalScroll = () => wrap.offsetHeight - window.innerHeight;

    const scrub = () => {
      const total = totalScroll();
      if (total <= 0 || duration <= 0) return;
      const p = Math.min(1, Math.max(0, -wrap.getBoundingClientRect().top / total));
      target = p * Math.max(0, duration - MIN_STEP * 2);
    };

    const tick = () => {
      if (duration > 0) {
        if (touringRef.current) {
          if (!pageYInit) { pageY = window.scrollY; pageYInit = true; }
          const want = window.scrollY + wrap.getBoundingClientRect().top + (video.currentTime / duration) * totalScroll();
          pageY += (want - pageY) * 0.12;
          window.scrollTo(0, pageY);
          current = video.currentTime;
          if (video.ended) setTouring(false);
        } else {
          pageYInit = false;
          scrub();
          current += (target - current) * SMOOTH;
          // FIX: Only seek if we have enough data buffered (readyState >= 2)
          if (!seeking && video.readyState >= 2 && Math.abs(target - current) > MIN_STEP) {
            seeking = true;
            video.currentTime = Math.min(current, duration - 0.05);
          }
        }
        let i = 0;
        for (let k = 0; k < CHAPTERS.length; k += 1) if (current >= CHAPTERS[k].t) i = k;
        setChapter(i);
        if (barRef.current) barRef.current.style.transform = `scaleX(${current / duration})`;
        if (timeRef.current) timeRef.current.textContent = `${current.toFixed(1)}s`;
        if (hintRef.current) hintRef.current.style.opacity = touringRef.current ? "0" : String(Math.max(0, 1 - (current / duration) * 10));
      }
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([e]) => {
      if (reduced) {
        if (e.isIntersecting) video.play().catch(() => {}); else video.pause();
        return;
      }
      if (e.isIntersecting) {
        if (!touringRef.current) video.pause();
        if (video.readyState >= 1) onMeta();
        scrub(); current = target;
        if (!raf) raf = requestAnimationFrame(tick);
      } else if (raf) { cancelAnimationFrame(raf); raf = 0; }
    }, { threshold: 0 });

    const stop = () => setTouring(false);
    const onWheel = () => { if (touringRef.current) stop(); };
    const onTouch = () => { if (touringRef.current) stop(); };
    const onKey = (e: KeyboardEvent) => {
      if (touringRef.current && ["ArrowUp","ArrowDown","PageUp","PageDown","Home","End"," "].includes(e.key)) stop();
    };

    video.addEventListener("loadedmetadata", onMeta);
    video.addEventListener("seeked", onSeeked);
    window.addEventListener("wheel", onWheel, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("keydown", onKey);
    io.observe(wrap);
    return () => {
      if (raf) cancelAnimationFrame(raf);
      video.removeEventListener("loadedmetadata", onMeta);
      video.removeEventListener("seeked", onSeeked);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("keydown", onKey);
      io.disconnect();
    };
  }, [armed]);

  const toggleTour = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;
    if (touring) { setTouring(false); video.pause(); }
    else { video.play().catch(() => {}); setTouring(true); }
  };

  const goTo = (i: number) => {
    const video = videoRef.current;
    const wrap = wrapRef.current;
    if (!video || !wrap || !video.duration) return;
    setTouring(false); video.pause();
    const y = sectionTop() + (CHAPTERS[i].t / video.duration) * (wrap.offsetHeight - window.innerHeight);
    window.scrollTo({ top: y + 2, behavior: "smooth" });
  };

  const chapter = CHAPTERS[active];

  if (!started) {
    return (
      <section ref={wrapRef} className="relative h-screen w-full overflow-hidden bg-black">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/images/tour-poster.webp" alt="Casa Premiere walkthrough" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-black/40" />
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center text-white">
          <p className="text-[10px] uppercase tracking-[0.5em] text-white/70">Interactive walkthrough</p>
          <h2 className="mt-4 max-w-2xl text-3xl font-light tracking-tight md:text-5xl">Walk the home before you visit it</h2>
          <button onClick={begin} className="mt-8 rounded-full border border-white/40 bg-white/10 px-8 py-3 text-xs uppercase tracking-[0.3em] backdrop-blur transition-colors hover:bg-white hover:text-black">
            Click to begin tour
          </button>
          <p className="mt-4 text-[10px] uppercase tracking-[0.3em] text-white/50">or keep scrolling to continue</p>
        </div>
      </section>
    );
  }

  return (
    <section ref={wrapRef} className="relative bg-black" style={{ height: `${height}vh` }}>
      <style>{`@keyframes tourLabelIn{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`}</style>
      <div className="sticky top-0 h-screen overflow-hidden">
        <video ref={videoRef} src="/videos/tour.mp4" poster="/images/tour-poster.webp" muted playsInline preload="auto" className="absolute inset-0 h-full w-full object-cover" />
        <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-gradient-to-b from-black/60 to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-56 bg-gradient-to-t from-black/70 to-transparent" />

        <div className="pointer-events-none absolute bottom-24 left-6 right-28 md:left-14">
          <div key={active} style={{ animation: "tourLabelIn .5s ease-out both" }} className="text-white">
            <p className="text-[10px] uppercase tracking-[0.4em] text-white/60">{chapter.note}</p>
            <h3 className="mt-2 text-3xl font-light tracking-tight md:text-5xl">{chapter.label}</h3>
          </div>
        </div>

        <nav className="absolute right-6 top-1/2 hidden -translate-y-1/2 flex-col gap-4 md:flex">
          {CHAPTERS.map((c, i) => (
            <button key={c.label} onClick={() => goTo(i)} className="group flex items-center justify-end gap-3" aria-current={i === active}>
              <span className={`text-[10px] uppercase tracking-[0.25em] transition-opacity duration-300 ${i === active ? "text-white opacity-100" : "text-white/50 opacity-0 group-hover:opacity-100"}`}>{c.label}</span>
              <span className={`block h-px transition-all duration-300 ${i === active ? "w-10 bg-white" : "w-5 bg-white/40 group-hover:w-8 group-hover:bg-white/80"}`} />
            </button>
          ))}
        </nav>

        <div className="absolute inset-x-0 bottom-16 flex gap-2 overflow-x-auto px-6 md:hidden">
          {CHAPTERS.map((c, i) => (
            <button key={c.label} onClick={() => goTo(i)} className={`shrink-0 rounded-full border px-3 py-1 text-[10px] uppercase tracking-[0.2em] transition-colors ${i === active ? "border-white bg-white text-black" : "border-white/30 text-white/70"}`}>{c.label}</button>
          ))}
        </div>

        <div className="absolute bottom-6 left-6 right-6 flex items-center gap-4 md:left-14 md:right-14">
          <button onClick={toggleTour} className="rounded-full border border-white/30 bg-white/10 px-5 py-2 text-[11px] uppercase tracking-[0.25em] text-white backdrop-blur transition-colors hover:bg-white hover:text-black">{touring ? "Stop tour" : "Tour it"}</button>
          <div className="h-px flex-1 overflow-hidden bg-white/20"><div ref={barRef} className="h-full w-full origin-left scale-x-0 bg-white" /></div>
          <button onClick={exit} className="rounded-full border border-white/30 px-5 py-2 text-[11px] uppercase tracking-[0.25em] text-white/80 transition-colors hover:border-white hover:text-white">Exit</button>
        </div>

        <div ref={hintRef} className="pointer-events-none absolute inset-x-0 top-1/2 flex -translate-y-1/2 flex-col items-center gap-3 text-white">
          <span className="text-[10px] uppercase tracking-[0.4em]">Scroll to walk through the home</span>
          <span className="animate-bounce text-2xl">↓</span>
        </div>

        {SHOW_TIMER && <span ref={timeRef} className="absolute left-2 top-2 rounded bg-black/60 px-2 py-1 font-mono text-[11px] text-white/80" />}
      </div>
    </section>
  );
}