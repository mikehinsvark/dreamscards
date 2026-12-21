import { nanoid } from "nanoid";
import {
  AmbientEffectId,
  BorderStyleId,
  buildCardSharePath,
  buildRepReplicatedPath,
  buildViralBuilderPath,
  CardFormatId,
  FontStyleId,
  getOccasionLabel,
  MusicTrackId,
  normalizeRepCode,
  OccasionId,
  RepAccentThemeId,
  ThemeId,
} from "../../shared/catalog";
import { invokeLLM } from "../_core/llm";
import * as db from "../db";
import {
  extractSpreadsheetId,
  GOOGLE_APPS_SCRIPT_BRIDGE_SNIPPET,
  isGwsDirectSyncAvailable,
  resolveSheetTarget,
  syncCardsToGoogleSheet,
} from "../services/googleSheets";

export interface MediaAttachmentInput {
  mediaType: "image" | "video";
  storageKey: string;
  url: string;
  mimeType: string;
  caption?: string | null;
  sortOrder?: number;
}

export interface CreateCardInput {
  occasion: OccasionId;
  cardFormat: CardFormatId;
  title: string;
  subtitle?: string | null;
  recipientName: string;
  senderName: string;
  senderEmail?: string | null;
  senderPhone?: string | null;
  message: string;
  themeId: ThemeId;
  fontStyle: FontStyleId;
  borderStyle: BorderStyleId;
  ambientEffect: AmbientEffectId;
  musicTrackId: MusicTrackId;
  repCode?: string | null;
  sourceCardSlug?: string | null;
  viralGeneration?: number;
  media: MediaAttachmentInput[];
  isSample?: boolean;
  customSlug?: string;
}

/**
 * Generate a clean, human-readable, collision-resistant URL slug for a card.
 */
export function generateCardSlug(occasion: string, recipientName: string): string {
  const occPart = occasion
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 18);
  const namePart = recipientName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 14);
  const suffix = nanoid(6).toLowerCase().replace(/[^a-z0-9]/g, "x");
  return [occPart || "card", namePart || "gift", suffix].join("-");
}

/**
 * Resolve effective rep attribution from explicit URL path, query params, or stored card rep.
 * Priority: explicit path rep > query rep > persisted card rep.
 */
export function resolveEffectiveRepCode(sources: {
  pathRep?: string | null;
  queryRep?: string | null;
  cardRep?: string | null;
}): string | null {
  return (
    normalizeRepCode(sources.pathRep) ??
    normalizeRepCode(sources.queryRep) ??
    normalizeRepCode(sources.cardRep) ??
    null
  );
}

/**
 * Create a persistent card with ordered media items, log rep attribution if present,
 * and return permanent share + viral builder paths.
 */
export async function createPublishedCard(input: CreateCardInput) {
  const cleanSourceSlug = input.sourceCardSlug
    ?.trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "") || null;

  // If created via a recipient clicking "Send a Free Card" on an existing card,
  // compute multi-generation viral depth AND inherit rep attribution if not explicitly passed.
  let parentCardRep: string | null = null;
  let computedGeneration =
    typeof input.viralGeneration === "number" && input.viralGeneration >= 1
      ? Math.floor(input.viralGeneration)
      : 1;

  if (cleanSourceSlug) {
    const parent = await db.findCardWithMediaBySlug(cleanSourceSlug);
    if (parent) {
      parentCardRep = parent.card.repCode;
      if (typeof input.viralGeneration !== "number") {
        computedGeneration = (parent.card.viralGeneration ?? 1) + 1;
      }
    }
  }

  const normalizedRep = resolveEffectiveRepCode({
    pathRep: input.repCode,
    cardRep: parentCardRep,
  });
  const slug = input.customSlug
    ? input.customSlug.toLowerCase().replace(/[^a-z0-9-]+/g, "-")
    : generateCardSlug(input.occasion, input.recipientName);

  const mediaRows = input.media.map((m, index) => ({
    mediaType: m.mediaType,
    storageKey: m.storageKey,
    url: m.url,
    mimeType: m.mimeType,
    caption: m.caption?.trim() ? m.caption.trim().slice(0, 240) : null,
    sortOrder: typeof m.sortOrder === "number" ? m.sortOrder : index,
  }));

  const created = await db.insertCardWithMedia(
    {
      slug,
      occasion: input.occasion,
      cardFormat: input.cardFormat,
      title: input.title.trim(),
      subtitle: input.subtitle?.trim() || null,
      recipientName: input.recipientName.trim(),
      senderName: input.senderName.trim(),
      senderEmail: input.senderEmail?.trim() || null,
      senderPhone: input.senderPhone?.trim() || null,
      message: input.message.trim(),
      themeId: input.themeId,
      fontStyle: input.fontStyle,
      borderStyle: input.borderStyle,
      ambientEffect: input.ambientEffect,
      musicTrackId: input.musicTrackId,
      repCode: normalizedRep,
      sourceCardSlug: cleanSourceSlug,
      viralGeneration: computedGeneration,
      isSample: Boolean(input.isSample),
    },
    mediaRows,
  );

  if (!created) {
    throw new Error("Card was saved but could not be loaded back");
  }

  if (normalizedRep) {
    await db.insertRepEvent({
      repCode: normalizedRep,
      cardId: created.card.id,
      eventType: "card_created",
    });
  }

  // Automatically append card creator's name & contact info to the Google Drive spreadsheet
  // without ever blocking or failing card creation.
  let sheetSynced = false;
  if (!created.card.isSample) {
    try {
      const syncResult = await syncCardsToGoogleSheet({
        cards: [created.card],
        rep: created.rep,
        checkExistingSlugs: false,
      });
      if (syncResult.ok && syncResult.syncedCardIds.length > 0) {
        await db.markCardsSheetSynced(syncResult.syncedCardIds);
        sheetSynced = true;
      }
    } catch (err) {
      console.warn("[GoogleSheets] Auto-sync on card creation skipped:", err);
    }
  }

  return {
    ...created,
    sheetSynced,
    sharePath: buildCardSharePath(created.card.slug, normalizedRep),
    viralBuilderPath: buildViralBuilderPath(normalizedRep),
  };
}

/**
 * Retrieve a card by slug, optionally recording a view and preserving rep attribution.
 */
export async function getPublishedCard(
  slug: string,
  options?: { routeRepCode?: string | null; trackView?: boolean },
) {
  const found = await db.findCardWithMediaBySlug(slug);
  if (!found) return null;

  const effectiveRepCode = resolveEffectiveRepCode({
    cardRep: found.card.repCode,
    pathRep: options?.routeRepCode,
  });

  const repProfile =
    found.rep ??
    (effectiveRepCode ? await db.findRepByCode(effectiveRepCode) : null);

  if (options?.trackView) {
    await db.incrementCardViewCount(found.card.id);
    if (effectiveRepCode) {
      await db.insertRepEvent({
        repCode: effectiveRepCode,
        cardId: found.card.id,
        eventType: "card_viewed",
      });
    }
  }

  return {
    card: {
      ...found.card,
      viewCount: options?.trackView
        ? found.card.viewCount + 1
        : found.card.viewCount,
    },
    media: found.media,
    rep: repProfile,
    effectiveRepCode,
    sharePath: buildCardSharePath(found.card.slug, effectiveRepCode),
    viralBuilderPath: buildViralBuilderPath(effectiveRepCode),
  };
}

/**
 * Track when a card recipient clicks "Build Your Own AI Card" in the viral footer.
 */
export async function trackCardViralCtaClick(
  slug: string,
  overrideRepCode?: string | null,
) {
  const found = await db.findCardWithMediaBySlug(slug);
  if (!found) {
    const normalized = normalizeRepCode(overrideRepCode);
    return {
      tracked: false,
      effectiveRepCode: normalized,
      viralBuilderPath: buildViralBuilderPath(normalized),
    };
  }

  const effectiveRepCode = resolveEffectiveRepCode({
    cardRep: found.card.repCode,
    pathRep: overrideRepCode,
  });

  await db.incrementCardViralClickCount(found.card.id);
  if (effectiveRepCode) {
    await db.insertRepEvent({
      repCode: effectiveRepCode,
      cardId: found.card.id,
      eventType: "viral_cta_click",
    });
  }

  return {
    tracked: true,
    effectiveRepCode,
    viralBuilderPath: buildViralBuilderPath(effectiveRepCode, found.card.slug),
  };
}

/**
 * Upsert a rep replication profile and return its replicated link and live metrics.
 */
export async function saveRepProfile(input: {
  repCode: string;
  name: string;
  tagline?: string | null;
  contactUrl?: string | null;
  contactEmail?: string | null;
  accentTheme?: RepAccentThemeId;
  googleSheetUrl?: string | null;
  googleSheetWebhookUrl?: string | null;
}) {
  const normalized = normalizeRepCode(input.repCode);
  if (!normalized) {
    throw new Error(
      "Rep ID must be 2-24 letters, numbers, hyphens, or underscores (e.g. AA0233).",
    );
  }

  const contactUrl = input.contactUrl?.trim() || null;
  if (contactUrl && !/^https?:\/\//i.test(contactUrl)) {
    throw new Error("Contact/website URL must start with http:// or https://");
  }

  const googleSheetUrl = input.googleSheetUrl?.trim() || null;
  if (
    googleSheetUrl &&
    (!/^https?:\/\//i.test(googleSheetUrl) || !extractSpreadsheetId(googleSheetUrl))
  ) {
    throw new Error(
      "Google Sheet URL must be a valid Google Sheets link (https://docs.google.com/spreadsheets/d/...).",
    );
  }

  const googleSheetWebhookUrl = input.googleSheetWebhookUrl?.trim() || null;
  if (googleSheetWebhookUrl && !/^https?:\/\//i.test(googleSheetWebhookUrl)) {
    throw new Error(
      "Google Sheet Webhook URL must start with http:// or https://",
    );
  }

  const rep = await db.upsertRep({
    repCode: normalized,
    name: input.name.trim(),
    tagline: input.tagline?.trim() || null,
    contactUrl,
    contactEmail: input.contactEmail?.trim() || null,
    accentTheme: input.accentTheme ?? "cyan-gold",
    ...(input.googleSheetUrl !== undefined ? { googleSheetUrl } : {}),
    ...(input.googleSheetWebhookUrl !== undefined
      ? { googleSheetWebhookUrl }
      : {}),
  });

  const analytics = await db.getRepAnalyticsSummary(normalized);

  return {
    rep,
    replicatedPath: buildRepReplicatedPath(normalized),
    analytics,
  };
}

export async function getRepDashboard(rawRepCode: string) {
  const normalized = normalizeRepCode(rawRepCode);
  if (!normalized) return null;

  const [rep, analytics] = await Promise.all([
    db.findRepByCode(normalized),
    db.getRepAnalyticsSummary(normalized),
  ]);

  return {
    repCode: normalized,
    rep,
    replicatedPath: buildRepReplicatedPath(normalized),
    analytics,
  };
}

export async function recordRepLandingVisit(rawRepCode: string) {
  const normalized = normalizeRepCode(rawRepCode);
  if (!normalized) return { recorded: false };
  await db.insertRepEvent({
    repCode: normalized,
    cardId: null,
    eventType: "rep_visit",
  });
  return { recorded: true, repCode: normalized };
}

export async function getRepGoogleSheetStatus(rawRepCode?: string | null) {
  const normalized = normalizeRepCode(rawRepCode);
  const rep = normalized ? await db.findRepByCode(normalized) : null;
  const target = resolveSheetTarget(rep);
  const directSyncAvailable = await isGwsDirectSyncAvailable();

  return {
    spreadsheetId: target.spreadsheetId,
    spreadsheetUrl: target.spreadsheetUrl,
    isCustomSheet: target.isCustomSheet,
    hasWebhook: Boolean(target.webhookUrl),
    directSyncAvailable,
    autoSyncReady: directSyncAvailable || Boolean(target.webhookUrl),
    appsScriptSnippet: GOOGLE_APPS_SCRIPT_BRIDGE_SNIPPET,
  };
}

export async function syncRepViralSharingToGoogleSheet(params: {
  repCode: string;
  origin?: string;
}) {
  const normalized = normalizeRepCode(params.repCode);
  if (!normalized) {
    throw new Error("Enter a valid Rep ID before syncing to Google Sheets.");
  }

  const [rep, repCards] = await Promise.all([
    db.findRepByCode(normalized),
    db.listCardsForSheetSync(normalized, 250),
  ]);

  const result = await syncCardsToGoogleSheet({
    cards: repCards,
    rep,
    origin: params.origin,
    checkExistingSlugs: true,
  });

  if (result.syncedCardIds.length > 0) {
    await db.markCardsSheetSynced(result.syncedCardIds);
  }

  return {
    ...result,
    repCode: normalized,
    totalCards: repCards.length,
  };
}

// ============================================================
// AI Personalization Helper (Built-in Manus LLM: gpt-6-luna)
// ============================================================

export type GreetingTone = "heartfelt" | "fun" | "family" | "professional";

export interface GeneratedGreeting {
  title: string;
  subtitle: string;
  message: string;
  suggestedCaptions: string[];
  modelUsed: string;
}

const AI_GREETING_MODEL = "gpt-6-luna";

function extractJsonObject(raw: string): Record<string, unknown> | null {
  const stripped = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
  try {
    return JSON.parse(stripped) as Record<string, unknown>;
  } catch {
    const start = stripped.indexOf("{");
    const end = stripped.lastIndexOf("}");
    if (start !== -1 && end > start) {
      try {
        return JSON.parse(stripped.slice(start, end + 1)) as Record<
          string,
          unknown
        >;
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function generatePersonalizedGreeting(params: {
  occasion: OccasionId;
  tone: GreetingTone;
  recipientName: string;
  senderName: string;
  currentDraft?: string;
  extraNotes?: string;
  mode: "generate" | "polish";
}): Promise<GeneratedGreeting> {
  const occasionLabel = getOccasionLabel(params.occasion);
  const recipient = params.recipientName.trim() || "Dear Friend";
  const sender = params.senderName.trim() || "Warmly";

  const systemPrompt =
    "You are an editorial greeting card writer for Dreams AI Cards. Craft crisp, authentic, deeply human greeting card copy—never clichés, never robotic filler, never hashtags or emojis. Always respond with valid JSON matching the requested schema.";

  const userPrompt =
    params.mode === "polish" && params.currentDraft?.trim()
      ? `Polish and elevate this ${occasionLabel} greeting card draft in a ${params.tone} tone.
Recipient: ${recipient}
Sender: ${sender}
Current draft: ${params.currentDraft.trim()}
Additional context: ${params.extraNotes?.trim() || "None"}

Return JSON with:
- "title": refined short front-cover headline (max 6 words)
- "subtitle": refined short cover sub-line (max 10 words)
- "message": polished warm inside greeting (2-4 natural sentences, max 550 characters)
- "suggestedCaptions": array of 3 brief photo captions (max 8 words each)`
      : `Write a fresh ${occasionLabel} greeting card in a ${params.tone} tone.
Recipient: ${recipient}
Sender: ${sender}
Personal memories or details to weave in: ${params.extraNotes?.trim() || "Create a timeless, sincere greeting suitable for sharing with photos and music."}

Return JSON with:
- "title": refined short front-cover headline (max 6 words)
- "subtitle": refined short cover sub-line (max 10 words)
- "message": authentic inside greeting (2-4 natural sentences, max 550 characters)
- "suggestedCaptions": array of 3 brief photo captions (max 8 words each)`;

  const schema = {
    type: "object",
    properties: {
      title: { type: "string" },
      subtitle: { type: "string" },
      message: { type: "string" },
      suggestedCaptions: {
        type: "array",
        items: { type: "string" },
      },
    },
    required: ["title", "subtitle", "message", "suggestedCaptions"],
    additionalProperties: false,
  };

  let rawText = "";

  try {
    const response = await invokeLLM({
      model: AI_GREETING_MODEL,
      reasoning: { effort: "low" },
      max_tokens: 600,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "card_greeting",
          strict: true,
          schema,
        },
      },
    });
    const content = response.choices?.[0]?.message?.content;
    rawText = typeof content === "string" ? content : "";
  } catch (err) {
    console.warn("[AI Greeting] Structured call failed, retrying plain JSON:", err);
  }

  if (!rawText.trim()) {
    const retry = await invokeLLM({
      model: AI_GREETING_MODEL,
      reasoning: { effort: "low" },
      max_tokens: 600,
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: userPrompt },
      ],
    });
    const content = retry.choices?.[0]?.message?.content;
    rawText = typeof content === "string" ? content : "";
  }

  const parsed = extractJsonObject(rawText);
  if (
    parsed &&
    typeof parsed.title === "string" &&
    typeof parsed.message === "string"
  ) {
    const captions = Array.isArray(parsed.suggestedCaptions)
      ? parsed.suggestedCaptions
          .filter((c): c is string => typeof c === "string" && c.trim().length > 0)
          .slice(0, 3)
      : [];

    return {
      title: parsed.title.trim().slice(0, 180),
      subtitle:
        typeof parsed.subtitle === "string"
          ? parsed.subtitle.trim().slice(0, 220)
          : `${occasionLabel} Keepsake`,
      message: parsed.message.trim(),
      suggestedCaptions:
        captions.length > 0
          ? captions
          : [
              `Celebrating ${occasionLabel} together`,
              "Moments we will always treasure",
              `Warmest wishes from ${sender}`,
            ],
      modelUsed: AI_GREETING_MODEL,
    };
  }

  throw new Error("AI greeting generator returned an unexpected format. Please try again.");
}
