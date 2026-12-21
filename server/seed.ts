import { CARD_TEMPLATES, FEATURED_DEMO_REP_CODE } from "../shared/catalog";
import * as db from "./db";

const SAMPLE_SEED_CARDS = [
  {
    slug: "christmas-2026-showcase",
    templateId: "xmas-keepsake",
    recipientName: "Dear Friends & Family",
    senderName: "The Dreams Community",
    senderEmail: "community@dreamsresources.example",
    senderPhone: null as string | null,
    sourceCardSlug: null as string | null,
    viralGeneration: 1,
    extraMedia: [
      {
        url: "/manus-storage/public/async-images/DDk2GKb0K8pv2RRMFHgjoY/image-2.webp",
        caption: "Snowy twilight memories from a joyful season",
      },
      {
        url: "/manus-storage/public/async-images/DDk2GKb0K8pv2RRMFHgjoY/image-3.webp",
        caption: "Wishing you warmth, clarity & peace in 2027",
      },
    ],
  },
  {
    slug: "new-years-2027-gala",
    templateId: "ny-keepsake",
    recipientName: "Clients, Partners & Friends",
    senderName: "Dreams Showcase Partner",
    senderEmail: "partner.aa0233@dreamsresources.example",
    senderPhone: "(555) 233-2027" as string | null,
    sourceCardSlug: null as string | null,
    viralGeneration: 1,
    extraMedia: [
      {
        url: "/manus-storage/public/async-images/DDk2GKb0K8pv2RRMFHgjoY/image-5.webp",
        caption: "Fireworks lighting up the 2027 skyline",
      },
      {
        url: "/manus-storage/public/async-images/bT273RseX9n74Uf7ChmGQo/image-1.webp",
        caption: "Raising a glass to bold new possibilities",
      },
    ],
  },
  {
    slug: "golden-anniversary-keepsake",
    templateId: "anniv-keepsake",
    recipientName: "To Every Milestone Worth Keeping",
    senderName: "With Endless Gratitude",
    senderEmail: "guest.creator@example.com",
    senderPhone: null as string | null,
    sourceCardSlug: "christmas-2026-showcase" as string | null,
    viralGeneration: 2,
    extraMedia: [
      {
        url: "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-1.webp",
        caption: "Candlelit moments under a twilight sky",
      },
      {
        url: "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-2.webp",
        caption: "Timeless keepsakes made to replay forever",
      },
    ],
  },
];

let seedPromise: Promise<void> | null = null;

/**
 * Idempotently ensure the featured demo rep AA0233 and sample cards exist.
 * Never overwrites user edits if records already exist.
 */
export function ensureDemoSeeded(): Promise<void> {
  if (!seedPromise) {
    seedPromise = runDemoSeed().catch((err) => {
      console.warn("[Seed] Demo seeding skipped or failed:", err);
      seedPromise = null;
    });
  }
  return seedPromise;
}

async function runDemoSeed(): Promise<void> {
  const existingRep = await db.findRepByCode(FEATURED_DEMO_REP_CODE);
  if (!existingRep) {
    await db.upsertRep({
      repCode: FEATURED_DEMO_REP_CODE,
      name: "Dreams Showcase Partner",
      tagline:
        "Sharing AI-crafted holiday, birthday, and milestone cards with families & business owners.",
      contactUrl: "https://renewalsforlifestyle.com/AA0233/",
      contactEmail: null,
      accentTheme: "cyan-gold",
    });
  }

  // Idempotently repair any previously failed sample artwork URLs
  await Promise.all([
    db.replaceCardMediaUrl(
      "/manus-storage/public/async-images/TQTV0nsCXz8dnot0m6jwl2/image-1.webp",
      "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-1.webp",
    ),
    db.replaceCardMediaUrl(
      "/manus-storage/public/async-images/TQTV0nsCXz8dnot0m6jwl2/image-2.webp",
      "/manus-storage/public/async-images/idacQooGBffq98yBMY2ZEj/image-2.webp",
    ),
    db.upgradeLegacyHolidaySampleCards(),
  ]);

  for (const item of SAMPLE_SEED_CARDS) {
    const existing = await db.findCardWithMediaBySlug(item.slug);
    if (existing) continue;

    const tpl = CARD_TEMPLATES.find((t) => t.id === item.templateId);
    if (!tpl) continue;

    const media = [
      {
        mediaType: "image" as const,
        storageKey: tpl.coverImage.replace(/^\/manus-storage\//, ""),
        url: tpl.coverImage,
        mimeType: "image/webp",
        caption: tpl.sampleCaption,
        sortOrder: 0,
      },
      ...item.extraMedia.map((extra, idx) => ({
        mediaType: "image" as const,
        storageKey: extra.url.replace(/^\/manus-storage\//, ""),
        url: extra.url,
        mimeType: "image/webp",
        caption: extra.caption,
        sortOrder: idx + 1,
      })),
    ];

    const created = await db.insertCardWithMedia(
      {
        slug: item.slug,
        occasion: tpl.occasion,
        cardFormat: tpl.format,
        title: tpl.defaultTitle,
        subtitle: tpl.defaultSubtitle,
        recipientName: item.recipientName,
        senderName: item.senderName,
        senderEmail: item.senderEmail,
        senderPhone: item.senderPhone,
        message: tpl.defaultMessage,
        themeId: tpl.defaultThemeId,
        fontStyle: tpl.defaultFontStyle,
        borderStyle: tpl.defaultBorderStyle,
        ambientEffect: tpl.defaultAmbientEffect,
        musicTrackId: tpl.defaultMusicTrackId,
        repCode: FEATURED_DEMO_REP_CODE,
        sourceCardSlug: item.sourceCardSlug,
        viralGeneration: item.viralGeneration,
        isSample: true,
      },
      media,
    );

    if (created) {
      await db.insertRepEvent({
        repCode: FEATURED_DEMO_REP_CODE,
        cardId: created.card.id,
        eventType: "card_created",
      });
    }
  }
}
