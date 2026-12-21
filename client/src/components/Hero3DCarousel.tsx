import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Music,
  Pause,
  Play,
  Sparkles,
} from "lucide-react";
import {
  CARD_TEMPLATES,
  type CardTemplate,
  getMusicTrackById,
  getOccasionLabel,
} from "@shared/catalog";
import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "@/lib/runtimeUrls";
import { useTheme } from "@/contexts/ThemeContext";

interface Hero3DCarouselProps {
  onPreviewTemplate: (template: CardTemplate) => void;
  onCustomizeTemplate: (template: CardTemplate) => void;
}

export function Hero3DCarousel({
  onPreviewTemplate,
  onCustomizeTemplate,
}: Hero3DCarouselProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const slides = useMemo(
    () => CARD_TEMPLATES.filter((t) => t.featuredInHero),
    [],
  );

  const [activeIndex, setActiveIndex] = useState(0);
  const [autoPlay, setAutoPlay] = useState(() => {
    if (typeof window === "undefined") return true;
    return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const dragStartRef = useRef<number | null>(null);
  const isDraggingRef = useRef(false);

  const count = slides.length;
  const activeSlide = slides[activeIndex] ?? slides[0];
  const activeMusic = getMusicTrackById(activeSlide.defaultMusicTrackId);

  const goNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const goPrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  useEffect(() => {
    if (!autoPlay) return;
    const timer = window.setInterval(goNext, 4200);
    return () => window.clearInterval(timer);
  }, [autoPlay, goNext]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    // Do not hijack button clicks
    if ((e.target as HTMLElement).closest("button")) return;
    dragStartRef.current = e.clientX;
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || dragStartRef.current === null) return;
    setDragOffsetX(e.clientX - dragStartRef.current);
  };

  const finishDrag = () => {
    if (!isDraggingRef.current) return;
    isDraggingRef.current = false;
    if (dragOffsetX < -42) {
      goNext();
    } else if (dragOffsetX > 42) {
      goPrev();
    }
    dragStartRef.current = null;
    setDragOffsetX(0);
  };

  const getSignedOffset = (index: number) => {
    let diff = index - activeIndex;
    const half = Math.floor(count / 2);
    if (diff > half) diff -= count;
    if (diff < -half) diff += count;
    return diff;
  };

  return (
    <div className="relative flex flex-col items-center">
      {/* Top Carousel Telemetry Row */}
      <div className="mb-3 flex w-full max-w-xl items-center justify-between gap-2 px-2 lg:pr-12">
        <div
          className={cn(
            "flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.16em]",
            isLight ? "text-[#14532d]" : "text-[#86efac]",
          )}
        >
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#ef4444] shadow-[0_0_8px_#ef4444]" />
          <span>Interactive 3D Card Showcase</span>
        </div>
        <button
          type="button"
          onClick={() => setAutoPlay((p) => !p)}
          className={cn(
            "inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-medium transition-colors",
            isLight
              ? "border-[#14532d]/20 bg-white/90 text-[#081f14] hover:border-[#b91c1c]/50"
              : "border-white/15 bg-[#0a2417]/88 text-emerald-50 hover:border-[#ef4444]/55 hover:text-white",
          )}
        >
          {autoPlay ? (
            <>
              <Pause
                className={cn(
                  "h-3 w-3",
                  isLight ? "text-[#b91c1c]" : "text-[#ffdd76]",
                )}
              />
              <span>Pause motion</span>
            </>
          ) : (
            <>
              <Play
                className={cn(
                  "h-3 w-3",
                  isLight ? "text-[#15803d]" : "text-[#4ade80]",
                )}
              />
              <span>Auto-rotate</span>
            </>
          )}
        </button>
      </div>

      {/* 3D Perspective Stage */}
      <div
        role="region"
        aria-roledescription="carousel"
        aria-label="Featured AI greeting card samples"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="perspective-1400 relative h-[410px] sm:h-[455px] w-full max-w-[660px] select-none touch-pan-y cursor-grab active:cursor-grabbing"
      >
        {/* Subtle luminous pedestal glow behind center card */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-64 w-64 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(circle,rgba(220,38,38,0.28)_0%,rgba(34,197,94,0.18)_48%,transparent_75%)] blur-2xl"
        />

        <div className="preserve-3d relative h-full w-full flex items-center justify-center">
          {slides.map((slide, index) => {
            const offset = getSignedOffset(index);
            const absOffset = Math.abs(offset);
            const isCenter = offset === 0;
            const isVisible = absOffset <= 2;

            // Smooth drag-reactive orbital transform
            const dragNudge = isDraggingRef.current ? dragOffsetX * 0.25 : 0;
            const translateX = offset * 150 + dragNudge;
            const translateZ = isCenter ? 70 : absOffset === 1 ? -45 : -145;
            const rotateY = offset * -24 + dragNudge * 0.05;
            const scale = isCenter ? 1 : absOffset === 1 ? 0.84 : 0.7;
            const opacity = !isVisible ? 0 : isCenter ? 1 : absOffset === 1 ? 0.78 : 0.36;
            const zIndex = 30 - absOffset * 8;

            return (
              <div
                key={slide.id}
                onClick={() => {
                  if (!isCenter) setActiveIndex(index);
                }}
                style={{
                  transform: `translate3d(${translateX}px, 0, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`,
                  opacity,
                  zIndex,
                  pointerEvents: isVisible ? "auto" : "none",
                }}
                className={cn(
                  "absolute w-[250px] sm:w-[285px] aspect-[3/4] rounded-[24px] overflow-hidden transition-all duration-500 ease-out",
                  isCenter
                    ? "ring-2 ring-[#f3c96c]/85 shadow-[0_28px_70px_rgba(0,0,0,0.68),0_0_38px_rgba(220,38,38,0.28)]"
                    : "ring-1 ring-white/15 shadow-[0_18px_40px_rgba(0,0,0,0.5)] hover:ring-[#ef4444]/60",
                )}
              >
                <img
                  src={resolveMediaUrl(slide.coverImage)}
                  alt={`${slide.name} — ${getOccasionLabel(slide.occasion)}`}
                  draggable={false}
                  className="h-full w-full object-cover"
                />

                {/* Editorial vignette & foil hairline */}
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04120c]/92 via-[#04120c]/25 to-[#04120c]/35" />
                <div className="pointer-events-none absolute inset-3 rounded-[16px] border border-[#f3c96c]/35" />

                {/* Top occasion chip */}
                <div className="absolute left-4 right-4 top-4 flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[#f3c96c]/45 bg-[#04120c]/80 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[#ffdd76] backdrop-blur-md">
                    {getOccasionLabel(slide.occasion)}
                  </span>
                  <span className="rounded-full border border-[#ef4444]/45 bg-[#7f1d1d]/80 px-2 py-0.5 font-mono-tech text-[10px] text-[#fecaca] backdrop-blur-md">
                    0{index + 1}
                  </span>
                </div>

                {/* Bottom Card Title & Format */}
                <div className="absolute inset-x-4 bottom-4 text-left">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#86efac]">
                    {slide.formatBadge}
                  </p>
                  <h3 className="mt-1 font-display text-2xl font-semibold leading-tight text-white">
                    {slide.defaultTitle}
                  </h3>
                  <p className="mt-1 text-[11px] text-slate-200/85 line-clamp-1">
                    {slide.defaultSubtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Controls & Instant Actions for Active Card */}
      <div
        className={cn(
          "mt-3 w-full max-w-xl rounded-2xl border p-3.5 backdrop-blur-xl shadow-2xl transition-colors",
          isLight
            ? "border-[#14532d]/18 bg-white/94 text-[#081f14] shadow-[#081f14]/12"
            : "border-white/12 bg-[#0a2417]/88 text-white",
        )}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={goPrev}
                aria-label="Previous card sample"
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
                  isLight
                    ? "border-[#14532d]/20 bg-[#f2faf4] text-[#14532d] hover:border-[#b91c1c] hover:text-[#b91c1c]"
                    : "border-white/15 bg-white/5 text-emerald-100 hover:border-[#ef4444]/60 hover:text-[#fca5a5]",
                )}
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                aria-label="Next card sample"
                className={cn(
                  "flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
                  isLight
                    ? "border-[#14532d]/20 bg-[#f2faf4] text-[#14532d] hover:border-[#b91c1c] hover:text-[#b91c1c]"
                    : "border-white/15 bg-white/5 text-emerald-100 hover:border-[#ef4444]/60 hover:text-[#fca5a5]",
                )}
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
            <div className="min-w-0">
              <div
                className={cn(
                  "truncate text-xs font-semibold",
                  isLight ? "text-[#081f14]" : "text-white",
                )}
              >
                {activeSlide.name}
              </div>
              <div
                className={cn(
                  "flex items-center gap-1.5 text-[11px]",
                  isLight ? "text-[#2b4236]" : "text-emerald-100/80",
                )}
              >
                <Music
                  className={cn(
                    "h-3 w-3",
                    isLight ? "text-[#15803d]" : "text-[#4ade80]",
                  )}
                />
                <span className="truncate">{activeMusic.title}</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onPreviewTemplate(activeSlide)}
              className={cn(
                "flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg border px-3 py-2 text-xs font-semibold transition-colors",
                isLight
                  ? "border-[#14532d]/30 bg-[#e8f5ec] text-[#14532d] hover:bg-[#14532d] hover:text-white"
                  : "border-[#4ade80]/40 bg-[#16a34a]/16 text-[#86efac] hover:bg-[#16a34a]/26 hover:text-white",
              )}
            >
              <Eye className="h-3.5 w-3.5" />
              Live Preview
            </button>
            <button
              type="button"
              onClick={() => onCustomizeTemplate(activeSlide)}
              className="flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 rounded-lg bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#b91c1c] px-3.5 py-2 text-xs font-bold text-white shadow-[0_0_18px_rgba(220,38,38,0.34)] transition-all hover:brightness-110"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#ffdd76]" />
              Customize This Card
            </button>
          </div>
        </div>

        {/* Interactive Dot Strip + Drag Hint */}
        <div
          className={cn(
            "mt-3 flex items-center justify-between border-t pt-2.5",
            isLight ? "border-[#14532d]/12" : "border-white/10",
          )}
        >
          <div className="flex items-center gap-1.5">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActiveIndex(idx)}
                aria-label={`Select ${s.name}`}
                className={cn(
                  "h-1.5 rounded-full transition-all",
                  idx === activeIndex
                    ? "w-6 bg-[#dc2626]"
                    : isLight
                      ? "w-1.5 bg-[#14532d]/30 hover:bg-[#b91c1c]"
                      : "w-1.5 bg-emerald-200/35 hover:bg-[#f3c96c]",
                )}
              />
            ))}
          </div>
          <span
            className={cn(
              "text-[10px] font-medium tracking-wide",
              isLight ? "text-[#2b4236]/80" : "text-emerald-100/60",
            )}
          >
            Drag or swipe cards to explore
          </span>
        </div>
      </div>
    </div>
  );
}
