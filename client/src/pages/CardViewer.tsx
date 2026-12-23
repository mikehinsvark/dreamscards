import React, { useMemo } from "react";
import { useLocation } from "wouter";
import { Loader2, RefreshCw } from "lucide-react";
import {
  type AmbientEffectId,
  type BorderStyleId,
  buildViralBuilderPath,
  type CardFormatId,
  type FontStyleId,
  type MusicTrackId,
  splitCardMediaAndCustomMusic,
  type ThemeId,
} from "@shared/catalog";
import { trpc } from "@/lib/trpc";
import {
  CardExperiencePlayer,
  type PlayableCardData,
} from "@/components/CardExperiencePlayer";
import NotFound from "./NotFound";

interface CardViewerProps {
  slug: string;
  routeRepCode?: string | null;
}

export default function CardViewer({ slug, routeRepCode }: CardViewerProps) {
  const [, setLocation] = useLocation();

  const cardQuery = trpc.cards.getBySlug.useQuery(
    {
      slug,
      routeRepCode: routeRepCode ?? null,
      trackView: true,
    },
    {
      retry: false,
      refetchOnWindowFocus: false,
    },
  );

  const trackViral = trpc.cards.trackViralClick.useMutation();

  const playableCard = useMemo<PlayableCardData | null>(() => {
    const data = cardQuery.data;
    if (!data) return null;
    const { visualMedia, customMusic } = splitCardMediaAndCustomMusic(
      data.media,
    );
    return {
      slug: data.card.slug,
      occasion: data.card.occasion,
      cardFormat: data.card.cardFormat as CardFormatId,
      title: data.card.title,
      subtitle: data.card.subtitle,
      recipientName: data.card.recipientName,
      senderName: data.card.senderName,
      message: data.card.message,
      themeId: data.card.themeId as ThemeId,
      fontStyle: data.card.fontStyle as FontStyleId,
      borderStyle: data.card.borderStyle as BorderStyleId,
      ambientEffect: data.card.ambientEffect as AmbientEffectId,
      musicTrackId: data.card.musicTrackId as MusicTrackId,
      customMusic,
      media: visualMedia.map((m) => ({
        id: m.id,
        mediaType: m.mediaType,
        url: m.url,
        caption: m.caption,
      })),
      repCode: data.effectiveRepCode,
      repProfile: data.rep,
    };
  }, [cardQuery.data]);

  if (cardQuery.isLoading) {
    return (
      <div className="dreams-cosmic-bg flex min-h-screen flex-col items-center justify-center p-6 text-white">
        <div className="dreams-top-bar fixed inset-x-0 top-0" />
        <Loader2 className="h-9 w-9 animate-spin text-[#ef4444]" />
        <p className="mt-4 font-display text-2xl text-[#f3c96c]">
          Opening your Dreams AI Card...
        </p>
      </div>
    );
  }

  if (cardQuery.error?.data?.code === "NOT_FOUND") {
    return <NotFound />;
  }

  if (cardQuery.isError || !playableCard) {
    return (
      <div className="dreams-cosmic-bg flex min-h-screen flex-col items-center justify-center p-6 text-center text-white">
        <h1 className="font-display text-3xl font-bold">
          Unable to load this card right now
        </h1>
        <p className="mt-2 max-w-md text-sm text-slate-300">
          {cardQuery.error?.message || "A temporary connection error occurred."}
        </p>
        <button
          type="button"
          onClick={() => cardQuery.refetch()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#b91c1c] px-5 py-2.5 text-xs font-bold text-white"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          Try Again
        </button>
      </div>
    );
  }

  const handleViralBuildClick = async () => {
    const effectiveRep = cardQuery.data?.effectiveRepCode ?? routeRepCode ?? null;
    try {
      const res = await trackViral.mutateAsync({
        slug,
        repCode: effectiveRep,
      });
      const dest =
        res.viralBuilderPath || buildViralBuilderPath(effectiveRep, slug);
      window.location.href = dest;
    } catch {
      setLocation(buildViralBuilderPath(effectiveRep, slug));
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#04120c]">
      <div className="dreams-top-bar fixed inset-x-0 top-0 z-50" />
      <CardExperiencePlayer
        card={playableCard}
        mode="fullscreen"
        autoStartAudio
        onViralBuildClick={handleViralBuildClick}
      />
    </div>
  );
}
