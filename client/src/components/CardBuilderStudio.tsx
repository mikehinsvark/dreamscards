import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookOpen,
  Check,
  Film,
  ImagePlus,
  Lightbulb,
  Link2,
  Loader2,
  Search,
  Sparkles,
  Trash2,
  Upload,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import {
  type AmbientEffectId,
  type BorderStyleId,
  buildTemplateSharePath,
  CARD_TEMPLATES,
  type CardFormatId,
  type CardTemplate,
  type CustomMusicTrack,
  DREAMS_SHARE_TEMPLATES,
  type DreamsShareTemplate,
  encodeCustomMusicAttachment,
  type FontStyleId,
  type MusicTrackId,
  OCCASION_OPTIONS,
  OCCASION_WRITING_SUGGESTIONS,
  type OccasionId,
  renderDreamsTemplateMessage,
  type ThemeId,
  type WritingSuggestion,
} from "@shared/catalog";
import { trpc } from "@/lib/trpc";
import {
  buildPublicSiteUrl,
  resolveApiUrl,
  resolveMediaUrl,
} from "@/lib/runtimeUrls";
import {
  CardExperiencePlayer,
  type PlayableCardData,
} from "./CardExperiencePlayer";
import { StudioMusicPicker } from "./StudioMusicPicker";
import { StudioPhotoSearch } from "./StudioPhotoSearch";
import type { StockPhotoResult } from "@/lib/photoSearch";
import { ShareCardModal } from "./ShareCardModal";
import { GlowCard } from "./GlowCard";
import { cn } from "@/lib/utils";
import { useTheme } from "@/contexts/ThemeContext";
import type { Rep } from "../../../drizzle/schema";

export interface StudioMediaSlide {
  id: string;
  mediaType: "image" | "video";
  storageKey: string;
  url: string;
  mimeType: string;
  caption: string;
}

export interface StudioDraftState {
  occasion: OccasionId;
  cardFormat: CardFormatId;
  title: string;
  subtitle: string;
  recipientName: string;
  senderName: string;
  senderEmail: string;
  senderPhone: string;
  message: string;
  themeId: ThemeId;
  fontStyle: FontStyleId;
  borderStyle: BorderStyleId;
  ambientEffect: AmbientEffectId;
  musicTrackId: MusicTrackId;
  customMusic?: CustomMusicTrack | null;
  media: StudioMediaSlide[];
  activeDreamsTemplateId?: string | null;
}

// 3 curated simple looks — automatically sets matching typography, border & subtle motion
const SIMPLE_LOOKS: {
  id: ThemeId;
  label: string;
  swatch: [string, string, string];
  fontStyle: FontStyleId;
  borderStyle: BorderStyleId;
  ambientEffect: AmbientEffectId;
}[] = [
  {
    id: "emerald-hearth",
    label: "Christmas Evergreen",
    swatch: ["#082d1c", "#22c55e", "#ffdd76"],
    fontStyle: "editorial-serif",
    borderStyle: "gold-foil",
    ambientEffect: "snowfall",
  },
  {
    id: "champagne-gala",
    label: "Holiday Crimson",
    swatch: ["#470d18", "#ef4444", "#ffd97d"],
    fontStyle: "editorial-serif",
    borderStyle: "gold-foil",
    ambientEffect: "gold-sparkles",
  },
  {
    id: "ivory-atelier",
    label: "Snowy Ivory",
    swatch: ["#fcfaf5", "#b91c1c", "#166534"],
    fontStyle: "editorial-serif",
    borderStyle: "double-heirloom",
    ambientEffect: "soft-bokeh",
  },
];

function defaultTrackForOccasion(occasion: OccasionId): MusicTrackId {
  if (occasion === "christmas-2026") return "starlight-hearth";
  if (occasion === "new-years-2027") return "midnight-champagne";
  if (occasion === "birthday") return "golden-candles";
  if (occasion === "anniversary") return "forever-golden-hour";
  return "moments-that-matter";
}

export function templateToStudioDraft(
  template: CardTemplate,
  overrideOccasion?: OccasionId,
): StudioDraftState {
  const effectiveOccasion = overrideOccasion ?? template.occasion;
  const occMeta = OCCASION_OPTIONS.find((o) => o.id === effectiveOccasion);

  return {
    occasion: effectiveOccasion,
    cardFormat: template.format,
    title:
      overrideOccasion && occMeta
        ? occMeta.defaultHeadline
        : template.defaultTitle,
    subtitle:
      overrideOccasion && occMeta
        ? occMeta.defaultSubtitle
        : template.defaultSubtitle,
    recipientName: template.defaultRecipient,
    senderName: template.defaultSender,
    senderEmail: "",
    senderPhone: "",
    message: template.defaultMessage,
    themeId: template.defaultThemeId,
    fontStyle: template.defaultFontStyle,
    borderStyle: template.defaultBorderStyle,
    ambientEffect: template.defaultAmbientEffect,
    musicTrackId: template.defaultMusicTrackId,
    customMusic: null,
    media: [
      {
        id: `tpl-${template.id}`,
        mediaType: "image",
        storageKey: template.coverImage.replace(/^\/manus-storage\//, ""),
        url: template.coverImage,
        mimeType: "image/webp",
        caption: template.sampleCaption,
      },
    ],
    activeDreamsTemplateId: null,
  };
}

export function dreamsTemplateToStudioDraft(
  template: DreamsShareTemplate,
  repCode?: string | null,
  repProfile?: Rep | null,
): StudioDraftState {
  return {
    occasion: template.occasion,
    cardFormat: template.cardFormat,
    title: template.defaultTitle,
    subtitle: template.defaultSubtitle,
    recipientName: template.defaultRecipient,
    senderName: repProfile?.name || template.defaultSender,
    senderEmail: repProfile?.contactEmail || "",
    senderPhone: "",
    message: renderDreamsTemplateMessage(template, repCode),
    themeId: template.defaultThemeId,
    fontStyle: template.defaultFontStyle,
    borderStyle: template.defaultBorderStyle,
    ambientEffect: template.defaultAmbientEffect,
    musicTrackId: template.defaultMusicTrackId,
    customMusic: null,
    media: [
      {
        id: `dreams-tpl-${template.id}`,
        mediaType: "image",
        storageKey: template.coverImage.replace(/^\/manus-storage\//, ""),
        url: template.coverImage,
        mimeType: "image/webp",
        caption: template.sampleCaption,
      },
    ],
    activeDreamsTemplateId: template.id,
  };
}

const AI_TONE_OPTIONS: {
  id: "heartfelt" | "fun" | "family" | "professional";
  label: string;
}[] = [
  { id: "heartfelt", label: "Heartfelt" },
  { id: "family", label: "Family" },
  { id: "fun", label: "Upbeat" },
  { id: "professional", label: "Business" },
];

interface CardBuilderStudioProps {
  loadedDraft: StudioDraftState;
  draftVersion: number;
  repCode: string | null;
  repProfile: Rep | null;
  sourceCardSlug?: string | null;
  playingTrackId: string | null;
  onToggleTrackPreview: (trackId: string, url: string | null) => void;
}

export function CardBuilderStudio({
  loadedDraft,
  draftVersion,
  repCode,
  repProfile,
  sourceCardSlug = null,
  playingTrackId,
  onToggleTrackPreview,
}: CardBuilderStudioProps) {
  const { theme } = useTheme();
  const isLight = theme === "light";
  const [draft, setDraft] = useState<StudioDraftState>(loadedDraft);
  const [uploadingCount, setUploadingCount] = useState(0);
  const [isDragOver, setIsDragOver] = useState(false);
  const [mediaTab, setMediaTab] = useState<"upload" | "search">("upload");
  const [helperTab, setHelperTab] = useState<"suggestions" | "dreams">(
    loadedDraft.activeDreamsTemplateId ? "dreams" : "suggestions",
  );
  const [aiTone, setAiTone] = useState<
    "heartfelt" | "fun" | "family" | "professional"
  >("heartfelt");
  const [copiedTemplateId, setCopiedTemplateId] = useState<string | null>(null);

  const [publishedResult, setPublishedResult] = useState<{
    sharePath: string;
    cardTitle: string;
    recipientName: string;
    repCode: string | null;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Sync external template loads (when user clicks "Use This Card" or "Customize This Card")
  useEffect(() => {
    setDraft((prev) => ({
      ...loadedDraft,
      senderEmail: loadedDraft.senderEmail || prev.senderEmail || "",
      senderPhone: loadedDraft.senderPhone || prev.senderPhone || "",
    }));
    if (loadedDraft.activeDreamsTemplateId) {
      setHelperTab("dreams");
    }
  }, [loadedDraft, draftVersion]);

  const aiGreetingMutation = trpc.ai.generateGreeting.useMutation({
    onSuccess: (data) => {
      setDraft((prev) => ({
        ...prev,
        title: data.title,
        subtitle: data.subtitle,
        message: data.message,
      }));
      toast.success("Fresh AI greeting added to your card!");
    },
    onError: (err) => {
      toast.error(err.message || "Could not write greeting right now.");
    },
  });

  const createCardMutation = trpc.cards.create.useMutation({
    onSuccess: (res) => {
      setPublishedResult({
        sharePath: res.sharePath,
        cardTitle: res.card.title,
        recipientName: res.card.recipientName,
        repCode: res.card.repCode,
      });
      toast.success("Your free AI card link is ready to share!");
    },
    onError: (err) => {
      toast.error(err.message || "Could not publish card. Please check fields.");
    },
  });

  const handleUploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;

    const maxVisualSlides = draft.customMusic ? 19 : 20;
    const remainingSlots = Math.max(0, maxVisualSlides - draft.media.length);
    if (remainingSlots === 0) {
      toast.error(
        `Maximum of ${maxVisualSlides} photos & videos per card reached.`,
      );
      return;
    }

    const batch = files.slice(0, remainingSlots);
    setUploadingCount((c) => c + batch.length);

    for (const file of batch) {
      try {
        const resp = await fetch(resolveApiUrl("/api/media/upload"), {
          method: "POST",
          headers: {
            "Content-Type": file.type || "application/octet-stream",
            "X-File-Name": encodeURIComponent(file.name),
          },
          body: file,
        });

        const data = await resp.json();
        if (!resp.ok) {
          throw new Error(data.error || `Failed to upload ${file.name}`);
        }

        const newSlide: StudioMediaSlide = {
          id: `up-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          mediaType: data.mediaType,
          storageKey: data.key,
          url: data.url,
          mimeType: data.mimeType,
          caption: "",
        };

        setDraft((prev) => ({
          ...prev,
          media: [...prev.media, newSlide],
        }));

        toast.success(
          `Added ${data.mediaType === "video" ? "video" : "photo"}: ${file.name}`,
        );
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : `Upload failed: ${file.name}`,
        );
      } finally {
        setUploadingCount((c) => Math.max(0, c - 1));
      }
    }
  };

  const moveSlide = (index: number, direction: -1 | 1) => {
    setDraft((prev) => {
      const next = [...prev.media];
      const target = index + direction;
      if (target < 0 || target >= next.length) return prev;
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, media: next };
    });
  };

  const removeSlide = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      media: prev.media.filter((m) => m.id !== id),
    }));
  };

  const maxVisualSlides = draft.customMusic ? 19 : 20;

  const handleToggleStockPhoto = (photo: StockPhotoResult) => {
    const existing = draft.media.find((m) => m.url === photo.fullUrl);
    if (existing) {
      setDraft((prev) => ({
        ...prev,
        media: prev.media.filter((m) => m.url !== photo.fullUrl),
      }));
      toast.success("Removed photo from your card.");
      return;
    }

    if (draft.media.length >= maxVisualSlides) {
      toast.error(
        `Maximum of ${maxVisualSlides} photos & videos per card reached.`,
      );
      return;
    }

    const newSlide: StudioMediaSlide = {
      id: `stock-${photo.id}-${Date.now()}`,
      mediaType: "image",
      storageKey: photo.storageKey,
      url: photo.fullUrl,
      mimeType: photo.mimeType,
      caption: "",
    };

    setDraft((prev) => ({
      ...prev,
      media: [...prev.media, newSlide],
    }));
    toast.success("Added free photo to your card!");
  };

  const handleUseStockPhotoAsCover = (photo: StockPhotoResult) => {
    setDraft((prev) => {
      const existingIdx = prev.media.findIndex((m) => m.url === photo.fullUrl);
      if (existingIdx === 0) return prev;

      if (existingIdx > 0) {
        const next = [...prev.media];
        const [moved] = next.splice(existingIdx, 1);
        next.unshift(moved);
        return { ...prev, media: next };
      }

      const newCover: StudioMediaSlide = {
        id: `stock-${photo.id}-${Date.now()}`,
        mediaType: "image",
        storageKey: photo.storageKey,
        url: photo.fullUrl,
        mimeType: photo.mimeType,
        caption: "",
      };

      // If the card only has the untouched default stock template cover, swap it cleanly
      const isUntouchedTemplateCover =
        prev.media.length === 1 &&
        (prev.media[0].id.startsWith("tpl-") ||
          prev.media[0].id.startsWith("dreams-tpl-"));

      if (isUntouchedTemplateCover) {
        return { ...prev, media: [newCover] };
      }

      const limit = prev.customMusic ? 19 : 20;
      return {
        ...prev,
        media: [newCover, ...prev.media].slice(0, limit),
      };
    });
    toast.success("Updated your card's front cover photo!");
  };

  const handleOccasionChange = (nextOcc: OccasionId) => {
    const occMeta = OCCASION_OPTIONS.find((o) => o.id === nextOcc);
    const matchingTpl = CARD_TEMPLATES.find((t) => t.occasion === nextOcc);
    setDraft((prev) => ({
      ...prev,
      occasion: nextOcc,
      title: occMeta?.defaultHeadline ?? prev.title,
      subtitle: occMeta?.defaultSubtitle ?? prev.subtitle,
      musicTrackId:
        matchingTpl?.defaultMusicTrackId ?? defaultTrackForOccasion(nextOcc),
      customMusic: prev.customMusic ?? null,
      activeDreamsTemplateId: null,
    }));
  };

  const handleApplySuggestion = (suggestion: WritingSuggestion) => {
    setDraft((prev) => ({
      ...prev,
      title: suggestion.title,
      subtitle: suggestion.subtitle,
      message: suggestion.message,
      activeDreamsTemplateId: null,
    }));
    setAiTone(suggestion.tone);
    toast.success(`Loaded "${suggestion.label}" greeting suggestion!`);
  };

  const handleApplyDreamsTemplate = (tpl: DreamsShareTemplate) => {
    const next = dreamsTemplateToStudioDraft(tpl, repCode, repProfile);
    setDraft((prev) => ({
      ...next,
      recipientName:
        prev.recipientName &&
        prev.recipientName !== "Dear Friends & Family" &&
        prev.recipientName !== "Dear Friend" &&
        prev.recipientName !== "Dear Partner" &&
        prev.recipientName !== "Dear Teammate"
          ? prev.recipientName
          : next.recipientName,
      senderName:
        prev.senderName &&
        prev.senderName !== "With love from our home to yours" &&
        prev.senderName !== "Your DREAMS Partner"
          ? prev.senderName
          : next.senderName,
      senderEmail: prev.senderEmail || next.senderEmail,
      senderPhone: prev.senderPhone || next.senderPhone,
    }));
    toast.success(`Loaded DREAMS template: ${tpl.shortLabel}!`);
  };

  const handleCopyTemplateShareLink = async (tpl: DreamsShareTemplate) => {
    const shareUrl = buildPublicSiteUrl(buildTemplateSharePath(tpl.id, repCode));
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopiedTemplateId(tpl.id);
      window.setTimeout(() => setCopiedTemplateId(null), 2000);
      toast.success(`Copied shareable link for "${tpl.shortLabel}"!`);
    } catch {
      toast.error("Could not copy template link.");
    }
  };

  const currentSuggestions =
    OCCASION_WRITING_SUGGESTIONS[draft.occasion] ??
    OCCASION_WRITING_SUGGESTIONS["christmas-2026"];

  const activeDreamsTemplate = draft.activeDreamsTemplateId
    ? DREAMS_SHARE_TEMPLATES.find((t) => t.id === draft.activeDreamsTemplateId) ??
      null
    : null;

  const handlePublishCard = () => {
    if (!draft.title.trim()) {
      toast.error("Please add a headline for your card.");
      return;
    }
    if (!draft.recipientName.trim() || !draft.senderName.trim()) {
      toast.error("Please include both To and From names.");
      return;
    }
    if (!draft.message.trim()) {
      toast.error("Please write or AI-generate a greeting message.");
      return;
    }

    const maxVisualSlides = draft.customMusic ? 19 : 20;
    const mediaPayload = draft.media
      .slice(0, maxVisualSlides)
      .map((item, idx) => ({
        mediaType: item.mediaType,
        storageKey: item.storageKey,
        url: item.url,
        mimeType: item.mimeType,
        caption: item.caption.trim() || null,
        sortOrder: idx,
      }));

    if (draft.customMusic?.url) {
      mediaPayload.push(encodeCustomMusicAttachment(draft.customMusic));
    }

    createCardMutation.mutate({
      occasion: draft.occasion,
      cardFormat: draft.cardFormat,
      title: draft.title.trim(),
      subtitle: draft.subtitle.trim() || null,
      recipientName: draft.recipientName.trim(),
      senderName: draft.senderName.trim(),
      senderEmail: draft.senderEmail.trim() || null,
      senderPhone: draft.senderPhone.trim() || null,
      message: draft.message.trim(),
      themeId: draft.themeId,
      fontStyle: draft.fontStyle,
      borderStyle: draft.borderStyle,
      ambientEffect: draft.ambientEffect,
      musicTrackId: draft.musicTrackId,
      repCode: repCode ?? null,
      sourceCardSlug: sourceCardSlug ?? null,
      media: mediaPayload,
    });
  };

  const previewCard: PlayableCardData = {
    occasion: draft.occasion,
    cardFormat: draft.cardFormat,
    title: draft.title || "Your Card Title",
    subtitle: draft.subtitle,
    recipientName: draft.recipientName || "Recipient",
    senderName: draft.senderName || "Sender",
    message: draft.message || "Write or AI-generate your greeting...",
    themeId: draft.themeId,
    fontStyle: draft.fontStyle,
    borderStyle: draft.borderStyle,
    ambientEffect: draft.ambientEffect,
    musicTrackId: draft.musicTrackId,
    customMusic: draft.customMusic ?? null,
    media: draft.media,
    repCode,
    repProfile,
  };

  const labelClass = cn(
    "block text-[11px] font-semibold uppercase tracking-[0.14em] mb-1.5",
    isLight ? "text-[#14532d]" : "text-emerald-100/80",
  );

  const inputClass = cn(
    "w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none focus:border-[#dc2626]",
    isLight
      ? "border-[#14532d]/20 bg-[#f9fbf9] text-[#081f14] placeholder:text-[#2b4236]/45"
      : "border-white/15 bg-[#04120c]/90 text-white placeholder:text-emerald-200/40",
  );

  return (
    <section
      id="builder"
      className={cn(
        "dreams-dark-section relative scroll-mt-16 py-16 sm:py-22 transition-colors",
        isLight ? "text-[#081f14]" : "text-white",
      )}
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Studio Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5 mb-9">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold uppercase tracking-[0.18em]">
              <span
                className={cn(
                  "font-mono-tech rounded-md px-2 py-0.5 text-[11px]",
                  isLight
                    ? "bg-[#b91c1c] text-[#ffdd76]"
                    : "border border-[#ef4444]/40 bg-[#dc2626]/22 text-[#fecaca]",
                )}
              >
                07
              </span>
              <span className={isLight ? "text-[#14532d]" : "text-[#86efac]"}>
                Send a Free Card · Quick 3-Step Studio
              </span>
              {repCode && (
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 font-mono-tech text-[10px]",
                    isLight
                      ? "border-[#14532d]/30 bg-[#e8f5ec] text-[#14532d]"
                      : "border-[#4ade80]/40 bg-[#16a34a]/20 text-[#86efac]",
                  )}
                >
                  ◈ REP {repCode}
                </span>
              )}
              {sourceCardSlug && (
                <span
                  className={cn(
                    "rounded-full border px-2.5 py-0.5 text-[10px] font-semibold",
                    isLight
                      ? "border-[#b91c1c]/30 bg-[#fff5f5] text-[#b91c1c]"
                      : "border-[#ffdd76]/35 bg-[#ffdd76]/12 text-[#ffdd76]",
                  )}
                >
                  ✦ Inspired by a Shared Card
                </span>
              )}
            </div>
            <h2
              className={cn(
                "mt-3 font-display text-4xl sm:text-5xl font-bold leading-[1.08]",
                isLight ? "text-[#081f14]" : "text-white",
              )}
            >
              Keep it simple.{" "}
              <span
                className={cn(
                  "italic font-semibold",
                  isLight ? "text-[#b91c1c]" : "text-[#f3c96c]",
                )}
              >
                Send a free card in seconds.
              </span>
            </h2>
          </div>

          <p
            className={cn(
              "max-w-md text-sm leading-relaxed",
              isLight ? "text-[#2b4236]" : "text-emerald-100/80",
            )}
          >
            Write or AI-generate your note, add photos or a short video, choose a
            song, and tap Send—no extra settings to fuss over.
          </p>
        </div>

        {/* Two-Column Split Studio: Simple 3-Step Form + Live Preview */}
        <div className="grid grid-cols-1 lg:grid-cols-[1.06fr_0.94fr] gap-7 items-start">
          {/* LEFT: Single-Screen 3-Step Builder */}
          <GlowCard
            tone="crimson"
            className={cn(
              "rounded-3xl border p-5 sm:p-6 space-y-6 transition-colors",
              isLight
                ? "border-[#14532d]/18 bg-white/96 text-[#081f14] shadow-[0_20px_50px_rgba(8,31,20,0.12)]"
                : "border-white/12 bg-[#0a2417]/94 text-white shadow-[0_24px_64px_rgba(0,0,0,0.5)]",
            )}
          >
            {/* STEP 1 · MESSAGE */}
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#b91c1c] font-mono-tech text-[11px] font-bold text-[#ffdd76]">
                  1
                </span>
                <h3 className="text-sm font-bold tracking-wide">
                  Who &amp; What
                </h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="studio-occasion" className={labelClass}>
                    Occasion
                  </label>
                  <select
                    id="studio-occasion"
                    value={draft.occasion}
                    onChange={(e) =>
                      handleOccasionChange(e.target.value as OccasionId)
                    }
                    className={inputClass}
                  >
                    {OCCASION_OPTIONS.map((opt) => (
                      <option
                        key={opt.id}
                        value={opt.id}
                        className={isLight ? "bg-white text-[#081f14]" : "bg-[#0a2417]"}
                      >
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="studio-title" className={labelClass}>
                    Card Headline
                  </label>
                  <input
                    id="studio-title"
                    type="text"
                    value={draft.title}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, title: e.target.value }))
                    }
                    placeholder="Merry Christmas 2026"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="studio-recipient" className={labelClass}>
                    To (Recipient)
                  </label>
                  <input
                    id="studio-recipient"
                    type="text"
                    value={draft.recipientName}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        recipientName: e.target.value,
                      }))
                    }
                    placeholder="e.g. Sarah & David"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="studio-sender" className={labelClass}>
                    From (Your Name)
                  </label>
                  <input
                    id="studio-sender"
                    type="text"
                    value={draft.senderName}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        senderName: e.target.value,
                      }))
                    }
                    placeholder="e.g. The Morgan Family"
                    className={inputClass}
                  />
                </div>
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                  <label
                    htmlFor="studio-message"
                    className={cn(
                      "text-[11px] font-semibold uppercase tracking-[0.14em]",
                      isLight ? "text-[#14532d]" : "text-emerald-100/80",
                    )}
                  >
                    Your Greeting
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <div
                      className={cn(
                        "inline-flex items-center rounded-full border p-0.5 text-[10px]",
                        isLight
                          ? "border-[#14532d]/20 bg-[#f2faf4]"
                          : "border-white/12 bg-[#04120c]/85",
                      )}
                    >
                      {AI_TONE_OPTIONS.map((t) => (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setAiTone(t.id)}
                          className={cn(
                            "rounded-full px-2 py-0.5 font-semibold transition-colors",
                            aiTone === t.id
                              ? isLight
                                ? "bg-[#14532d] text-white"
                                : "bg-[#16a34a]/35 text-[#86efac]"
                              : isLight
                                ? "text-[#2b4236] hover:text-[#081f14]"
                                : "text-emerald-100/65 hover:text-white",
                          )}
                        >
                          {t.label}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      disabled={aiGreetingMutation.isPending}
                      onClick={() =>
                        aiGreetingMutation.mutate({
                          occasion: draft.occasion,
                          tone: aiTone,
                          recipientName: draft.recipientName,
                          senderName: draft.senderName,
                          currentDraft: draft.message || undefined,
                          mode: draft.message.trim() ? "polish" : "generate",
                        })
                      }
                      className={cn(
                        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-bold transition-colors disabled:opacity-50",
                        isLight
                          ? "border-[#14532d] bg-[#14532d] text-white hover:bg-[#166534]"
                          : "border-[#4ade80]/50 bg-[#16a34a]/22 text-[#86efac] hover:bg-[#16a34a]/35 hover:text-white",
                      )}
                    >
                      {aiGreetingMutation.isPending ? (
                        <Loader2 className="h-3 w-3 animate-spin" />
                      ) : (
                        <Wand2 className="h-3 w-3" />
                      )}
                      {draft.message.trim() ? "AI Polish Note" : "AI Write Greeting"}
                    </button>
                  </div>
                </div>

                {/* Need Help Writing? Instant Suggestions & 11 Shareable DREAMS Templates */}
                <div
                  className={cn(
                    "mb-2.5 rounded-2xl border p-3 transition-colors",
                    isLight
                      ? "border-[#14532d]/18 bg-[#f4faf6]"
                      : "border-white/12 bg-[#04120c]/72",
                  )}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                    <div className="inline-flex items-center gap-1 rounded-xl border border-current/10 bg-black/5 p-0.5">
                      <button
                        type="button"
                        onClick={() => setHelperTab("suggestions")}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all",
                          helperTab === "suggestions"
                            ? isLight
                              ? "bg-[#14532d] text-white shadow-sm"
                              : "bg-[#16a34a]/30 text-[#86efac]"
                            : isLight
                              ? "text-[#2b4236] hover:text-[#081f14]"
                              : "text-emerald-100/70 hover:text-white",
                        )}
                      >
                        <Lightbulb className="h-3 w-3" />
                        Quick Suggestions
                      </button>
                      <button
                        type="button"
                        onClick={() => setHelperTab("dreams")}
                        className={cn(
                          "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all",
                          helperTab === "dreams"
                            ? "bg-gradient-to-r from-[#dc2626] to-[#b91c1c] text-white shadow-sm"
                            : isLight
                              ? "text-[#b91c1c] hover:bg-[#fff5f5]"
                              : "text-[#ffdd76] hover:text-white",
                        )}
                      >
                        <BookOpen className="h-3 w-3" />
                        DREAMS Templates ({DREAMS_SHARE_TEMPLATES.length})
                      </button>
                    </div>

                    {activeDreamsTemplate && (
                      <button
                        type="button"
                        onClick={() =>
                          void handleCopyTemplateShareLink(activeDreamsTemplate)
                        }
                        className={cn(
                          "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[10.5px] font-bold transition-colors",
                          isLight
                            ? "border-[#b91c1c]/30 bg-[#fff5f5] text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white"
                            : "border-[#ffdd76]/40 bg-[#ffdd76]/12 text-[#ffdd76] hover:bg-[#ffdd76]/20",
                        )}
                      >
                        {copiedTemplateId === activeDreamsTemplate.id ? (
                          <Check className="h-3 w-3 text-[#4ade80]" />
                        ) : (
                          <Link2 className="h-3 w-3" />
                        )}
                        Share &ldquo;{activeDreamsTemplate.shortLabel}&rdquo;
                      </button>
                    )}
                  </div>

                  {helperTab === "suggestions" ? (
                    <div className="space-y-1.5">
                      <p
                        className={cn(
                          "text-[11px]",
                          isLight ? "text-[#2b4236]" : "text-emerald-100/70",
                        )}
                      >
                        Tap any ready-made suggestion below to fill your card—then tweak any word you like:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {currentSuggestions.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => handleApplySuggestion(s)}
                            className={cn(
                              "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold transition-all active:scale-[0.98]",
                              isLight
                                ? "border-[#14532d]/22 bg-white text-[#14532d] hover:border-[#b91c1c] hover:bg-[#fff5f5] hover:text-[#b91c1c]"
                                : "border-white/15 bg-[#0a2417] text-emerald-50 hover:border-[#ffdd76]/60 hover:text-[#ffdd76]",
                            )}
                          >
                            <Sparkles className="h-2.5 w-2.5 opacity-75" />
                            {s.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <p
                        className={cn(
                          "text-[11px]",
                          isLight ? "text-[#2b4236]" : "text-emerald-100/70",
                        )}
                      >
                        Tap any DREAMS template to load its cover artwork, message &amp; your replicated links:
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-52 overflow-y-auto pr-1">
                        {DREAMS_SHARE_TEMPLATES.map((tpl) => {
                          const isSelected = draft.activeDreamsTemplateId === tpl.id;
                          return (
                            <div
                              key={tpl.id}
                              className={cn(
                                "flex items-center justify-between gap-2 rounded-xl border p-1.5 pr-2 transition-all",
                                isSelected
                                  ? isLight
                                    ? "border-[#b91c1c] bg-[#fff5f5]"
                                    : "border-[#ffdd76]/70 bg-[#ffdd76]/12"
                                  : isLight
                                    ? "border-[#14532d]/16 bg-white hover:border-[#b91c1c]/45"
                                    : "border-white/12 bg-[#0a2417]/85 hover:border-[#4ade80]/50",
                              )}
                            >
                              <button
                                type="button"
                                onClick={() => handleApplyDreamsTemplate(tpl)}
                                className="flex min-w-0 flex-1 items-center gap-2 text-left"
                              >
                                <img
                                  src={resolveMediaUrl(tpl.coverImage)}
                                  alt={tpl.shortLabel}
                                  className="h-9 w-8 shrink-0 rounded-lg object-cover border border-white/15"
                                />
                                <div className="min-w-0">
                                  <div className="flex items-center gap-1">
                                    {tpl.isFlagship && (
                                      <span className="text-[10px] text-[#f59e0b]">
                                        ✦
                                      </span>
                                    )}
                                    <span className="truncate text-[11.5px] font-bold">
                                      {tpl.shortLabel}
                                    </span>
                                  </div>
                                  <p className="truncate text-[10px] opacity-65">
                                    {tpl.badge}
                                  </p>
                                </div>
                              </button>
                              <button
                                type="button"
                                title={`Copy shareable link for ${tpl.shortLabel}`}
                                aria-label={`Copy shareable link for ${tpl.shortLabel}`}
                                onClick={() => void handleCopyTemplateShareLink(tpl)}
                                className={cn(
                                  "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border transition-colors",
                                  isLight
                                    ? "border-[#14532d]/20 bg-[#f9fbf9] text-[#14532d] hover:bg-[#14532d] hover:text-white"
                                    : "border-white/15 bg-white/5 text-[#86efac] hover:border-[#ffdd76] hover:text-[#ffdd76]",
                                )}
                              >
                                {copiedTemplateId === tpl.id ? (
                                  <Check className="h-3 w-3" />
                                ) : (
                                  <Link2 className="h-3 w-3" />
                                )}
                              </button>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <textarea
                  id="studio-message"
                  rows={draft.message.length > 360 ? 7 : 4}
                  value={draft.message}
                  onChange={(e) =>
                    setDraft((prev) => ({ ...prev, message: e.target.value }))
                  }
                  placeholder="Tap a Quick Suggestion or DREAMS Template above, write your own note, or tap AI Write Greeting..."
                  className={cn(inputClass, "leading-relaxed")}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="studio-sender-email" className={labelClass}>
                    Your Email{" "}
                    <span className="opacity-65 normal-case">(optional)</span>
                  </label>
                  <input
                    id="studio-sender-email"
                    type="email"
                    value={draft.senderEmail}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        senderEmail: e.target.value,
                      }))
                    }
                    placeholder="you@example.com"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label htmlFor="studio-sender-phone" className={labelClass}>
                    Mobile{" "}
                    <span className="opacity-65 normal-case">(optional)</span>
                  </label>
                  <input
                    id="studio-sender-phone"
                    type="tel"
                    value={draft.senderPhone}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        senderPhone: e.target.value,
                      }))
                    }
                    placeholder="(555) 123-4567"
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* STEP 2 · PHOTOS & VIDEOS */}
            <div
              className={cn(
                "space-y-3.5 border-t pt-5",
                isLight ? "border-[#14532d]/15" : "border-white/10",
              )}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#14532d] font-mono-tech text-[11px] font-bold text-[#ffdd76]">
                    2
                  </span>
                  <h3 className="text-sm font-bold tracking-wide">
                    Photos &amp; Short Videos ({draft.media.length})
                  </h3>
                </div>
                <div className="inline-flex items-center gap-1 rounded-xl border border-current/10 bg-black/5 p-0.5">
                  <button
                    type="button"
                    onClick={() => setMediaTab("upload")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all",
                      mediaTab === "upload"
                        ? isLight
                          ? "bg-[#14532d] text-white shadow-sm"
                          : "bg-[#16a34a]/30 text-[#86efac]"
                        : isLight
                          ? "text-[#2b4236] hover:text-[#081f14]"
                          : "text-emerald-100/70 hover:text-white",
                    )}
                  >
                    <Upload className="h-3 w-3" />
                    Upload Files
                  </button>
                  <button
                    type="button"
                    onClick={() => setMediaTab("search")}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all",
                      mediaTab === "search"
                        ? "bg-gradient-to-r from-[#dc2626] to-[#b91c1c] text-white shadow-sm"
                        : isLight
                          ? "text-[#b91c1c] hover:bg-[#fff5f5]"
                          : "text-[#ffdd76] hover:text-white",
                    )}
                  >
                    <Search className="h-3 w-3" />
                    Search Photos
                  </button>
                </div>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm,video/quicktime"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files?.length) {
                    void handleUploadFiles(e.target.files);
                    e.target.value = "";
                  }
                }}
              />

              <div
                onDragEnter={(e) => {
                  e.preventDefault();
                  setIsDragOver(true);
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "copy";
                  if (!isDragOver) setIsDragOver(true);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node)) {
                    setIsDragOver(false);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  setIsDragOver(false);
                  if (e.dataTransfer.files?.length) {
                    void handleUploadFiles(e.dataTransfer.files);
                  }
                }}
                className={cn(
                  "rounded-2xl border p-4 transition-all",
                  isDragOver
                    ? "border-2 border-dashed border-[#ef4444] bg-[#dc2626]/15 ring-2 ring-[#ef4444]/30"
                    : mediaTab === "upload"
                      ? isLight
                        ? "border-2 border-dashed border-[#14532d]/28 bg-[#f2faf4]"
                        : "border-2 border-dashed border-[#4ade80]/30 bg-[#04120c]/70"
                      : isLight
                        ? "border-[#14532d]/18 bg-[#f4faf6]"
                        : "border-white/12 bg-[#04120c]/72",
                )}
              >
                {mediaTab === "upload" ? (
                  /* Always-visible clickable Drag & Drop + Local File instructions */
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className={cn(
                        "flex flex-1 flex-col sm:flex-row items-center justify-center sm:justify-start gap-3 rounded-xl px-2 py-1.5 text-center sm:text-left transition-colors",
                        isLight ? "hover:bg-[#14532d]/6" : "hover:bg-white/5",
                      )}
                    >
                      <span
                        className={cn(
                          "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border",
                          isDragOver
                            ? "border-[#ef4444] bg-[#dc2626] text-white"
                            : isLight
                              ? "border-[#b91c1c]/25 bg-white text-[#b91c1c]"
                              : "border-[#ffdd76]/35 bg-[#0a2417] text-[#ffdd76]",
                        )}
                      >
                        {uploadingCount > 0 ? (
                          <Loader2 className="h-5 w-5 animate-spin" />
                        ) : (
                          <Upload className="h-5 w-5" />
                        )}
                      </span>
                      <div className="min-w-0">
                        <p
                          className={cn(
                            "text-xs sm:text-[13px] font-bold leading-snug",
                            isLight ? "text-[#081f14]" : "text-white",
                          )}
                        >
                          {isDragOver
                            ? "Drop your photos or short videos here to upload"
                            : "Drag & drop photos or videos here, or click to browse local files"}
                        </p>
                        <p
                          className={cn(
                            "mt-0.5 text-[11px]",
                            isLight ? "text-[#2b4236]" : "text-emerald-100/70",
                          )}
                        >
                          Supports JPG, PNG, WebP, GIF (15 MB) &amp; MP4, MOV,
                          WebM videos (30 MB) · Select multiple at once
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#b91c1c] px-3.5 py-2 text-xs font-bold text-white hover:brightness-110"
                    >
                      {uploadingCount > 0 ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Upload className="h-3.5 w-3.5 text-[#ffdd76]" />
                      )}
                      {uploadingCount > 0 ? "Uploading..." : "Choose Files"}
                    </button>
                  </div>
                ) : (
                  <StudioPhotoSearch
                    isLight={isLight}
                    occasion={draft.occasion}
                    selectedUrls={draft.media.map((m) => m.url)}
                    coverUrl={draft.media[0]?.url ?? null}
                    remainingSlots={Math.max(
                      0,
                      maxVisualSlides - draft.media.length,
                    )}
                    onTogglePhoto={handleToggleStockPhoto}
                    onUseAsCover={handleUseStockPhotoAsCover}
                  />
                )}

                {draft.media.length > 0 && (
                  <div
                    className={cn(
                      "mt-3.5 border-t pt-3",
                      isLight ? "border-[#14532d]/15" : "border-white/10",
                    )}
                  >
                    <p
                      className={cn(
                        "mb-2 text-[10px] font-semibold uppercase tracking-[0.12em]",
                        isLight ? "text-[#14532d]/80" : "text-emerald-100/65",
                      )}
                    >
                      On your card ({draft.media.length}/{maxVisualSlides}) ·
                      Slide #1 is the cover · Use ↑↓ to reorder
                    </p>
                    <div className="flex flex-wrap items-center gap-2.5">
                      {draft.media.map((slide, idx) => (
                        <div
                          key={slide.id}
                          className={cn(
                            "flex items-center gap-2 rounded-xl border p-1.5 pr-2",
                            isLight
                              ? "border-[#14532d]/18 bg-white"
                              : "border-white/12 bg-[#0a2417]",
                          )}
                        >
                          <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-lg bg-black">
                            {slide.mediaType === "video" ? (
                              <div className="flex h-full w-full items-center justify-center text-[#fca5a5]">
                                <Film className="h-4 w-4" />
                              </div>
                            ) : (
                              <img
                                src={resolveMediaUrl(slide.url)}
                                alt={`Slide ${idx + 1}`}
                                className="h-full w-full object-cover"
                              />
                            )}
                            <span className="absolute left-0.5 top-0.5 rounded bg-black/75 px-1 font-mono-tech text-[9px] text-[#ffdd76]">
                              {idx + 1}
                            </span>
                          </div>
                          <div className="flex flex-col gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => moveSlide(idx, -1)}
                              aria-label="Move slide earlier"
                              className="rounded p-0.5 opacity-70 hover:opacity-100 disabled:opacity-25"
                            >
                              <ArrowUp className="h-3 w-3" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === draft.media.length - 1}
                              onClick={() => moveSlide(idx, 1)}
                              aria-label="Move slide later"
                              className="rounded p-0.5 opacity-70 hover:opacity-100 disabled:opacity-25"
                            >
                              <ArrowDown className="h-3 w-3" />
                            </button>
                          </div>
                          <button
                            type="button"
                            onClick={() => removeSlide(slide.id)}
                            aria-label="Remove slide"
                            className="rounded-lg p-1 text-red-400 hover:bg-red-500/15"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ))}

                      {draft.media.length < maxVisualSlides && (
                        <button
                          type="button"
                          onClick={() => fileInputRef.current?.click()}
                          className={cn(
                            "inline-flex h-[58px] items-center gap-1.5 rounded-xl border border-dashed px-3.5 text-xs font-bold transition-colors",
                            isLight
                              ? "border-[#b91c1c]/40 bg-white/80 text-[#b91c1c] hover:bg-[#fff5f5]"
                              : "border-[#ffdd76]/35 bg-[#0a2417]/70 text-[#ffdd76] hover:border-[#ffdd76] hover:bg-[#0a2417]",
                          )}
                        >
                          <ImagePlus className="h-4 w-4" />
                          <span>Add More</span>
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* STEP 3 · SONG & SIMPLE LOOK */}
            <div
              className={cn(
                "space-y-4 border-t pt-5",
                isLight ? "border-[#14532d]/15" : "border-white/10",
              )}
            >
              <div className="flex items-center gap-2">
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#b91c1c] font-mono-tech text-[11px] font-bold text-[#ffdd76]">
                  3
                </span>
                <h3 className="text-sm font-bold tracking-wide">
                  Pick a Song &amp; Look
                </h3>
              </div>

              {/* 3 Simple Signature Card Looks */}
              <div className="grid grid-cols-3 gap-2">
                {SIMPLE_LOOKS.map((look) => {
                  const active = draft.themeId === look.id;
                  return (
                    <button
                      key={look.id}
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          themeId: look.id,
                          fontStyle: look.fontStyle,
                          borderStyle: look.borderStyle,
                          ambientEffect: look.ambientEffect,
                        }))
                      }
                      className={cn(
                        "flex flex-col items-start rounded-xl border p-2.5 text-left transition-all",
                        active
                          ? isLight
                            ? "border-[#b91c1c] bg-[#fff5f5]"
                            : "border-[#ffdd76] bg-[#ffdd76]/12"
                          : isLight
                            ? "border-[#14532d]/18 bg-[#f9fbf9] hover:border-[#14532d]/45"
                            : "border-white/12 bg-[#04120c]/75 hover:border-white/30",
                      )}
                    >
                      <div className="flex items-center gap-1 mb-1.5">
                        {look.swatch.map((hex, i) => (
                          <span
                            key={i}
                            style={{ backgroundColor: hex }}
                            className="h-3 w-3 rounded-full border border-black/20"
                          />
                        ))}
                      </div>
                      <span className="text-[11px] font-bold leading-tight">
                        {look.label}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Music Tracks */}
              <StudioMusicPicker
                isLight={isLight}
                selectedTrackId={draft.musicTrackId}
                selectedCustomMusic={draft.customMusic ?? null}
                playingTrackId={playingTrackId}
                onSelectBuiltInTrack={(trackId) =>
                  setDraft((prev) => ({
                    ...prev,
                    musicTrackId: trackId,
                    customMusic: null,
                  }))
                }
                onSelectCustomMusic={(song) =>
                  setDraft((prev) => ({
                    ...prev,
                    customMusic: song,
                  }))
                }
                onToggleTrackPreview={onToggleTrackPreview}
              />
            </div>

            {/* Publish CTA */}
            <div
              className={cn(
                "flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-t pt-5",
                isLight ? "border-[#14532d]/15" : "border-white/12",
              )}
            >
              <div
                className={cn(
                  "text-xs",
                  isLight ? "text-[#2b4236]" : "text-emerald-100/80",
                )}
              >
                {repCode ? (
                  <span>
                    100% Free · Credited to{" "}
                    <strong
                      className={cn(
                        "font-mono-tech",
                        isLight ? "text-[#14532d]" : "text-[#86efac]",
                      )}
                    >
                      REP {repCode}
                    </strong>
                    .
                  </span>
                ) : (
                  <span>100% Free · Instant share link &amp; QR code.</span>
                )}
              </div>

              <button
                type="button"
                disabled={createCardMutation.isPending || uploadingCount > 0}
                onClick={handlePublishCard}
                className="inline-flex shrink-0 whitespace-nowrap items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#b91c1c] px-6 py-3 text-sm font-extrabold text-white shadow-[0_0_28px_rgba(220,38,38,0.42)] ring-1 ring-[#ffdd76]/45 transition-all hover:brightness-110 active:scale-[0.98] disabled:opacity-60"
              >
                {createCardMutation.isPending ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Publishing Card...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4 text-[#ffdd76]" />
                    Send Free Card &amp; Get Link
                  </>
                )}
              </button>
            </div>
          </GlowCard>

          {/* RIGHT: Live Interactive Preview */}
          <div className="lg:sticky lg:top-20 space-y-3">
            <div className="flex items-center justify-between px-1">
              <span
                className={cn(
                  "text-[11px] font-bold uppercase tracking-[0.16em]",
                  isLight ? "text-[#b91c1c]" : "text-[#fca5a5]",
                )}
              >
                Live Interactive Preview
              </span>
              <span
                className={cn(
                  "text-[11px]",
                  isLight ? "text-[#2b4236]" : "text-emerald-100/65",
                )}
              >
                Flip card or switch to slideshow live
              </span>
            </div>

            <CardExperiencePlayer
              card={previewCard}
              mode="embedded"
              autoStartAudio={false}
            />
          </div>
        </div>
      </div>

      {/* Share & QR Modal after Publishing */}
      {publishedResult && (
        <ShareCardModal
          open={Boolean(publishedResult)}
          sharePath={publishedResult.sharePath}
          cardTitle={publishedResult.cardTitle}
          recipientName={publishedResult.recipientName}
          repCode={publishedResult.repCode}
          onClose={() => setPublishedResult(null)}
        />
      )}
    </section>
  );
}
