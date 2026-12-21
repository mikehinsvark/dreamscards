import React, { useState } from "react";
import { ArrowUpRight, Eye, Music, Pause, Play, Sparkles } from "lucide-react";
import {
  type CardTemplate,
  getMusicTrackById,
  getOccasionLabel,
  OCCASION_OPTIONS,
  type OccasionId,
  OTHER_SUB_OCCASIONS,
} from "@shared/catalog";
import { GlowCard } from "./GlowCard";
import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "@/lib/runtimeUrls";
import { useTheme } from "@/contexts/ThemeContext";

interface OccasionShowcaseProps {
  id: string;
  sectionIndex: string;
  eyebrow: string;
  headlinePrimary: string;
  headlineAccent: string;
  description: string;
  variant: "dark" | "light-ice" | "light-mint";
  templates: CardTemplate[];
  showOtherOccasionFilter?: boolean;
  playingTrackId: string | null;
  onToggleTrackPreview: (trackId: string, url: string | null) => void;
  onPreviewTemplate: (template: CardTemplate, overrideOccasion?: OccasionId) => void;
  onCustomizeTemplate: (template: CardTemplate, overrideOccasion?: OccasionId) => void;
}

export function OccasionShowcase({
  id,
  sectionIndex,
  eyebrow,
  headlinePrimary,
  headlineAccent,
  description,
  variant,
  templates,
  showOtherOccasionFilter = false,
  playingTrackId,
  onToggleTrackPreview,
  onPreviewTemplate,
  onCustomizeTemplate,
}: OccasionShowcaseProps) {
  const [selectedSubOccasion, setSelectedSubOccasion] = useState<OccasionId | null>(
    null,
  );
  const { theme } = useTheme();

  const isDark = variant === "dark" && theme === "dark";
  const bgClass =
    variant === "dark"
      ? isDark
        ? "dreams-dark-section text-white"
        : "dreams-dark-section text-[#081f14]"
      : variant === "light-mint"
        ? "dreams-light-mint text-[#081f14]"
        : "dreams-light-ice text-[#081f14]";

  const applySubOccasion = (tpl: CardTemplate): CardTemplate => {
    if (!selectedSubOccasion) return tpl;
    const opt = OCCASION_OPTIONS.find((o) => o.id === selectedSubOccasion);
    if (!opt) return tpl;
    return {
      ...tpl,
      occasion: opt.id,
      defaultTitle: opt.defaultHeadline,
      defaultSubtitle: opt.defaultSubtitle,
    };
  };

  return (
    <section
      id={id}
      className={cn("relative scroll-mt-16 py-16 sm:py-20", bgClass)}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Editorial Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em]">
              <span
                className={cn(
                  "font-mono-tech rounded-md px-2 py-0.5 text-[11px]",
                  isDark
                    ? "bg-[#dc2626]/22 text-[#fca5a5] border border-[#ef4444]/40"
                    : "bg-[#b91c1c] text-[#ffdd76]",
                )}
              >
                {sectionIndex}
              </span>
              <span className={isDark ? "text-[#86efac]" : "text-[#14532d]"}>
                {eyebrow}
              </span>
            </div>

            <h2
              className={cn(
                "mt-3 font-display text-4xl sm:text-5xl font-bold leading-[1.08] tracking-tight",
                isDark ? "text-white" : "text-[#081f14]",
              )}
            >
              {headlinePrimary}{" "}
              <span
                className={cn(
                  "italic font-semibold",
                  isDark ? "text-[#f3c96c]" : "text-[#b91c1c]",
                )}
              >
                {headlineAccent}
              </span>
            </h2>
          </div>

          <p
            className={cn(
              "max-w-md text-sm sm:text-[15px] leading-relaxed",
              isDark ? "text-emerald-100/80" : "text-[#2b4236]",
            )}
          >
            {description}
          </p>
        </div>

        {/* Sub-occasion pills for Other Occasions */}
        {showOtherOccasionFilter && (
          <div className="mb-8 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSubOccasion(null)}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border",
                selectedSubOccasion === null
                  ? "bg-[#b91c1c] text-[#ffdd76] border-[#b91c1c] shadow-md"
                  : "bg-white/90 text-[#081f14] border-[#14532d]/20 hover:border-[#b91c1c]/45",
              )}
            >
              All 5 Milestones
            </button>
            {OTHER_SUB_OCCASIONS.map((subId) => {
              const isSelected = selectedSubOccasion === subId;
              return (
                <button
                  key={subId}
                  type="button"
                  onClick={() => setSelectedSubOccasion(subId)}
                  className={cn(
                    "rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all border",
                    isSelected
                      ? "bg-[#14532d] text-[#ffdd76] border-[#14532d] shadow-md"
                      : "bg-white/90 text-[#081f14] border-[#14532d]/20 hover:border-[#b91c1c]/45",
                  )}
                >
                  {getOccasionLabel(subId)}
                </button>
              );
            })}
          </div>
        )}

        {/* 3 Distinct Selectable Card Format Showcase Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {templates.map((rawTemplate, idx) => {
            const template = applySubOccasion(rawTemplate);
            const track = getMusicTrackById(template.defaultMusicTrackId);
            const isTrackPlaying = playingTrackId === track.id;

            // High-contrast Christmas Evergreen & Velvet Crimson illuminated cards:
            // Alternating Deep Pine Evergreen + Rich Holiday Crimson Velvet + Deep Holly Evergreen
            const cardTone =
              idx === 0 ? "emerald" : idx === 1 ? "crimson" : "gold";

            return (
              <GlowCard
                key={template.id}
                tone={cardTone}
                className={cn(
                  "group flex flex-col overflow-hidden rounded-2xl border",
                  isDark
                    ? idx === 1
                      ? "bg-gradient-to-br from-[#450c17]/95 via-[#300810]/95 to-[#1f050b]/95 border-[#ef4444]/35 shadow-[0_18px_48px_rgba(0,0,0,0.48)]"
                      : "bg-[#0a2417]/92 border-[#4ade80]/20 shadow-[0_18px_48px_rgba(0,0,0,0.45)]"
                    : idx === 1
                      ? "bg-gradient-to-br from-[#58101d] via-[#400b15] to-[#29060d] border-[#ef4444]/40 text-white shadow-[0_20px_45px_rgba(88,16,29,0.22)]"
                      : "bg-gradient-to-br from-[#0d3320] via-[#092617] to-[#06190f] border-[#166534]/55 text-white shadow-[0_18px_40px_rgba(8,31,20,0.18)]",
                )}
              >
                {/* Artwork Preview Frame */}
                <div className="relative aspect-[4/3] w-full overflow-hidden">
                  <img
                    src={resolveMediaUrl(template.coverImage)}
                    alt={`${template.name} — ${template.formatBadge}`}
                    loading="eager"
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                  />
                  <div
                    className={cn(
                      "pointer-events-none absolute inset-0 bg-gradient-to-t via-transparent to-[#04120c]/35",
                      idx === 1 ? "from-[#2c070e]" : "from-[#061a10]",
                    )}
                  />

                  <div className="absolute left-3.5 right-3.5 top-3.5 flex items-center justify-between gap-2">
                    <span className="rounded-full border border-[#f3c96c]/45 bg-[#04120c]/82 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffdd76] backdrop-blur-md">
                      {template.formatBadge}
                    </span>
                    <span className="font-mono-tech text-xs font-semibold text-white/85 bg-[#04120c]/70 px-2 py-0.5 rounded-md backdrop-blur-md">
                      0{idx + 1}
                    </span>
                  </div>

                  {/* Quick Hover Preview Button */}
                  <button
                    type="button"
                    onClick={() =>
                      onPreviewTemplate(template, selectedSubOccasion ?? undefined)
                    }
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1 rounded-full border border-white/25 bg-[#04120c]/82 px-3 py-1 text-[11px] font-semibold text-white backdrop-blur-md transition-colors hover:border-[#ffdd76] hover:text-[#ffdd76]"
                  >
                    <Eye className="h-3 w-3" />
                    Preview
                  </button>
                </div>

                {/* Card Copy & Actions */}
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={cn(
                          "text-[11px] font-semibold uppercase tracking-[0.14em]",
                          idx === 1 ? "text-[#fca5a5]" : "text-[#86efac]",
                        )}
                      >
                        {getOccasionLabel(template.occasion)}
                      </span>
                      {track.url && (
                        <button
                          type="button"
                          onClick={() =>
                            onToggleTrackPreview(
                              track.id,
                              resolveMediaUrl(track.url),
                            )
                          }
                          className={cn(
                            "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold transition-colors",
                            isTrackPlaying
                              ? "border-[#4ade80]/60 bg-[#16a34a]/22 text-[#86efac]"
                              : "border-white/15 bg-white/5 text-emerald-50/90 hover:border-[#ffdd76]/55 hover:text-[#ffdd76]",
                          )}
                        >
                          {isTrackPlaying ? (
                            <Pause className="h-2.5 w-2.5" />
                          ) : (
                            <Play className="h-2.5 w-2.5" />
                          )}
                          <Music className="h-2.5 w-2.5" />
                          <span className="max-w-[92px] truncate">
                            {track.title}
                          </span>
                        </button>
                      )}
                    </div>

                    <h3 className="mt-2 font-display text-2xl font-bold leading-snug text-white">
                      {template.name}
                    </h3>

                    <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-emerald-50/75">
                      {template.description}
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2 pt-4 border-t border-white/10">
                    <button
                      type="button"
                      onClick={() =>
                        onCustomizeTemplate(
                          template,
                          selectedSubOccasion ?? undefined,
                        )
                      }
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#f3c96c] to-[#ffdd76] px-3.5 py-2.5 text-xs font-bold text-[#04120c] shadow-[0_0_16px_rgba(243,201,108,0.22)] transition-all hover:brightness-105"
                    >
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Use This Card</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onPreviewTemplate(template, selectedSubOccasion ?? undefined)
                      }
                      aria-label={`Open live preview of ${template.name}`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-emerald-50 transition-colors hover:border-[#ef4444]/65 hover:text-[#fca5a5]"
                    >
                      <ArrowUpRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </GlowCard>
            );
          })}
        </div>
      </div>
    </section>
  );
}
