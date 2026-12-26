"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface HeroSlideshowProps {
  slides: { src: string; alt: string }[];
  intervalMs?: number;
}

export function HeroSlideshow({
  slides,
  intervalMs = 5000,
}: HeroSlideshowProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  const count = slides.length;

  useEffect(() => {
    if (count <= 1 || paused) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReduced) return;

    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, intervalMs);

    return () => window.clearInterval(timer);
  }, [count, intervalMs, paused]);

  if (count === 0) return null;

  const goPrev = () => setActiveIndex((prev) => (prev - 1 + count) % count);
  const goNext = () => setActiveIndex((prev) => (prev + 1) % count);

  return (
    <section
      aria-label="ইউনিয়ন পরিষদ ব্যানার স্লাইডশো"
      className="mx-auto max-w-7xl px-4 pt-8"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="relative aspect-[16/7] w-full overflow-hidden rounded-2xl border border-[#dce5e1] bg-[#eef4f1] shadow-sm">
        {slides.map((slide, idx) => (
          <div
            key={slide.src}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              idx === activeIndex ? "z-10 opacity-100" : "z-0 opacity-0"
            }`}
            aria-hidden={idx !== activeIndex}
          >
            <Image
              src={slide.src}
              alt={slide.alt}
              fill
              sizes="(max-width: 1280px) 100vw, 1280px"
              priority={idx === 0}
              className="object-cover object-center"
            />
          </div>
        ))}

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={goPrev}
              aria-label="আগের ছবি দেখুন"
              className="absolute left-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-colors hover:bg-black/65 sm:h-11 sm:w-11"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label="পরের ছবি দেখুন"
              className="absolute right-3 top-1/2 z-20 inline-flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-black/45 text-white backdrop-blur-xs transition-colors hover:bg-black/65 sm:h-11 sm:w-11"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div
          className="mt-3 flex items-center justify-center gap-2"
          role="tablist"
          aria-label="স্লাইডশো ছবি নির্বাচন"
        >
          {slides.map((slide, idx) => (
            <button
              key={slide.src}
              type="button"
              role="tab"
              aria-selected={idx === activeIndex}
              aria-label={`ছবি ${idx + 1}`}
              onClick={() => setActiveIndex(idx)}
              className={`h-2.5 rounded-full transition-all ${
                idx === activeIndex
                  ? "w-8 bg-[#006a4e]"
                  : "w-2.5 bg-[#c5d4ce] hover:bg-[#8fa69d]"
              }`}
            />
          ))}
        </div>
      )}
    </section>
  );
}
