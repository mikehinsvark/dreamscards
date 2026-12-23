import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Film,
  FlipHorizontal2,
  Music,
  Pause,
  Play,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  type AmbientEffectId,
  type BorderStyleId,
  BRAND_ICON_URL,
  type CardFormatId,
  type CustomMusicTrack,
  type FontStyleId,
  getFormatLabel,
  getMusicTrackById,
  getOccasionLabel,
  getThemeById,
  isCustomMusicMediaItem,
  type MusicTrackId,
  type ThemeId,
} from "@shared/catalog";
import { AmbientParticles } from "./AmbientParticles";
import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "@/lib/runtimeUrls";
import { refreshCustomMusicTrackUrl } from "@/lib/musicSearch";
import type { Rep } from "../../../drizzle/schema";

export interface PlayableMediaItem {
  id?: string | number;
  mediaType: "image" | "video";
  storageKey?: string | null;
  mimeType?: string | null;
  url: string;
  caption?: string | null;
}

/**
 * Render plain-text greeting messages with clickable https:// links preserved cleanly.
 */
function renderRichMessage(message: string, accentColor: string) {
  const urlRegex = /(https?:\/\/[^\s<>()]+)/g;
  const parts = message.split(urlRegex);
  return parts.map((part, idx) => {
    if (/^https?:\/\//i.test(part)) {
      const cleanUrl = part.replace(/[.,;!?]+$/, "");
      const trailing = part.slice(cleanUrl.length);
      return (
        <React.Fragment key={idx}>
          <a
            href={cleanUrl}
            target="_blank"
            rel="noreferrer"
            style={{ color: accentColor }}
            className="font-semibold underline underline-offset-2 break-all hover:opacity-85"
          >
            {cleanUrl}
          </a>
          {trailing}
        </React.Fragment>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export interface PlayableCardData {
  slug?: string;
  occasion: string;
  cardFormat: CardFormatId;
  title: string;
  subtitle?: string | null;
  recipientName: string;
  senderName: string;
  message: string;
  themeId: ThemeId;
  fontStyle: FontStyleId;
  borderStyle: BorderStyleId;
  ambientEffect: AmbientEffectId;
  musicTrackId: MusicTrackId;
  customMusic?: CustomMusicTrack | null;
  media: PlayableMediaItem[];
  repCode?: string | null;
  repProfile?: Rep | null;
}

interface CardExperiencePlayerProps {
  card: PlayableCardData;
  mode: "embedded" | "modal" | "fullscreen";
  onClose?: () => void;
  onViralBuildClick?: () => void;
  onCustomizeClick?: () => void;
  autoStartAudio?: boolean;
}

export function CardExperiencePlayer({
  card,
  mode,
  onClose,
  onViralBuildClick,
  onCustomizeClick,
  autoStartAudio = false,
}: CardExperiencePlayerProps) {
  const theme = useMemo(() => getThemeById(card.themeId), [card.themeId]);
  const [audioSrcOverride, setAudioSrcOverride] = useState<string | null>(null);
  const refreshedTrackIdRef = useRef<string | null>(null);

  const musicTrack = useMemo(() => {
    if (card.customMusic?.url) {
      return {
        title: card.customMusic.title,
        artist: card.customMusic.artist || null,
        url: card.customMusic.url,
        artworkUrl: card.customMusic.artworkUrl ?? null,
        externalTrackId: card.customMusic.externalTrackId ?? null,
      };
    }
    const builtIn = getMusicTrackById(card.musicTrackId);
    return {
      title: builtIn.title,
      artist: null as string | null,
      url: builtIn.url,
      artworkUrl: null as string | null,
      externalTrackId: null as string | null,
    };
  }, [card.customMusic, card.musicTrackId]);

  const activeAudioUrl = audioSrcOverride ?? musicTrack.url;
  const musicDisplayLabel = musicTrack.artist
    ? `${musicTrack.title} — ${musicTrack.artist}`
    : musicTrack.title;

  useEffect(() => {
    setAudioSrcOverride(null);
    refreshedTrackIdRef.current = null;
  }, [musicTrack.url]);

  const slides = useMemo<PlayableMediaItem[]>(() => {
    const visualOnly = card.media.filter((item) => !isCustomMusicMediaItem(item));
    return visualOnly.length > 0
      ? visualOnly
        : [
            {
              mediaType: "image",
              url: "/manus-storage/public/async-images/DDk2GKb0K8pv2RRMFHgjoY/image-1.webp",
              caption: card.subtitle || card.title,
            },
          ];
  }, [card.media, card.subtitle, card.title]);

  const [viewStyle, setViewStyle] = useState<"slideshow" | "two-sided">(
    card.cardFormat === "cinematic-slideshow" ? "slideshow" : "two-sided",
  );
  const [isFlipped, setIsFlipped] = useState(false);
  const [slideIndex, setSlideIndex] = useState(0);
  const [isPlayingSlideshow, setIsPlayingSlideshow] = useState(true);

  // Audio states with iPhone-friendly tap-to-play handling
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [volume, setVolume] = useState(0.65);
  const [needsAudioTapBanner, setNeedsAudioTapBanner] = useState(false);

  // Touch swipe tracking
  const swipeStartRef = useRef<number | null>(null);

  // Keep viewStyle synchronized when previewing different formats in the Studio
  useEffect(() => {
    setViewStyle(
      card.cardFormat === "cinematic-slideshow" ? "slideshow" : "two-sided",
    );
    setIsFlipped(false);
  }, [card.cardFormat]);

  // Clamp slide index if user removes slides in Studio
  useEffect(() => {
    if (slideIndex >= slides.length) {
      setSlideIndex(0);
    }
  }, [slides.length, slideIndex]);

  const currentSlide = slides[slideIndex] ?? slides[0];

  const nextSlide = useCallback(() => {
    setSlideIndex((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  // Automatic image slideshow timer (videos advance on onEnded)
  useEffect(() => {
    if (!isPlayingSlideshow || slides.length <= 1) return;
    if (viewStyle === "two-sided" && isFlipped) return;
    if (currentSlide?.mediaType === "video") return;

    const timer = window.setInterval(nextSlide, 5200);
    return () => window.clearInterval(timer);
  }, [
    isPlayingSlideshow,
    slides.length,
    viewStyle,
    isFlipped,
    currentSlide?.mediaType,
    nextSlide,
  ]);

  // Audio playback lifecycle (autoplay attempt + graceful iOS tap-to-play banner)
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = isMuted ? 0 : volume;
    if (!activeAudioUrl) {
      audio.pause();
      setIsAudioPlaying(false);
      setNeedsAudioTapBanner(false);
      return;
    }

    if (autoStartAudio && mode !== "embedded") {
      audio
        .play()
        .then(() => {
          setIsAudioPlaying(true);
          setNeedsAudioTapBanner(false);
        })
        .catch(() => {
          setIsAudioPlaying(false);
          setNeedsAudioTapBanner(true);
        });
    } else if (mode === "embedded") {
      setNeedsAudioTapBanner(false);
    }
  }, [activeAudioUrl, autoStartAudio, mode]);

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = isMuted ? 0 : volume;
    }
  }, [volume, isMuted]);

  const toggleAudio = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !activeAudioUrl) return;
    if (audio.paused) {
      audio
        .play()
        .then(() => {
          setIsAudioPlaying(true);
          setNeedsAudioTapBanner(false);
        })
        .catch(() => {
          setNeedsAudioTapBanner(true);
        });
    } else {
      audio.pause();
      setIsAudioPlaying(false);
    }
  }, [activeAudioUrl]);

  const handleAudioError = useCallback(() => {
    const extId = musicTrack.externalTrackId;
    if (!extId || refreshedTrackIdRef.current === extId) return;
    refreshedTrackIdRef.current = extId;
    void refreshCustomMusicTrackUrl(extId).then((freshUrl) => {
      if (freshUrl && freshUrl !== activeAudioUrl) {
        setAudioSrcOverride(freshUrl);
      }
    });
  }, [musicTrack.externalTrackId, activeAudioUrl]);

  // Keyboard shortcuts for fullscreen & modal playback
  useEffect(() => {
    if (mode === "embedded") return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && onClose) onClose();
      if (e.key === "ArrowRight") nextSlide();
      if (e.key === "ArrowLeft") prevSlide();
      if (e.key === "f" || e.key === "F") {
        setViewStyle("two-sided");
        setIsFlipped((v) => !v);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mode, onClose, nextSlide, prevSlide]);

  const titleFontClass =
    card.fontStyle === "modern-sans"
      ? "font-sans font-extrabold tracking-tight"
      : card.fontStyle === "classic-script"
        ? "font-display italic font-semibold"
        : "font-display font-bold";

  const frameBorderClass =
    card.borderStyle === "luminous-cyan"
      ? "ring-2 ring-[#ef4444]/80 shadow-[0_0_32px_rgba(220,38,38,0.3)]"
      : card.borderStyle === "double-heirloom"
        ? "ring-2 ring-[#f3c96c]/80 outline outline-1 outline-offset-4 outline-[#f3c96c]/45"
        : card.borderStyle === "minimal-hairline"
          ? "ring-1 ring-white/25"
          : "ring-2 ring-[#f3c96c]/75 shadow-[0_0_30px_rgba(243,201,108,0.22)]";

  const innerFrameColor =
    card.borderStyle === "luminous-cyan"
      ? "border-[#ef4444]/45"
      : card.borderStyle === "minimal-hairline"
        ? "border-white/15"
        : "border-[#f3c96c]/40";

  const handleTouchStart = (e: React.TouchEvent) => {
    swipeStartRef.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (swipeStartRef.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? swipeStartRef.current;
    const delta = endX - swipeStartRef.current;
    swipeStartRef.current = null;
    if (delta < -40) nextSlide();
    if (delta > 40) prevSlide();
  };

  const isFullscreen = mode === "fullscreen";
  const isModal = mode === "modal";

  const content = (
    <div
      style={{ background: theme.bgGradient, color: theme.textColor }}
      className={cn(
        "relative flex flex-col overflow-hidden",
        isFullscreen && "min-h-[100dvh] w-full",
        isModal &&
          "relative w-full max-w-5xl max-h-[92vh] rounded-3xl border border-white/15 shadow-[0_32px_90px_rgba(0,0,0,0.75)]",
        mode === "embedded" &&
          "w-full rounded-2xl border border-white/15 shadow-2xl",
      )}
    >
      {/* Audio element */}
      {activeAudioUrl && (
        <audio
          ref={audioRef}
          src={resolveMediaUrl(activeAudioUrl)}
          loop
          preload="metadata"
          playsInline
          onError={handleAudioError}
        />
      )}

      {/* Ambient motion particles */}
      <AmbientParticles
        effect={card.ambientEffect}
        density={isFullscreen ? "full" : "subtle"}
      />

      {/* Top Controls Header */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-b border-white/12 bg-black/20 px-4 py-2.5 backdrop-blur-md">
        <div className="flex items-center gap-2">
          <span
            style={{
              backgroundColor: theme.badgeBg,
              color: theme.accentColor,
            }}
            className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.14em]"
          >
            {getOccasionLabel(card.occasion)}
          </span>
          <span className="hidden sm:inline text-[11px] opacity-80">
            {getFormatLabel(card.cardFormat)}
          </span>
        </div>

        {/* Mode Toggle + Music Controls */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="flex rounded-full border border-white/15 bg-black/25 p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => {
                setViewStyle("two-sided");
                setIsFlipped(false);
              }}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition-colors",
                viewStyle === "two-sided"
                  ? "bg-white/20 text-white"
                  : "text-white/70 hover:text-white",
              )}
            >
              <FlipHorizontal2 className="h-3 w-3" />
              <span>Two-Sided</span>
            </button>
            <button
              type="button"
              onClick={() => setViewStyle("slideshow")}
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-medium transition-colors",
                viewStyle === "slideshow"
                  ? "bg-white/20 text-white"
                  : "text-white/70 hover:text-white",
              )}
            >
              <Film className="h-3 w-3" />
              <span>Slideshow</span>
            </button>
          </div>

          {activeAudioUrl && (
            <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/25 px-2 py-1">
              <button
                type="button"
                onClick={toggleAudio}
                aria-label={isAudioPlaying ? "Pause music" : "Play music"}
                className="inline-flex items-center gap-1.5 text-[11px] font-medium text-white hover:text-[#ffdd76]"
              >
                {musicTrack.artworkUrl && (
                  <img
                    src={musicTrack.artworkUrl}
                    alt=""
                    className="h-4 w-4 rounded-full object-cover border border-white/25"
                  />
                )}
                {isAudioPlaying ? (
                  <Pause className="h-3 w-3 text-[#4ade80]" />
                ) : (
                  <Play className="h-3 w-3 text-[#ffdd76]" />
                )}
                <span className="hidden md:inline max-w-[175px] truncate">
                  {musicDisplayLabel}
                </span>
              </button>
              <button
                type="button"
                onClick={() => setIsMuted((m) => !m)}
                aria-label={isMuted ? "Unmute music" : "Mute music"}
                className="ml-1 text-white/75 hover:text-white"
              >
                {isMuted ? (
                  <VolumeX className="h-3.5 w-3.5" />
                ) : (
                  <Volume2 className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          )}

          {isModal && onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close card preview"
              className="flex h-7 w-7 items-center justify-center rounded-full border border-white/20 bg-black/40 text-white hover:bg-white/15"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* iPhone-Friendly Tap-to-Play Audio Banner when mobile browser blocks autoplay */}
      {(needsAudioTapBanner || (!isAudioPlaying && mode === "fullscreen")) &&
        activeAudioUrl && (
        <div className="relative z-20 flex items-center justify-center px-4 pt-3">
          <button
            type="button"
            onClick={toggleAudio}
            className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#ffdd76]/70 bg-gradient-to-r from-[#0a2417]/95 via-[#14532d]/90 to-[#0a2417]/95 px-5 py-2 text-xs sm:text-sm font-semibold text-[#ffdd76] shadow-[0_0_28px_rgba(243,201,108,0.28)] backdrop-blur-xl transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            {musicTrack.artworkUrl ? (
              <img
                src={musicTrack.artworkUrl}
                alt=""
                className="h-5 w-5 shrink-0 rounded-full object-cover border border-[#ffdd76]/50"
              />
            ) : (
              <Music className="h-4 w-4 shrink-0 animate-pulse text-[#4ade80]" />
            )}
            <span className="truncate">
              Tap to Play Music · {musicDisplayLabel}
            </span>
          </button>
        </div>
      )}

      {/* Main Card Experience Body */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={cn(
          "relative z-10 flex flex-1 flex-col items-center justify-center",
          isFullscreen ? "px-4 py-3 sm:px-8 sm:py-4" : "p-4 sm:p-6",
        )}
      >
        {viewStyle === "slideshow" ? (
          /* ================= FULL-SCREEN CINEMATIC SLIDESHOW ================= */
          <div className="w-full max-w-4xl space-y-3.5">
            {/* Clean Editorial Title Header above the photo so faces are never covered */}
            <div className="flex flex-wrap items-end justify-between gap-2 px-1 text-left">
              <div className="min-w-0">
                <p
                  style={{ color: theme.accentColor }}
                  className="text-[11px] font-semibold uppercase tracking-[0.18em]"
                >
                  For {card.recipientName}
                </p>
                <h1
                  className={cn(
                    "mt-0.5 text-2xl sm:text-3xl md:text-4xl leading-tight",
                    titleFontClass,
                  )}
                >
                  {card.title}
                </h1>
                {card.subtitle && (
                  <p className="mt-0.5 text-xs sm:text-sm opacity-80">
                    {card.subtitle}
                  </p>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {slides.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setIsPlayingSlideshow((p) => !p)}
                    className="inline-flex items-center gap-1 rounded-full border border-current/20 bg-black/20 px-3 py-1 text-[11px] font-semibold opacity-90 hover:opacity-100 backdrop-blur-sm"
                  >
                    {isPlayingSlideshow ? (
                      <>
                        <Pause className="h-3 w-3" /> Pause
                      </>
                    ) : (
                      <>
                        <Play className="h-3 w-3" /> Auto-play
                      </>
                    )}
                  </button>
                )}
                <span className="rounded-full border border-current/15 bg-black/20 px-2.5 py-1 font-mono-tech text-[11px] opacity-85">
                  {slideIndex + 1} / {slides.length}
                </span>
              </div>
            </div>

            {/* Progress segments */}
            {slides.length > 1 && (
              <div className="flex items-center gap-1 px-1">
                {slides.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    aria-label={`Slide ${idx + 1}`}
                    onClick={() => setSlideIndex(idx)}
                    className="h-1 flex-1 overflow-hidden rounded-full bg-white/20"
                  >
                    <span
                      className={cn(
                        "block h-full rounded-full transition-all duration-300",
                        idx === slideIndex
                          ? "w-full bg-[#ffdd76]"
                          : idx < slideIndex
                            ? "w-full bg-[#ef4444]/85"
                            : "w-0",
                      )}
                    />
                  </button>
                ))}
              </div>
            )}

            {/* Clean Uncropped Photo / Video Stage with Soft Ambient Blur Fill */}
            <div
              className={cn(
                "relative overflow-hidden rounded-2xl bg-[#04120c]/75",
                frameBorderClass,
                isFullscreen
                  ? "h-[54dvh] min-h-[340px] max-h-[620px] w-full"
                  : "aspect-[4/3] w-full",
              )}
            >
              {currentSlide.mediaType === "video" ? (
                <video
                  key={currentSlide.url}
                  src={resolveMediaUrl(currentSlide.url)}
                  autoPlay
                  playsInline
                  muted={isAudioPlaying}
                  controls
                  onEnded={nextSlide}
                  className="relative z-[1] h-full w-full object-contain"
                />
              ) : (
                <>
                  {/* Ambient blurred background keeps frame rich & edge-to-edge */}
                  <img
                    key={`bg-${currentSlide.url}`}
                    src={resolveMediaUrl(currentSlide.url)}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-45 blur-2xl brightness-75 transition-opacity duration-700"
                  />
                  {/* Full uncropped foreground photo — every face stays 100% visible */}
                  <img
                    key={currentSlide.url}
                    src={resolveMediaUrl(currentSlide.url)}
                    alt={currentSlide.caption || card.title}
                    className="relative z-[1] h-full w-full object-contain p-2 sm:p-3 drop-shadow-[0_14px_38px_rgba(0,0,0,0.65)] transition-opacity duration-500"
                  />
                </>
              )}

              {/* Subtle Editorial Frame Border */}
              <div
                className={cn(
                  "pointer-events-none absolute inset-2.5 z-[2] rounded-xl border",
                  innerFrameColor,
                )}
              />

              {/* Only show a compact caption pill if this specific slide has a caption */}
              {currentSlide.caption && (
                <div className="pointer-events-none absolute inset-x-4 bottom-4 z-[3] flex justify-center">
                  <p className="rounded-full border border-white/15 bg-[#04120c]/80 px-4 py-1 text-xs sm:text-sm font-medium text-white backdrop-blur-md">
                    {currentSlide.caption}
                  </p>
                </div>
              )}

              {/* Prev / Next Arrows */}
              {slides.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous slide"
                    className="absolute left-3 top-1/2 z-[4] -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#04120c]/75 text-white backdrop-blur-md transition-colors hover:border-[#ffdd76]"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next slide"
                    className="absolute right-3 top-1/2 z-[4] -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-[#04120c]/75 text-white backdrop-blur-md transition-colors hover:border-[#ffdd76]"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </div>

            {/* Compact Photo Filmstrip for effortless browsing across all photos */}
            {slides.length > 1 && mode !== "embedded" && (
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 px-0.5">
                {slides.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`View photo ${idx + 1}`}
                    className={cn(
                      "relative h-12 w-12 sm:h-14 sm:w-14 shrink-0 overflow-hidden rounded-lg border transition-all",
                      idx === slideIndex
                        ? "border-[#ffdd76] ring-2 ring-[#ffdd76]/60 opacity-100 scale-[1.03]"
                        : "border-white/20 opacity-55 hover:opacity-90",
                    )}
                  >
                    {item.mediaType === "video" ? (
                      <div className="flex h-full w-full items-center justify-center bg-black/70 text-white">
                        <Play className="h-4 w-4 text-[#ffdd76]" />
                      </div>
                    ) : (
                      <img
                        src={resolveMediaUrl(item.url)}
                        alt={item.caption || `Photo ${idx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    )}
                  </button>
                ))}
              </div>
            )}

            {/* Greeting Letter Card beneath slideshow */}
            <div
              style={{ backgroundColor: theme.surfaceBg }}
              className="rounded-2xl border border-white/15 p-4 sm:p-5 backdrop-blur-md"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-current/10">
                <span
                  style={{ color: theme.accentColor }}
                  className="text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  Personal Message
                </span>
                <span className="font-mono-tech text-[11px] opacity-75">
                  {slides.length} {slides.length === 1 ? "memory" : "memories"}
                </span>
              </div>
              <p className="mt-3 text-sm sm:text-base leading-relaxed whitespace-pre-line">
                {renderRichMessage(card.message, theme.accentColor)}
              </p>
              <p
                style={{ color: theme.accentColor }}
                className="mt-3 font-display italic text-lg font-semibold"
              >
                — {card.senderName}
              </p>
            </div>
          </div>
        ) : (
          /* ================= TWO-SIDED KEEPSAKE / LUXURY FOIL CARD ================= */
          <div className="w-full max-w-3xl flex flex-col items-center">
            <div
              style={
                isFullscreen
                  ? {
                      width:
                        "min(400px, 88vw, max(275px, calc((100dvh - 285px) * 0.75)))",
                    }
                  : undefined
              }
              className={cn(
                "perspective-1400 w-full",
                !isFullscreen && "max-w-[400px]",
              )}
            >
              <div
                style={{
                  transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                }}
                className="preserve-3d relative aspect-[3/4] w-full transition-transform duration-700 ease-out"
              >
                {/* FRONT COVER */}
                <div
                  className={cn(
                    "backface-hidden absolute inset-0 overflow-hidden rounded-[24px]",
                    frameBorderClass,
                  )}
                >
                  {currentSlide.mediaType === "video" ? (
                    <video
                      src={resolveMediaUrl(currentSlide.url)}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <img
                      src={resolveMediaUrl(currentSlide.url)}
                      alt={card.title}
                      className="animate-ken-burns h-full w-full object-cover"
                    />
                  )}

                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#04120c]/92 via-[#04120c]/22 to-[#04120c]/32" />
                  <div
                    className={cn(
                      "pointer-events-none absolute inset-3.5 rounded-[18px] border",
                      innerFrameColor,
                    )}
                  />

                  <div className="absolute inset-x-6 top-6 flex items-center justify-between">
                    <span className="rounded-full border border-[#f3c96c]/45 bg-[#04120c]/80 px-3 py-0.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#ffdd76] backdrop-blur-md">
                      {getOccasionLabel(card.occasion)}
                    </span>
                    {slides.length > 1 && (
                      <span className="rounded-full border border-[#ef4444]/40 bg-[#7f1d1d]/80 px-2.5 py-0.5 font-mono-tech text-[10px] text-[#fecaca] backdrop-blur-md">
                        {slideIndex + 1} / {slides.length}
                      </span>
                    )}
                  </div>

                  <div className="absolute inset-x-6 bottom-6 text-left">
                    <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#86efac]">
                      For {card.recipientName}
                    </p>
                    <h1
                      className={cn(
                        "mt-1 text-3xl sm:text-4xl leading-tight text-white",
                        titleFontClass,
                      )}
                    >
                      {card.title}
                    </h1>
                    {card.subtitle && (
                      <p className="mt-1.5 text-xs sm:text-sm text-slate-200/90">
                        {card.subtitle}
                      </p>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsFlipped(true)}
                      className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#f3c96c] to-[#ffdd76] px-4 py-2 text-xs font-bold text-[#04120c] shadow-lg transition-transform hover:scale-[1.02]"
                    >
                      <FlipHorizontal2 className="h-3.5 w-3.5" />
                      Open Inside Message
                    </button>
                  </div>
                </div>

                {/* INSIDE / BACK KEEPSAKE LETTER */}
                <div
                  style={{
                    transform: "rotateY(180deg)",
                    backgroundColor: theme.surfaceBg,
                    color: theme.textColor,
                  }}
                  className={cn(
                    "backface-hidden absolute inset-0 flex flex-col overflow-hidden rounded-[24px]",
                    frameBorderClass,
                  )}
                >
                  <div
                    className={cn(
                      "pointer-events-none absolute inset-2.5 z-20 rounded-[18px] border",
                      innerFrameColor,
                    )}
                  />

                  <div className="relative z-10 flex flex-1 flex-col justify-between overflow-y-auto p-6 sm:p-7">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        style={{ color: theme.accentColor }}
                        className="text-[10px] font-bold uppercase tracking-[0.18em]"
                      >
                        {getOccasionLabel(card.occasion)}
                      </span>
                      <button
                        type="button"
                        onClick={() => setIsFlipped(false)}
                        className="inline-flex items-center gap-1 rounded-full border border-current/20 px-2.5 py-1 text-[11px] font-semibold opacity-85 hover:opacity-100"
                      >
                        <FlipHorizontal2 className="h-3 w-3" />
                        Front Cover
                      </button>
                    </div>

                    <h2
                      className={cn(
                        "mt-4 text-2xl sm:text-3xl leading-snug",
                        titleFontClass,
                      )}
                    >
                      {card.recipientName},
                    </h2>

                    <p
                      style={{ color: theme.textColor }}
                      className={cn(
                        "mt-3.5 leading-relaxed whitespace-pre-line opacity-95",
                        card.message.length > 520
                          ? "text-[12.5px] sm:text-[13px]"
                          : "text-sm sm:text-[15px]",
                      )}
                    >
                      {renderRichMessage(card.message, theme.accentColor)}
                    </p>

                    <p
                      style={{ color: theme.accentColor }}
                      className="mt-5 font-display italic text-xl font-semibold"
                    >
                      — {card.senderName}
                    </p>
                  </div>

                  {/* Inside Keepsake Photo/Video Thumbnail Strip */}
                  {slides.length > 0 && (
                    <div className="relative z-10 mt-5 border-t border-current/15 pt-4">
                      <div className="mb-2 flex items-center justify-between text-[10px] font-semibold uppercase tracking-[0.15em] opacity-75">
                        <span>Memory Gallery ({slides.length})</span>
                        <button
                          type="button"
                          onClick={() => setViewStyle("slideshow")}
                          className="underline hover:opacity-100"
                        >
                          Watch Slideshow →
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {slides.slice(0, 3).map((item, idx) => (
                          <button
                            key={idx}
                            type="button"
                            onClick={() => {
                              setSlideIndex(idx);
                              setViewStyle("slideshow");
                            }}
                            className="relative aspect-square overflow-hidden rounded-lg border border-current/20"
                          >
                            {item.mediaType === "video" ? (
                              <div className="flex h-full w-full items-center justify-center bg-black/60 text-white">
                                <Play className="h-4 w-4 text-[#f87171]" />
                              </div>
                            ) : (
                              <img
                                src={resolveMediaUrl(item.url)}
                                alt={item.caption || `Memory ${idx + 1}`}
                                className="h-full w-full object-cover"
                              />
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                  </div>
                </div>
              </div>
            </div>

            {/* Quick Flip & Slide Controls beneath Two-Sided Card */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => setIsFlipped((f) => !f)}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-4 py-1.5 text-xs font-semibold text-white backdrop-blur-md hover:border-[#ffdd76]/60"
              >
                <FlipHorizontal2 className="h-3.5 w-3.5 text-[#ffdd76]" />
                {isFlipped ? "View Front Cover" : "Flip to Inside Message"}
              </button>

              {slides.length > 1 && (
                <div className="flex items-center gap-1 rounded-full border border-white/15 bg-black/25 px-2 py-1">
                  <button
                    type="button"
                    onClick={prevSlide}
                    aria-label="Previous photo"
                    className="p-1 text-white/80 hover:text-[#ffdd76]"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  <span className="font-mono-tech text-[11px] text-white/90 px-1">
                    {slideIndex + 1}/{slides.length}
                  </span>
                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next photo"
                    className="p-1 text-white/80 hover:text-[#ffdd76]"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}

              {isModal && onCustomizeClick && (
                <button
                  type="button"
                  onClick={onCustomizeClick}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#dc2626] to-[#b91c1c] px-4 py-1.5 text-xs font-bold text-white"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#ffdd76]" />
                  Load into Builder Studio
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* MANDATORY VIRAL LOOP FOOTER BAR (Recipient -> Pre-Attributed Builder) */}
      {(isFullscreen || isModal) && (
        <div className="relative z-20 border-t border-white/15 bg-[#04120c]/94 px-4 py-3.5 backdrop-blur-xl">
          <div className="mx-auto flex max-w-5xl flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 text-center sm:text-left">
              <img
                src={resolveMediaUrl(BRAND_ICON_URL)}
                alt="Dreams AI Cards"
                className="h-8 w-8 rounded-lg border border-[#f3c96c]/40 object-cover"
              />
              <div>
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-1.5 text-xs font-semibold text-white">
                  <span>Delivered with Dreams AI Cards</span>
                  {card.repCode && (
                    <span className="rounded-full border border-[#4ade80]/40 bg-[#16a34a]/20 px-2 py-0.5 font-mono-tech text-[10px] text-[#86efac]">
                      ◈ REP {card.repCode}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-emerald-100/75">
                  {card.repProfile?.name ? (
                    <>
                      Shared via{" "}
                      <span className="text-[#ffdd76] font-medium">
                        {card.repProfile.name}
                      </span>
                      {card.repProfile.contactUrl && (
                        <>
                          {" · "}
                          <a
                            href={card.repProfile.contactUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-0.5 text-[#fca5a5] underline-offset-2 hover:underline"
                          >
                            Visit Partner Site
                            <ExternalLink className="h-2.5 w-2.5" />
                          </a>
                        </>
                      )}
                    </>
                  ) : (
                    "Loved this card? Send a free AI photo, video & music card of your own in 60 seconds."
                  )}
                </p>
              </div>
            </div>

            {onViralBuildClick && (
              <button
                type="button"
                onClick={onViralBuildClick}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#b91c1c] px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-[0_0_24px_rgba(220,38,38,0.42)] ring-1 ring-[#ffdd76]/45 transition-all hover:brightness-110 active:scale-[0.98]"
              >
                <Sparkles className="h-4 w-4 text-[#ffdd76]" />
                <span>Send a Free Card</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Live preview of ${card.title}`}
        onClick={(e) => {
          if (e.target === e.currentTarget && onClose) onClose();
        }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-[#04120c]/84 p-3 sm:p-6 backdrop-blur-md"
      >
        {content}
      </div>
    );
  }

  return content;
}
