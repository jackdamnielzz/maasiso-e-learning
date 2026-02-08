"use client";

import { useMemo, useState } from "react";
import { ChevronLeft, ChevronRight, Presentation } from "lucide-react";
import { Button } from "@/components/ui/button";

export interface SlideItem {
  heading: string;
  bullets: string[];
  note?: string;
}

export interface SlideDeck {
  title: string;
  objective?: string;
  slides: SlideItem[];
}

interface SlideLessonViewerProps {
  deck: SlideDeck;
}

export function SlideLessonViewer({ deck }: SlideLessonViewerProps) {
  const [index, setIndex] = useState(0);

  const slides = useMemo(() => deck.slides.filter((slide) => slide.bullets.length > 0), [deck.slides]);
  const safeIndex = Math.min(index, Math.max(0, slides.length - 1));
  const activeSlide = slides[safeIndex];

  if (!activeSlide) {
    return null;
  }

  return (
    <div className="mb-3 rounded-lg border border-[var(--brand-border)] bg-[var(--brand-surface-muted)] p-4">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-2 text-sm font-semibold text-[var(--brand-blue)]">
          <Presentation className="size-4 text-[var(--brand-orange)]" />
          {deck.title}
        </p>
        <p className="text-xs text-[var(--brand-blue-subtle)]">
          Slide {safeIndex + 1} van {slides.length}
        </p>
      </div>

      {deck.objective ? (
        <p className="mb-3 text-xs text-[var(--brand-blue-soft)]">Doel: {deck.objective}</p>
      ) : null}

      <h4 className="mb-2 text-sm font-semibold text-[var(--brand-blue)]">{activeSlide.heading}</h4>
      <ul className="mb-3 list-disc space-y-1 pl-5 text-sm text-[var(--brand-blue-muted)]">
        {activeSlide.bullets.map((bullet) => (
          <li key={bullet}>{bullet}</li>
        ))}
      </ul>

      <div className="mb-3 flex flex-wrap gap-1">
        {slides.map((_, slideIndex) => (
          <button
            key={`${deck.title}-slide-${slideIndex + 1}`}
            type="button"
            className={`rounded border px-2 py-1 text-xs ${
              slideIndex === safeIndex
                ? "border-[var(--brand-orange)] bg-[var(--brand-orange)] text-white"
                : "border-[var(--brand-border)] bg-white text-[var(--brand-blue-soft)]"
            }`}
            onClick={() => setIndex(slideIndex)}
          >
            {slideIndex + 1}
          </button>
        ))}
      </div>

      {activeSlide.note ? (
        <p className="mb-3 rounded-md border border-[var(--brand-border)] bg-white p-2 text-xs text-[var(--brand-blue-soft)]">
          Notitie: {activeSlide.note}
        </p>
      ) : null}

      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          size="sm"
          variant="outline"
          className="bg-white"
          onClick={() => setIndex((value) => Math.max(0, value - 1))}
          disabled={safeIndex === 0}
        >
          <ChevronLeft className="size-4" />
          Vorige
        </Button>
        <Button
          type="button"
          size="sm"
          className="bg-[var(--brand-blue)] text-white hover:bg-[var(--brand-blue-hover)]"
          onClick={() => setIndex((value) => Math.min(slides.length - 1, value + 1))}
          disabled={safeIndex >= slides.length - 1}
        >
          Volgende
          <ChevronRight className="size-4" />
        </Button>
      </div>
    </div>
  );
}
