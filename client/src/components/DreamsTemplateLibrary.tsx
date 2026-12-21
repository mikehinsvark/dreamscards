import React, { useMemo, useState } from "react";
import { useLocation } from "wouter";
import {
  Check,
  Copy,
  Eye,
  FileText,
  Link2,
  Send,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import {
  buildTemplateSharePath,
  DREAMS_SHARE_TEMPLATES,
  DREAMS_TEMPLATE_CATEGORIES,
  type DreamsShareTemplate,
  type DreamsTemplateCategory,
  renderDreamsTemplateMessage,
} from "@shared/catalog";
import { buildPublicSiteUrl, resolveMediaUrl } from "@/lib/runtimeUrls";
import { GlowCard } from "@/components/GlowCard";
import {
  CardExperiencePlayer,
  type PlayableCardData,
} from "@/components/CardExperiencePlayer";
import { useTheme } from "@/contexts/ThemeContext";
import { cn } from "@/lib/utils";
import type { Rep } from "../../../drizzle/schema";

interface DreamsTemplateLibraryProps {
  repCode: string;
  repProfile: Rep | null;
}

export function DreamsTemplateLibrary({
  repCode,
  repProfile,
}: DreamsTemplateLibraryProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [, navigate] = useLocation();

  const [activeCategory, setActiveCategory] = useState<
    "all" | DreamsTemplateCategory
  >("all");
  const [previewTemplate, setPreviewTemplate] =
    useState<DreamsShareTemplate | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const visibleTemplates = useMemo(() => {
    if (activeCategory === "all") return DREAMS_SHARE_TEMPLATES;
    return DREAMS_SHARE_TEMPLATES.filter((t) => t.category === activeCategory);
  }, [activeCategory]);

  const flagshipTemplates = useMemo(
    () => visibleTemplates.filter((t) => t.isFlagship),
    [visibleTemplates],
  );

  const standardTemplates = useMemo(
    () => visibleTemplates.filter((t) => !t.isFlagship),
    [visibleTemplates],
  );

  const copyShareUrl = async (tpl: DreamsShareTemplate) => {
    const shareUrl = buildPublicSiteUrl(buildTemplateSharePath(tpl.id, repCode));
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedId(`link-${tpl.id}`);
      window.setTimeout(() => setCopiedId(null), 2000);
      toast.success(`Copied shareable template link for "${tpl.shortLabel}"!`);
    } catch {
      toast.error("Could not copy template link.");
    }
  };

  const copyTemplateText = async (tpl: DreamsShareTemplate) => {
    const rendered = renderDreamsTemplateMessage(tpl, repCode);
    const fullText = `${tpl.defaultTitle}\n\n${rendered}\n\n— ${repProfile?.name || tpl.defaultSender}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopiedId(`text-${tpl.id}`);
      window.setTimeout(() => setCopiedId(null), 2000);
      toast.success(`Copied "${tpl.shortLabel}" card text with REP ${repCode} links!`);
    } catch {
      toast.error("Could not copy message text.");
    }
  };

  const launchInStudio = (tpl: DreamsShareTemplate) => {
    const path = buildTemplateSharePath(tpl.id, repCode);
    navigate(path);
    window.setTimeout(() => {
      document.getElementById("builder")?.scrollIntoView({ behavior: "smooth" });
    }, 180);
  };

  const previewCardData = useMemo<PlayableCardData | null>(() => {
    if (!previewTemplate) return null;
    return {
      occasion: previewTemplate.occasion,
      cardFormat: previewTemplate.cardFormat,
      title: previewTemplate.defaultTitle,
      subtitle: previewTemplate.defaultSubtitle,
      recipientName: previewTemplate.defaultRecipient,
      senderName: repProfile?.name || previewTemplate.defaultSender,
      message: renderDreamsTemplateMessage(previewTemplate, repCode),
      themeId: previewTemplate.defaultThemeId,
      fontStyle: previewTemplate.defaultFontStyle,
      borderStyle: previewTemplate.defaultBorderStyle,
      ambientEffect: previewTemplate.defaultAmbientEffect,
      musicTrackId: previewTemplate.defaultMusicTrackId,
      media: [
        {
          id: `preview-${previewTemplate.id}`,
          mediaType: "image",
          url: previewTemplate.coverImage,
          caption: previewTemplate.sampleCaption,
        },
      ],
      repCode,
      repProfile,
    };
  }, [previewTemplate, repCode, repProfile]);

  const panelClass = isLight
    ? "border-[#14532d]/18 bg-white/95 text-[#081f14] shadow-[0_18px_42px_rgba(8,31,20,0.1)]"
    : "border-white/12 bg-[#0a2417]/92 text-white shadow-2xl";

  return (
    <section id="dreams-templates" className="space-y-6">
      <GlowCard
        tone="gold"
        className={cn("rounded-3xl border p-5 sm:p-7", panelClass)}
      >
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-6">
          <div className="max-w-2xl">
            <div
              className={cn(
                "inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.16em]",
                isLight ? "text-[#b91c1c]" : "text-[#ffdd76]",
              )}
            >
              <Sparkles className="h-4 w-4" />
              <span>
                Shareable DREAMS Card Templates · Auto-Linked to REP {repCode}
              </span>
            </div>
            <h2
              className={cn(
                "mt-1.5 font-display text-3xl sm:text-4xl font-bold leading-tight",
                isLight ? "text-[#081f14]" : "text-white",
              )}
            >
              Ready-to-send{" "}
              <span
                className={cn(
                  "italic",
                  isLight ? "text-[#14532d]" : "text-[#86efac]",
                )}
              >
                DREAMS card templates
              </span>{" "}
              for your whole team.
            </h2>
            <p
              className={cn(
                "mt-1.5 text-xs sm:text-sm leading-relaxed",
                isLight ? "text-[#2b4236]" : "text-emerald-100/75",
              )}
            >
              Every template below—including{" "}
              <strong>The Wave of Opportunity</strong> (all 6 DREAMS Partner
              Advantage PDF pillars), the new{" "}
              <strong>POWER · 2027 DREAMS Business Plan</strong>, and your
              updated follow-up &amp; thank-you cards—automatically includes your{" "}
              <span className="font-mono-tech font-semibold">{repCode}</span>{" "}
              replicated links. Open one in the studio, copy its shareable link
              for teammates, or copy the ready-to-paste text.
            </p>
          </div>

          <div
            className={cn(
              "inline-flex items-center gap-2 rounded-2xl border px-3.5 py-2 text-xs font-semibold shrink-0",
              isLight
                ? "border-[#14532d]/20 bg-[#f2faf4] text-[#14532d]"
                : "border-[#4ade80]/30 bg-[#04120c]/80 text-[#86efac]",
            )}
          >
            <Link2 className="h-3.5 w-3.5 shrink-0" />
            <span className="font-mono-tech text-[11px]">
              dreamscards.com/{repCode}?template=...
            </span>
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex flex-wrap items-center gap-2 mb-6">
          {DREAMS_TEMPLATE_CATEGORIES.map((cat) => {
            const count =
              cat.id === "all"
                ? DREAMS_SHARE_TEMPLATES.length
                : DREAMS_SHARE_TEMPLATES.filter((t) => t.category === cat.id)
                    .length;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setActiveCategory(cat.id)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-bold transition-all",
                  active
                    ? "border-[#ffdd76]/60 bg-gradient-to-r from-[#dc2626] to-[#b91c1c] text-white shadow-sm"
                    : isLight
                      ? "border-[#14532d]/20 bg-[#f9fbf9] text-[#14532d] hover:border-[#b91c1c]/45"
                      : "border-white/15 bg-[#04120c]/75 text-emerald-100/80 hover:border-[#ffdd76]/45 hover:text-white",
                )}
              >
                <span>{cat.label}</span>
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.2 font-mono-tech text-[10px]",
                    active
                      ? "bg-black/25 text-[#ffdd76]"
                      : isLight
                        ? "bg-[#e8f5ec] text-[#14532d]"
                        : "bg-white/10 text-emerald-100/75",
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Flagship 2-Column Spotlight: Wave of Opportunity & POWER 2027 Plan */}
        {flagshipTemplates.length > 0 && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 mb-6">
            {flagshipTemplates.map((tpl) => {
              const isPower = tpl.id === "power-business-plan";
              return (
                <div
                  key={tpl.id}
                  className={cn(
                    "group relative flex flex-col sm:flex-row overflow-hidden rounded-2xl border transition-all",
                    isPower
                      ? isLight
                        ? "border-[#b91c1c]/35 bg-gradient-to-br from-[#fff5f5] via-white to-[#fefce8] shadow-md"
                        : "border-[#ef4444]/40 bg-gradient-to-br from-[#3d0b15]/90 via-[#1f070e]/90 to-[#0a2417]/95"
                      : isLight
                        ? "border-[#14532d]/30 bg-gradient-to-br from-[#f2faf4] via-white to-[#fefce8] shadow-md"
                        : "border-[#4ade80]/35 bg-gradient-to-br from-[#0d3320]/92 via-[#071f13]/92 to-[#04120c]/95",
                  )}
                >
                  {/* Cover Thumbnail */}
                  <div className="relative h-56 sm:h-auto sm:w-44 shrink-0 overflow-hidden bg-black">
                    <img
                      src={resolveMediaUrl(tpl.coverImage)}
                      alt={tpl.name}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />
                    <span className="absolute left-2.5 top-2.5 rounded-full border border-[#ffdd76]/55 bg-[#04120c]/85 px-2.5 py-0.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#ffdd76] backdrop-blur-md">
                      ✦ Flagship
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(tpl)}
                      className="absolute bottom-2.5 left-2.5 right-2.5 inline-flex items-center justify-center gap-1.5 rounded-lg border border-white/25 bg-black/70 px-2.5 py-1.5 text-[11px] font-bold text-white backdrop-blur-md transition-colors hover:border-[#ffdd76] hover:text-[#ffdd76]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Preview Card
                    </button>
                  </div>

                  {/* Details & Actions */}
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div>
                      <div
                        className={cn(
                          "text-[10.5px] font-bold uppercase tracking-[0.14em]",
                          isPower
                            ? isLight
                              ? "text-[#b91c1c]"
                              : "text-[#fca5a5]"
                            : isLight
                              ? "text-[#14532d]"
                              : "text-[#86efac]",
                        )}
                      >
                        {tpl.badge}
                      </div>
                      <h3
                        className={cn(
                          "mt-1 font-display text-2xl font-bold leading-snug",
                          isLight ? "text-[#081f14]" : "text-white",
                        )}
                      >
                        {tpl.name}
                      </h3>
                      <p
                        className={cn(
                          "mt-1.5 text-xs leading-relaxed",
                          isLight ? "text-[#2b4236]" : "text-emerald-100/80",
                        )}
                      >
                        {tpl.description}
                      </p>
                      <p
                        className={cn(
                          "mt-2 text-[10.5px] italic opacity-75",
                          isLight ? "text-[#14532d]" : "text-[#ffdd76]/85",
                        )}
                      >
                        {tpl.sourceNote}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-current/10 flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => launchInStudio(tpl)}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#b91c1c] px-3.5 py-2 text-xs font-extrabold text-white shadow-sm ring-1 ring-[#ffdd76]/35 hover:brightness-110"
                      >
                        <Send className="h-3.5 w-3.5 text-[#ffdd76]" />
                        Use in Studio
                      </button>

                      <button
                        type="button"
                        onClick={() => void copyShareUrl(tpl)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
                          isLight
                            ? "border-[#14532d]/25 bg-white text-[#14532d] hover:bg-[#e8f5ec]"
                            : "border-[#4ade80]/35 bg-[#16a34a]/15 text-[#86efac] hover:bg-[#16a34a]/30",
                        )}
                      >
                        {copiedId === `link-${tpl.id}` ? (
                          <Check className="h-3.5 w-3.5" />
                        ) : (
                          <Link2 className="h-3.5 w-3.5" />
                        )}
                        Share Link
                      </button>

                      <button
                        type="button"
                        onClick={() => void copyTemplateText(tpl)}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-colors",
                          isLight
                            ? "border-[#14532d]/20 bg-white text-[#2b4236] hover:border-[#b91c1c]"
                            : "border-white/15 bg-white/5 text-emerald-50 hover:border-[#ffdd76]/50",
                        )}
                      >
                        {copiedId === `text-${tpl.id}` ? (
                          <Check className="h-3.5 w-3.5 text-[#4ade80]" />
                        ) : (
                          <FileText className="h-3.5 w-3.5" />
                        )}
                        Copy Text
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 3-Column Grid for All Updated SendOutCards DREAMS Templates */}
        {standardTemplates.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {standardTemplates.map((tpl) => (
              <div
                key={tpl.id}
                className={cn(
                  "flex flex-col justify-between rounded-2xl border p-4 transition-all",
                  isLight
                    ? "border-[#14532d]/16 bg-[#f9fbf9] hover:border-[#b91c1c]/40 hover:bg-white shadow-sm"
                    : "border-white/12 bg-[#04120c]/75 hover:border-[#ffdd76]/40",
                )}
              >
                <div>
                  <div className="flex items-start gap-3">
                    <button
                      type="button"
                      onClick={() => setPreviewTemplate(tpl)}
                      aria-label={`Preview ${tpl.name}`}
                      className="relative h-16 w-14 shrink-0 overflow-hidden rounded-xl border border-white/15 bg-black group"
                    >
                      <img
                        src={resolveMediaUrl(tpl.coverImage)}
                        alt={tpl.name}
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                      />
                      <span className="absolute inset-0 flex items-center justify-center bg-black/35 opacity-0 transition-opacity group-hover:opacity-100">
                        <Eye className="h-3.5 w-3.5 text-white" />
                      </span>
                    </button>

                    <div className="min-w-0 flex-1">
                      <span
                        className={cn(
                          "inline-block rounded-full px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-[0.12em]",
                          isLight
                            ? "bg-[#e8f5ec] text-[#14532d]"
                            : "bg-[#16a34a]/22 text-[#86efac]",
                        )}
                      >
                        {tpl.badge}
                      </span>
                      <h3
                        className={cn(
                          "mt-1 text-sm font-bold leading-snug",
                          isLight ? "text-[#081f14]" : "text-white",
                        )}
                      >
                        {tpl.name}
                      </h3>
                    </div>
                  </div>

                  <p
                    className={cn(
                      "mt-2.5 text-xs leading-relaxed line-clamp-2",
                      isLight ? "text-[#2b4236]" : "text-emerald-100/75",
                    )}
                  >
                    {tpl.description}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-current/10 flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => launchInStudio(tpl)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold transition-colors",
                      isLight
                        ? "bg-[#14532d] text-white hover:bg-[#166534]"
                        : "bg-gradient-to-r from-[#dc2626] to-[#b91c1c] text-white hover:brightness-110",
                    )}
                  >
                    <Send className="h-3 w-3 text-[#ffdd76]" />
                    Use
                  </button>

                  <button
                    type="button"
                    onClick={() => setPreviewTemplate(tpl)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors",
                      isLight
                        ? "border-[#14532d]/20 bg-white text-[#14532d] hover:bg-[#e8f5ec]"
                        : "border-white/15 bg-white/5 text-emerald-50 hover:border-[#ffdd76]/45",
                    )}
                  >
                    <Eye className="h-3 w-3" />
                    Preview
                  </button>

                  <button
                    type="button"
                    onClick={() => void copyShareUrl(tpl)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors",
                      isLight
                        ? "border-[#14532d]/20 bg-white text-[#14532d] hover:bg-[#e8f5ec]"
                        : "border-[#4ade80]/30 bg-[#16a34a]/12 text-[#86efac] hover:bg-[#16a34a]/25",
                    )}
                  >
                    {copiedId === `link-${tpl.id}` ? (
                      <Check className="h-3 w-3" />
                    ) : (
                      <Link2 className="h-3 w-3" />
                    )}
                    Link
                  </button>

                  <button
                    type="button"
                    onClick={() => void copyTemplateText(tpl)}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg border px-2.5 py-1.5 text-[11px] font-bold transition-colors",
                      isLight
                        ? "border-[#14532d]/20 bg-white text-[#2b4236] hover:border-[#b91c1c]"
                        : "border-white/15 bg-white/5 text-emerald-100/80 hover:border-white/35",
                    )}
                  >
                    {copiedId === `text-${tpl.id}` ? (
                      <Check className="h-3 w-3 text-[#4ade80]" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    Text
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlowCard>

      {/* Live Interactive Card Preview Modal */}
      {previewCardData && previewTemplate && (
        <CardExperiencePlayer
          card={previewCardData}
          mode="modal"
          autoStartAudio
          onClose={() => setPreviewTemplate(null)}
          onCustomizeClick={() => {
            const target = previewTemplate;
            setPreviewTemplate(null);
            launchInStudio(target);
          }}
          onViralBuildClick={() => {
            const target = previewTemplate;
            setPreviewTemplate(null);
            launchInStudio(target);
          }}
        />
      )}
    </section>
  );
}
