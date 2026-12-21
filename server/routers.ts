import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { COOKIE_NAME } from "@shared/const";
import {
  AMBIENT_EFFECTS,
  BORDER_STYLES,
  CARD_FORMATS,
  CARD_THEMES,
  FONT_STYLES,
  MUSIC_TRACKS,
  OCCASION_OPTIONS,
  REP_ACCENT_THEMES,
} from "@shared/catalog";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import * as db from "./db";
import {
  createPublishedCard,
  generatePersonalizedGreeting,
  getPublishedCard,
  getRepDashboard,
  getRepGoogleSheetStatus,
  recordRepLandingVisit,
  saveRepProfile,
  syncRepViralSharingToGoogleSheet,
  trackCardViralCtaClick,
} from "./domain/cards";

const occasionEnum = z.enum(
  OCCASION_OPTIONS.map((o) => o.id) as [
    (typeof OCCASION_OPTIONS)[number]["id"],
    ...(typeof OCCASION_OPTIONS)[number]["id"][],
  ],
);

const formatEnum = z.enum(
  CARD_FORMATS.map((f) => f.id) as [
    (typeof CARD_FORMATS)[number]["id"],
    ...(typeof CARD_FORMATS)[number]["id"][],
  ],
);

const themeEnum = z.enum(
  CARD_THEMES.map((t) => t.id) as [
    (typeof CARD_THEMES)[number]["id"],
    ...(typeof CARD_THEMES)[number]["id"][],
  ],
);

const fontEnum = z.enum(
  FONT_STYLES.map((f) => f.id) as [
    (typeof FONT_STYLES)[number]["id"],
    ...(typeof FONT_STYLES)[number]["id"][],
  ],
);

const borderEnum = z.enum(
  BORDER_STYLES.map((b) => b.id) as [
    (typeof BORDER_STYLES)[number]["id"],
    ...(typeof BORDER_STYLES)[number]["id"][],
  ],
);

const ambientEnum = z.enum(
  AMBIENT_EFFECTS.map((a) => a.id) as [
    (typeof AMBIENT_EFFECTS)[number]["id"],
    ...(typeof AMBIENT_EFFECTS)[number]["id"][],
  ],
);

const musicEnum = z.enum(
  MUSIC_TRACKS.map((m) => m.id) as [
    (typeof MUSIC_TRACKS)[number]["id"],
    ...(typeof MUSIC_TRACKS)[number]["id"][],
  ],
);

const repAccentEnum = z.enum(
  REP_ACCENT_THEMES.map((a) => a.id) as [
    (typeof REP_ACCENT_THEMES)[number]["id"],
    ...(typeof REP_ACCENT_THEMES)[number]["id"][],
  ],
);

const mediaAttachmentSchema = z.object({
  mediaType: z.enum(["image", "video"]),
  storageKey: z.string().min(1).max(512),
  url: z
    .string()
    .min(1)
    .max(1024)
    .refine(
      (val) =>
        val.startsWith("/manus-storage/") ||
        val.startsWith("https://") ||
        val.startsWith("http://"),
      "Media URL must be a valid storage path or HTTP(S) URL",
    ),
  mimeType: z.string().min(1).max(100),
  caption: z.string().max(240).nullable().optional(),
  sortOrder: z.number().int().min(0).max(100).optional(),
});

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  cards: router({
    create: publicProcedure
      .input(
        z.object({
          occasion: occasionEnum,
          cardFormat: formatEnum,
          title: z.string().trim().min(1).max(180),
          subtitle: z.string().trim().max(220).nullable().optional(),
          recipientName: z.string().trim().min(1).max(120),
          senderName: z.string().trim().min(1).max(120),
          senderEmail: z
            .string()
            .trim()
            .email("Enter a valid email address")
            .or(z.literal(""))
            .nullable()
            .optional(),
          senderPhone: z.string().trim().max(40).nullable().optional(),
          message: z.string().trim().min(1).max(4000),
          themeId: themeEnum,
          fontStyle: fontEnum,
          borderStyle: borderEnum,
          ambientEffect: ambientEnum,
          musicTrackId: musicEnum,
          repCode: z.string().trim().max(32).nullable().optional(),
          sourceCardSlug: z.string().trim().max(64).nullable().optional(),
          media: z.array(mediaAttachmentSchema).max(20),
        }),
      )
      .mutation(async ({ input }) => {
        return createPublishedCard({
          ...input,
          senderEmail: input.senderEmail || null,
          senderPhone: input.senderPhone || null,
          sourceCardSlug: input.sourceCardSlug || null,
        });
      }),

    getBySlug: publicProcedure
      .input(
        z.object({
          slug: z.string().trim().min(1).max(64),
          routeRepCode: z.string().trim().max(32).nullable().optional(),
          trackView: z.boolean().optional().default(true),
        }),
      )
      .query(async ({ input }) => {
        const result = await getPublishedCard(input.slug, {
          routeRepCode: input.routeRepCode,
          trackView: input.trackView,
        });
        if (!result) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "This card link could not be found.",
          });
        }
        return result;
      }),

    featuredSamples: publicProcedure.query(async () => {
      return db.listFeaturedSampleCards(6);
    }),

    trackViralClick: publicProcedure
      .input(
        z.object({
          slug: z.string().trim().min(1).max(64),
          repCode: z.string().trim().max(32).nullable().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        return trackCardViralCtaClick(input.slug, input.repCode);
      }),
  }),

  reps: router({
    getProfile: publicProcedure
      .input(z.object({ repCode: z.string().trim().min(1).max(32) }))
      .query(async ({ input }) => {
        return getRepDashboard(input.repCode);
      }),

    listDirectory: publicProcedure.query(async () => {
      return db.listAllReps();
    }),

    upsertProfile: publicProcedure
      .input(
        z.object({
          repCode: z.string().trim().min(2).max(24),
          name: z.string().trim().min(1).max(120),
          tagline: z.string().trim().max(240).nullable().optional(),
          contactUrl: z.string().trim().max(512).nullable().optional(),
          contactEmail: z
            .string()
            .trim()
            .email("Enter a valid email address")
            .or(z.literal(""))
            .nullable()
            .optional(),
          accentTheme: repAccentEnum.optional(),
          googleSheetUrl: z.string().trim().max(512).nullable().optional(),
          googleSheetWebhookUrl: z.string().trim().max(512).nullable().optional(),
        }),
      )
      .mutation(async ({ input }) => {
        try {
          return await saveRepProfile({
            ...input,
            contactEmail: input.contactEmail || null,
            googleSheetUrl:
              input.googleSheetUrl !== undefined
                ? input.googleSheetUrl || null
                : undefined,
            googleSheetWebhookUrl:
              input.googleSheetWebhookUrl !== undefined
                ? input.googleSheetWebhookUrl || null
                : undefined,
          });
        } catch (error) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              error instanceof Error ? error.message : "Invalid rep profile.",
          });
        }
      }),

    trackVisit: publicProcedure
      .input(z.object({ repCode: z.string().trim().min(1).max(32) }))
      .mutation(async ({ input }) => {
        return recordRepLandingVisit(input.repCode);
      }),

    getSheetStatus: publicProcedure
      .input(
        z
          .object({
            repCode: z.string().trim().max(32).nullable().optional(),
          })
          .optional(),
      )
      .query(async ({ input }) => {
        return getRepGoogleSheetStatus(input?.repCode);
      }),

    syncToGoogleSheet: publicProcedure
      .input(
        z.object({
          repCode: z.string().trim().min(1).max(32),
          origin: z.string().trim().max(256).optional(),
        }),
      )
      .mutation(async ({ input }) => {
        try {
          return await syncRepViralSharingToGoogleSheet(input);
        } catch (error) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message:
              error instanceof Error
                ? error.message
                : "Could not sync viral sharing contacts to Google Sheets.",
          });
        }
      }),
  }),

  ai: router({
    generateGreeting: publicProcedure
      .input(
        z.object({
          occasion: occasionEnum,
          tone: z.enum(["heartfelt", "fun", "family", "professional"]),
          recipientName: z.string().trim().max(120).default(""),
          senderName: z.string().trim().max(120).default(""),
          currentDraft: z.string().max(2000).optional(),
          extraNotes: z.string().max(600).optional(),
          mode: z.enum(["generate", "polish"]).default("generate"),
        }),
      )
      .mutation(async ({ input }) => {
        return generatePersonalizedGreeting(input);
      }),
  }),
});

export type AppRouter = typeof appRouter;
