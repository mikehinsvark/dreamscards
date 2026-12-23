import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "wouter";
import {
  ArrowRight,
  ExternalLink,
  Music,
  QrCode,
  Repeat2,
  ShieldCheck,
  Sparkles,
  Users,
  Video,
} from "lucide-react";
import {
  buildCardSharePath,
  buildRenewalsForLifeUrl,
  buildRepReplicatedPath,
  CARD_TEMPLATES,
  type CardTemplate,
  FEATURED_DEMO_REP_CODE,
  getDreamsShareTemplateById,
  type OccasionId,
} from "@shared/catalog";
import { SiteHeader } from "@/components/SiteHeader";
import { SectionNavRail, type SectionNavItem } from "@/components/SectionNavRail";
import { Hero3DCarousel } from "@/components/Hero3DCarousel";
import { OccasionShowcase } from "@/components/OccasionShowcase";
import {
  CardBuilderStudio,
  dreamsTemplateToStudioDraft,
  type StudioDraftState,
  templateToStudioDraft,
} from "@/components/CardBuilderStudio";
import {
  CardExperiencePlayer,
  type PlayableCardData,
} from "@/components/CardExperiencePlayer";
import { GlowCard } from "@/components/GlowCard";
import { useRepAttribution } from "@/hooks/useRepAttribution";
import { useTheme } from "@/contexts/ThemeContext";
import { useRepHubGate } from "@/contexts/RepHubGateContext";
import { cn } from "@/lib/utils";
import { resolveMediaUrl } from "@/lib/runtimeUrls";

interface HomeProps {
  routeRepCode?: string | null;
}

const PAGE_SECTIONS: SectionNavItem[] = [
  { id: "hero", label: "3D Showcase", isDark: true },
  { id: "christmas-2026", label: "Christmas 2026", isDark: false },
  { id: "new-years-2027", label: "New Year's 2027", isDark: true },
  { id: "birthdays", label: "Birthdays", isDark: false },
  { id: "anniversaries", label: "Anniversaries", isDark: true },
  { id: "other-occasions", label: "All Occasions", isDark: false },
  { id: "builder", label: "AI Card Studio", isDark: true },
  { id: "rep-engine", label: "Rep Replication", isDark: false },
];

export default function Home({ routeRepCode }: HomeProps) {
  const { repCode, repProfile, sourceCardSlug } = useRepAttribution(routeRepCode);
  const { theme } = useTheme();
  const { openGate } = useRepHubGate();
  const isLight = theme === "light";

  const [loadedDraft, setLoadedDraft] = useState<StudioDraftState>(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const sharedTpl = getDreamsShareTemplateById(params.get("template"));
      if (sharedTpl) {
        return dreamsTemplateToStudioDraft(sharedTpl, routeRepCode ?? null);
      }
    }
    return templateToStudioDraft(CARD_TEMPLATES[0]);
  });
  const [draftVersion, setDraftVersion] = useState(0);
  const appliedUrlTemplateRef = useRef<string | null>(null);

  const [previewModalTemplate, setPreviewModalTemplate] = useState<{
    template: CardTemplate;
    overrideOccasion?: OccasionId;
  } | null>(null);

  // Single global audio preview player for occasion showcase & studio song buttons
  const previewAudioRef = useRef<HTMLAudioElement | null>(null);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);

  useEffect(() => {
    return () => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        previewAudioRef.current = null;
      }
    };
  }, []);

  // Honor #builder hash on viral recipient redirects (e.g. /AA0233/#builder)
  // and ?template=<id> shareable DREAMS template links
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const tplId = params.get("template");
    const sharedTpl = getDreamsShareTemplateById(tplId);
    if (sharedTpl) {
      const key = `${sharedTpl.id}:${repCode ?? ""}:${repProfile?.name ?? ""}`;
      if (appliedUrlTemplateRef.current !== key) {
        appliedUrlTemplateRef.current = key;
        setLoadedDraft(dreamsTemplateToStudioDraft(sharedTpl, repCode, repProfile));
        setDraftVersion((v) => v + 1);
      }
    }
    if (window.location.hash === "#builder" || sharedTpl) {
      window.setTimeout(() => {
        const el = document.getElementById("builder");
        el?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 150);
    }
  }, [repCode, repProfile]);

  const handleToggleTrackPreview = useCallback(
    (trackId: string, url: string | null) => {
      if (!url) return;
      if (playingTrackId === trackId && previewAudioRef.current) {
        previewAudioRef.current.pause();
        setPlayingTrackId(null);
        return;
      }

      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
      }
      const audio = new Audio(resolveMediaUrl(url));
      audio.volume = 0.6;
      audio.onended = () => setPlayingTrackId(null);
      previewAudioRef.current = audio;
      audio
        .play()
        .then(() => setPlayingTrackId(trackId))
        .catch(() => setPlayingTrackId(null));
    },
    [playingTrackId],
  );

  const scrollToBuilder = useCallback(() => {
    const el = document.getElementById("builder");
    el?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleCustomizeTemplate = useCallback(
    (template: CardTemplate, overrideOccasion?: OccasionId) => {
      setLoadedDraft(templateToStudioDraft(template, overrideOccasion));
      setDraftVersion((v) => v + 1);
      setPreviewModalTemplate(null);
      scrollToBuilder();
    },
    [scrollToBuilder],
  );

  const handlePreviewTemplate = useCallback(
    (template: CardTemplate, overrideOccasion?: OccasionId) => {
      if (previewAudioRef.current) {
        previewAudioRef.current.pause();
        setPlayingTrackId(null);
      }
      setPreviewModalTemplate({ template, overrideOccasion });
    },
    [],
  );

  const christmasTemplates = useMemo(
    () => CARD_TEMPLATES.filter((t) => t.occasionGroup === "christmas-2026"),
    [],
  );
  const newYearsTemplates = useMemo(
    () => CARD_TEMPLATES.filter((t) => t.occasionGroup === "new-years-2027"),
    [],
  );
  const birthdayTemplates = useMemo(
    () => CARD_TEMPLATES.filter((t) => t.occasionGroup === "birthday"),
    [],
  );
  const anniversaryTemplates = useMemo(
    () => CARD_TEMPLATES.filter((t) => t.occasionGroup === "anniversary"),
    [],
  );
  const otherTemplates = useMemo(
    () => CARD_TEMPLATES.filter((t) => t.occasionGroup === "other-occasions"),
    [],
  );

  const previewModalCard = useMemo<PlayableCardData | null>(() => {
    if (!previewModalTemplate) return null;
    const draft = templateToStudioDraft(
      previewModalTemplate.template,
      previewModalTemplate.overrideOccasion,
    );
    return {
      ...draft,
      repCode,
      repProfile,
    };
  }, [previewModalTemplate, repCode, repProfile]);

  const effectiveDemoRep = repCode ?? FEATURED_DEMO_REP_CODE;

  return (
    <div
      className={cn(
        "min-h-screen transition-colors duration-300",
        isLight ? "bg-[#fdfbf7] text-[#081f14]" : "bg-[#04120c] text-[#f6faf7]",
      )}
    >
      <SiteHeader
        repCode={repCode}
        repProfile={repProfile}
        onJumpToBuilder={scrollToBuilder}
      />

      <SectionNavRail sections={PAGE_SECTIONS} />

      <main>
        {/* ============================================================
            SECTION 01 · HERO & 3D INTERACTIVE CARD CAROUSEL (DARK)
           ============================================================ */}
        <section
          id="hero"
          className="dreams-cosmic-bg relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-22"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {/* Subtle Replicated Rep Banner when viewing /:repId/ or ?rep= */}
            {repCode && (
              <div
                className={cn(
                  "mb-7 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3 backdrop-blur-xl",
                  isLight
                    ? "border-[#14532d]/22 bg-white/92 shadow-sm"
                    : "border-[#4ade80]/30 bg-[#0a2417]/86",
                )}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex h-8 w-8 items-center justify-center rounded-xl border font-mono-tech text-sm",
                      isLight
                        ? "border-[#14532d]/30 bg-[#e8f5ec] text-[#14532d]"
                        : "border-[#4ade80]/40 bg-[#16a34a]/20 text-[#86efac]",
                    )}
                  >
                    ◈
                  </span>
                  <div>
                    <div
                      className={cn(
                        "flex flex-wrap items-center gap-2 text-xs font-bold",
                        isLight ? "text-[#081f14]" : "text-white",
                      )}
                    >
                      <span>
                        {repProfile?.name
                          ? `Hosted by ${repProfile.name}`
                          : "Dreams Replicated Card Studio"}
                      </span>
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 font-mono-tech text-[10px]",
                          isLight
                            ? "bg-[#14532d] text-[#ffdd76]"
                            : "bg-[#16a34a]/25 text-[#86efac]",
                        )}
                      >
                        REP {repCode}
                      </span>
                    </div>
                    <p
                      className={cn(
                        "text-[11px]",
                        isLight ? "text-[#2b4236]" : "text-emerald-100/80",
                      )}
                    >
                      {repProfile?.tagline ||
                        "Every card created on this studio automatically carries your rep attribution link."}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={buildRenewalsForLifeUrl(repCode)}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition-colors",
                      isLight
                        ? "border-[#14532d]/35 bg-[#e8f5ec] text-[#14532d] hover:bg-[#14532d] hover:text-white"
                        : "border-[#4ade80]/45 bg-[#16a34a]/20 text-[#86efac] hover:bg-[#16a34a]/35 hover:text-white",
                    )}
                  >
                    Explore Dreams
                    <ExternalLink className="h-3 w-3" />
                  </a>

                  {repProfile?.contactUrl && (
                    <a
                      href={repProfile.contactUrl}
                      target="_blank"
                      rel="noreferrer"
                      className={cn(
                        "inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-[11px] font-semibold transition-colors",
                        isLight
                          ? "border-[#b91c1c]/35 bg-[#fff5f5] text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white"
                          : "border-[#ef4444]/45 bg-[#dc2626]/18 text-[#fecaca] hover:bg-[#dc2626]/30",
                      )}
                    >
                      Partner Portal
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-[0.96fr_1.04fr] gap-10 lg:gap-8 items-center">
              {/* Hero Editorial Copy */}
              <div className="max-w-xl">
                <div
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-3.5 py-1 text-[11px] font-bold uppercase tracking-[0.16em]",
                    isLight
                      ? "border-[#b91c1c]/30 bg-[#fff5f5] text-[#b91c1c]"
                      : "border-[#ef4444]/45 bg-[#450a14]/85 text-[#fecaca]",
                  )}
                >
                  <span className={isLight ? "text-[#14532d]" : "text-[#ffdd76]"}>
                    ✦
                  </span>
                  <span>Dreams AI Cards · Studio Edition</span>
                </div>

                <h1
                  className={cn(
                    "mt-5 font-display text-5xl sm:text-6xl font-bold leading-[1.03] tracking-tight",
                    isLight ? "text-[#081f14]" : "text-white",
                  )}
                >
                  One link.
                  <br />
                  Every milestone,{" "}
                  <span
                    className={cn(
                      "italic font-semibold",
                      isLight ? "text-[#b91c1c]" : "text-[#f3c96c]",
                    )}
                  >
                    exquisitely shared.
                  </span>
                </h1>

                <p
                  className={cn(
                    "mt-5 text-sm sm:text-base leading-relaxed",
                    isLight ? "text-[#2b4236]" : "text-emerald-100/80",
                  )}
                >
                  Send beautiful Christmas 2026, New Year&apos;s 2027, Birthday,
                  Anniversary, and All-Occasions cards with your photos, short
                  videos, holiday music, and AI-written greetings—simple, fast,
                  and completely free.
                </p>

                {/* Primary & Secondary CTAs */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={scrollToBuilder}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#b91c1c] px-6 py-3.5 text-sm font-extrabold text-white shadow-[0_0_32px_rgba(220,38,38,0.42)] ring-1 ring-[#ffdd76]/40 transition-all hover:brightness-110 active:scale-[0.98]"
                  >
                    <Sparkles className="h-4 w-4 text-[#ffdd76]" />
                    <span>Send a Free Card</span>
                  </button>

                  <Link
                    href={buildCardSharePath(
                      "christmas-2026-showcase",
                      effectiveDemoRep,
                    )}
                    className={cn(
                      "inline-flex items-center gap-2 rounded-xl border px-5 py-3.5 text-sm font-semibold transition-colors",
                      isLight
                        ? "border-[#14532d]/30 bg-white text-[#14532d] hover:bg-[#14532d] hover:text-white shadow-sm"
                        : "border-[#4ade80]/45 bg-[#0a2417]/88 text-[#86efac] hover:bg-[#16a34a]/22 hover:text-white",
                    )}
                  >
                    <span>Watch Live Demo Card</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>

                {/* Fintech-Crisp Capability Telemetry Grid */}
                <div
                  className={cn(
                    "mt-9 grid grid-cols-3 gap-3 border-t pt-6",
                    isLight ? "border-[#14532d]/15" : "border-white/12",
                  )}
                >
                  {[
                    {
                      icon: Video,
                      value: "Photos + Video",
                      label: "Cloud multi-slide reels",
                      color: isLight ? "text-[#b91c1c]" : "text-[#f87171]",
                    },
                    {
                      icon: Music,
                      value: "Unlimited Music",
                      label: "Originals + song search",
                      color: isLight ? "text-[#15803d]" : "text-[#4ade80]",
                    },
                    {
                      icon: Repeat2,
                      value: "Viral Rep Loop",
                      label: `/${effectiveDemoRep}/ ready`,
                      color: isLight ? "text-[#a16207]" : "text-[#ffdd76]",
                    },
                  ].map((stat) => {
                    const Icon = stat.icon;
                    return (
                      <div
                        key={stat.value}
                        className={cn(
                          "rounded-xl border p-3 transition-colors",
                          isLight
                            ? "border-[#14532d]/15 bg-white/90 shadow-sm"
                            : "border-white/10 bg-[#0a2417]/75",
                        )}
                      >
                        <Icon className={`h-4 w-4 ${stat.color}`} />
                        <div
                          className={cn(
                            "mt-2 text-xs font-bold",
                            isLight ? "text-[#081f14]" : "text-white",
                          )}
                        >
                          {stat.value}
                        </div>
                        <div
                          className={cn(
                            "text-[11px]",
                            isLight ? "text-[#2b4236]" : "text-emerald-100/65",
                          )}
                        >
                          {stat.label}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 3D Interactive Perspective Card Carousel */}
              <Hero3DCarousel
                onPreviewTemplate={(tpl) => handlePreviewTemplate(tpl)}
                onCustomizeTemplate={(tpl) => handleCustomizeTemplate(tpl)}
              />
            </div>
          </div>
        </section>

        {/* ============================================================
            SECTION 02 · CHRISTMAS 2026 (CRISP BRIGHT LIGHT SECTION)
           ============================================================ */}
        <OccasionShowcase
          id="christmas-2026"
          sectionIndex="02"
          eyebrow="Holiday Flagship Collection"
          headlinePrimary="Christmas 2026,"
          headlineAccent="built to keep."
          description="Pick your favorite Christmas 2026 card below, add your photos or a short video, and send your share link in seconds."
          variant="light-ice"
          templates={christmasTemplates}
          playingTrackId={playingTrackId}
          onToggleTrackPreview={handleToggleTrackPreview}
          onPreviewTemplate={handlePreviewTemplate}
          onCustomizeTemplate={handleCustomizeTemplate}
        />

        {/* ============================================================
            SECTION 03 · NEW YEAR'S 2027 (DEEP COSMIC DARK SECTION)
           ============================================================ */}
        <OccasionShowcase
          id="new-years-2027"
          sectionIndex="03"
          eyebrow="Year-in-Review & Countdown"
          headlinePrimary="Welcome 2027"
          headlineAccent="in luminous motion."
          description="Toast clients, friends, and family with champagne-gold New Year's 2027 cards and highlight reels."
          variant="dark"
          templates={newYearsTemplates}
          playingTrackId={playingTrackId}
          onToggleTrackPreview={handleToggleTrackPreview}
          onPreviewTemplate={handlePreviewTemplate}
          onCustomizeTemplate={handleCustomizeTemplate}
        />

        {/* ============================================================
            SECTION 04 · BIRTHDAYS (CRISP BRIGHT MINT-IVORY SECTION)
           ============================================================ */}
        <OccasionShowcase
          id="birthdays"
          sectionIndex="04"
          eyebrow="Milestone & Family Celebrations"
          headlinePrimary="Birthdays that feel"
          headlineAccent="truly personal."
          description="Skip generic e-cards. Combine candid photos, birthday toast clips, AI-written tributes, and celebratory confetti in a single link they will open again and again."
          variant="light-mint"
          templates={birthdayTemplates}
          playingTrackId={playingTrackId}
          onToggleTrackPreview={handleToggleTrackPreview}
          onPreviewTemplate={handlePreviewTemplate}
          onCustomizeTemplate={handleCustomizeTemplate}
        />

        {/* ============================================================
            SECTION 05 · ANNIVERSARIES (DEEP OBSIDIAN DARK SECTION)
           ============================================================ */}
        <OccasionShowcase
          id="anniversaries"
          sectionIndex="05"
          eyebrow="Heirloom Romance & Milestones"
          headlinePrimary="Every chapter,"
          headlineAccent="framed in gold."
          description="Celebrate wedding anniversaries and timeless milestones with two-sided coastal keepsakes, candlelit cinema reels, and neoclassical piano and cello accompaniment."
          variant="dark"
          templates={anniversaryTemplates}
          playingTrackId={playingTrackId}
          onToggleTrackPreview={handleToggleTrackPreview}
          onPreviewTemplate={handlePreviewTemplate}
          onCustomizeTemplate={handleCustomizeTemplate}
        />

        {/* ============================================================
            SECTION 06 · OTHER OCCASIONS (CRISP BRIGHT LIGHT SECTION)
           ============================================================ */}
        <OccasionShowcase
          id="other-occasions"
          sectionIndex="06"
          eyebrow="Thank You · Graduation · New Baby · Congratulations · Thinking of You"
          headlinePrimary="Every moment worth"
          headlineAccent="remembering."
          description="Select any milestone below and load its tailored greeting, layout, and uplifting soundtrack directly into the AI Card Studio."
          variant="light-ice"
          templates={otherTemplates}
          showOtherOccasionFilter
          playingTrackId={playingTrackId}
          onToggleTrackPreview={handleToggleTrackPreview}
          onPreviewTemplate={handlePreviewTemplate}
          onCustomizeTemplate={handleCustomizeTemplate}
        />

        {/* ============================================================
            SECTION 07 · FULL AI CARD BUILDER STUDIO (DARK)
           ============================================================ */}
        <CardBuilderStudio
          loadedDraft={loadedDraft}
          draftVersion={draftVersion}
          repCode={repCode}
          repProfile={repProfile}
          sourceCardSlug={sourceCardSlug}
          playingTrackId={playingTrackId}
          onToggleTrackPreview={handleToggleTrackPreview}
        />

        {/* ============================================================
            SECTION 08 · REP REPLICATION ENGINE & VIRAL LOOP (LIGHT)
           ============================================================ */}
        <section
          id="rep-engine"
          className="dreams-light-mint relative scroll-mt-16 py-16 sm:py-22 text-[#081f14]"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em]">
                  <span className="font-mono-tech rounded-md bg-[#b91c1c] px-2 py-0.5 text-[11px] text-[#ffdd76]">
                    08
                  </span>
                  <span className="text-[#14532d]">
                    Dreams Rep Replication &amp; Viral Attribution
                  </span>
                </div>
                <h2 className="mt-3 font-display text-4xl sm:text-5xl font-bold leading-[1.08] text-[#081f14]">
                  Every shared card becomes{" "}
                  <span className="italic font-semibold text-[#b91c1c]">
                    a warm introduction.
                  </span>
                </h2>
              </div>

              <p className="max-w-md text-sm sm:text-[15px] text-[#2b4236] leading-relaxed">
                Emulating the proven Dreams{" "}
                <span className="font-mono-tech font-semibold text-[#14532d]">
                  dreamscards.com/{FEATURED_DEMO_REP_CODE}
                </span>{" "}
                replication model—share your personal link, let clients and
                families send memorable AI cards, and stay automatically
                attributed on every recipient&apos;s viral builder click.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  index: "01",
                  tone: "emerald" as const,
                  icon: Users,
                  eyebrow: "Instant Replicated URL",
                  title: `Personal /${FEATURED_DEMO_REP_CODE} Studio`,
                  body: `Share dreamscards.com/${FEATURED_DEMO_REP_CODE} (or any ID like dreamscards.com/AA0000). Visitors see your partner attribution, tagline, and optional website link across the entire studio.`,
                },
                {
                  index: "02",
                  tone: "crimson" as const,
                  icon: Repeat2,
                  eyebrow: "Viral Recipient Footer",
                  title: "Recipient-to-Builder Loop",
                  body: 'Every delivered card invites recipients to "Send a Free Card"—routing straight back to the builder pre-attributed to the exact same rep across Gen 1, Gen 2, and beyond.',
                },
                {
                  index: "03",
                  tone: "gold" as const,
                  icon: ShieldCheck,
                  eyebrow: "Viral Sharing & Google Sheet",
                  title: "Auto-Saved to Google Drive",
                  body: "As your card goes viral, every person who creates a card under your rep code appears in your Rep Hub Viral Sharing directory and syncs straight to your Google Drive spreadsheet.",
                },
              ].map((step, idx) => {
                const Icon = step.icon;
                const isCrimsonCard = idx === 1;
                return (
                  <GlowCard
                    key={step.index}
                    tone={step.tone}
                    className={
                      isCrimsonCard
                        ? "rounded-2xl border border-[#ef4444]/40 bg-gradient-to-br from-[#58101d] via-[#400b15] to-[#29060d] p-6 text-white shadow-[0_20px_48px_rgba(88,16,29,0.22)]"
                        : "rounded-2xl border border-[#166534]/55 bg-gradient-to-br from-[#0d3320] via-[#092617] to-[#06190f] p-6 text-white shadow-[0_20px_48px_rgba(8,31,20,0.18)]"
                    }
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className={
                          isCrimsonCard
                            ? "flex h-10 w-10 items-center justify-center rounded-xl border border-[#ffdd76]/40 bg-[#ffdd76]/12 text-[#ffdd76]"
                            : "flex h-10 w-10 items-center justify-center rounded-xl border border-[#4ade80]/35 bg-[#16a34a]/20 text-[#86efac]"
                        }
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <span className="font-mono-tech text-xs font-semibold text-white/60">
                        {step.index}
                      </span>
                    </div>

                    <div
                      className={
                        isCrimsonCard
                          ? "mt-5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#fca5a5]"
                          : "mt-5 text-[11px] font-bold uppercase tracking-[0.15em] text-[#86efac]"
                      }
                    >
                      {step.eyebrow}
                    </div>
                    <h3 className="mt-1.5 font-display text-2xl font-bold text-white">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-[13px] leading-relaxed text-emerald-50/80">
                      {step.body}
                    </p>
                  </GlowCard>
                );
              })}
            </div>

            {/* Bottom Rep Hub Conversion Strip */}
            <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4 rounded-2xl border border-[#14532d]/18 bg-white/92 p-5 sm:p-6 shadow-lg">
              <div className="flex items-center gap-3.5">
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#b91c1c] text-[#ffdd76]">
                  <QrCode className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#081f14]">
                    Ready to activate your personal Dreams AI Cards link?
                  </h3>
                  <p className="text-xs sm:text-sm text-[#2b4236]">
                    Set up your Rep ID, customize your partner tagline, and copy
                    your replicated studio link in seconds.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap lg:flex-nowrap shrink-0 items-center gap-2.5 w-full lg:w-auto">
                <button
                  type="button"
                  onClick={scrollToBuilder}
                  className="flex-1 lg:flex-none whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#14532d] px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#166534]"
                >
                  <Sparkles className="h-3.5 w-3.5 text-[#ffdd76]" />
                  Send a Free Card
                </button>
                <Link
                  href={buildRepReplicatedPath(FEATURED_DEMO_REP_CODE)}
                  className="flex-1 lg:flex-none whitespace-nowrap inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#14532d]/25 bg-[#f2faf4] px-4 py-2.5 text-xs font-bold text-[#14532d] hover:bg-[#e2f3e7]"
                >
                  Preview /{FEATURED_DEMO_REP_CODE}
                </Link>
                <button
                  type="button"
                  onClick={openGate}
                  className="flex-1 lg:flex-none whitespace-nowrap inline-flex items-center justify-center gap-2 rounded-xl bg-[#b91c1c] px-5 py-2.5 text-xs font-bold text-[#ffdd76] shadow-md transition-colors hover:bg-[#991b1b]"
                >
                  <span>Open Rep Replication Hub</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Clean Dreams Footer */}
      <footer
        className={cn(
          "border-t py-10 transition-colors",
          isLight
            ? "border-[#14532d]/15 bg-white text-[#2b4236]"
            : "border-white/10 bg-[#04120c] text-emerald-100/65",
        )}
      >
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4 px-4 sm:px-6 lg:px-8 text-xs">
          <div>
            <span
              className={cn(
                "font-bold tracking-[0.14em]",
                isLight ? "text-[#081f14]" : "text-white",
              )}
            >
              DREAMS
            </span>{" "}
            <span
              className={cn(
                "font-display italic text-base",
                isLight ? "text-[#b91c1c]" : "text-[#f3c96c]",
              )}
            >
              AI Cards
            </span>
            <span className={cn("ml-2", isLight ? "text-[#2b4236]/80" : "text-emerald-100/50")}>
              · Holiday, Birthday, Anniversary &amp; All-Occasions AI Card Studio
            </span>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={scrollToBuilder}
              className={cn(
                "font-bold transition-colors",
                isLight
                  ? "text-[#b91c1c] hover:text-[#14532d]"
                  : "text-[#ffdd76] hover:text-white",
              )}
            >
              Send a Free Card
            </button>
            <button
              type="button"
              onClick={openGate}
              className={cn(
                "transition-colors",
                isLight ? "hover:text-[#b91c1c]" : "hover:text-[#fca5a5]",
              )}
            >
              Rep Replication Hub
            </button>
            <Link
              href={buildCardSharePath("christmas-2026-showcase", effectiveDemoRep)}
              className={cn(
                "transition-colors",
                isLight ? "hover:text-[#14532d]" : "hover:text-[#ffdd76]",
              )}
            >
              Christmas 2026 Demo
            </Link>
            <Link
              href={buildCardSharePath("new-years-2027-gala", effectiveDemoRep)}
              className={cn(
                "transition-colors",
                isLight ? "hover:text-[#14532d]" : "hover:text-[#86efac]",
              )}
            >
              New Year&apos;s 2027 Demo
            </Link>
          </div>
        </div>
      </footer>

      {/* Live Preview Modal from Hero 3D Carousel or Occasion Showcase Cards */}
      {previewModalCard && previewModalTemplate && (
        <CardExperiencePlayer
          card={previewModalCard}
          mode="modal"
          autoStartAudio
          onClose={() => setPreviewModalTemplate(null)}
          onCustomizeClick={() =>
            handleCustomizeTemplate(
              previewModalTemplate.template,
              previewModalTemplate.overrideOccasion,
            )
          }
          onViralBuildClick={() =>
            handleCustomizeTemplate(
              previewModalTemplate.template,
              previewModalTemplate.overrideOccasion,
            )
          }
        />
      )}
    </div>
  );
}
