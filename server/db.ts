import { and, asc, desc, eq, inArray, isNull, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import mysql from "mysql2/promise";
import {
  cardMedia,
  cards,
  InsertCard,
  InsertCardMedia,
  InsertRep,
  InsertRepEvent,
  InsertUser,
  repEvents,
  reps,
  users,
} from "../drizzle/schema";
import { ENV } from "./_core/env";

// The managed database closes a connection after about 340 seconds without
// traffic, and TCP keep-alive does not prevent it. Keep this pool when changing
// the file: it closes idle connections first, so a request after a quiet period
// does not pick up a connection the server already dropped.
const IDLE_TIMEOUT_MS = 240_000;
const CONNECTION_LOST_CODES = new Set([
  "PROTOCOL_CONNECTION_LOST",
  "ECONNRESET",
  "EPIPE",
]);

function isConnectionLost(error: unknown): boolean {
  const code = (error as { code?: unknown } | null)?.code;
  return typeof code === "string" && CONNECTION_LOST_CODES.has(code);
}

function isReadStatement(query: unknown): boolean {
  const sqlText =
    typeof query === "string"
      ? query
      : (query as { sql?: unknown } | null)?.sql;
  return typeof sqlText === "string" && /^\s*(select|show)\b/i.test(sqlText);
}

function createDb(uri: string) {
  const pool = mysql.createPool({
    uri,
    connectionLimit: 10,
    maxIdle: 5,
    idleTimeout: IDLE_TIMEOUT_MS,
  });

  for (const method of ["query", "execute"] as const) {
    const run = pool[method].bind(pool) as (
      ...args: unknown[]
    ) => Promise<unknown>;
    const runWithRetry = async (...args: unknown[]) => {
      try {
        return await run(...args);
      } catch (error) {
        if (!isReadStatement(args[0]) || !isConnectionLost(error)) throw error;
        return run(...args);
      }
    };
    Object.assign(pool, { [method]: runWithRetry });
  }

  return { db: drizzle(pool), pool };
}

let _instance: ReturnType<typeof createDb> | null = null;
let _connectedUri: string | null = null;

export async function getDb() {
  const uri = process.env.DATABASE_URL;
  if (!uri) return null;
  if (!_instance || _connectedUri !== uri) {
    try {
      if (_instance) {
        await _instance.pool.end().catch(() => undefined);
      }
      _instance = createDb(uri);
      _connectedUri = uri;
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _instance = null;
      _connectedUri = null;
    }
  }
  return _instance?.db ?? null;
}

export async function closeDb() {
  if (_instance) {
    await _instance.pool.end().catch(() => undefined);
    _instance = null;
    _connectedUri = null;
  }
}

function getAffectedRows(result: unknown): number {
  const header = Array.isArray(result) ? result[0] : result;
  const affectedRows = (header as { affectedRows?: unknown } | null)
    ?.affectedRows;
  return typeof affectedRows === "number" ? affectedRows : 0;
}

function isDuplicateEntryError(error: unknown): boolean {
  let current: unknown = error;
  for (
    let depth = 0;
    depth < 4 && current && typeof current === "object";
    depth++
  ) {
    const candidate = current as {
      code?: unknown;
      errno?: unknown;
      cause?: unknown;
    };
    if (candidate.code === "ER_DUP_ENTRY" || candidate.errno === 1062)
      return true;
    current = candidate.cause;
  }
  return false;
}

function safeDbErrorCode(error: unknown): string {
  let current: unknown = error;
  for (
    let depth = 0;
    depth < 4 && current && typeof current === "object";
    depth++
  ) {
    const candidate = current as {
      code?: unknown;
      errno?: unknown;
      cause?: unknown;
    };
    if (
      typeof candidate.code === "string" &&
      /^[A-Z0-9_]{1,40}$/.test(candidate.code)
    ) {
      return candidate.code;
    }
    if (typeof candidate.errno === "number" && Number.isInteger(candidate.errno)) {
      return `ERRNO_${candidate.errno}`;
    }
    current = candidate.cause;
  }
  return "UNKNOWN";
}

function buildUserWrite(user: InsertUser): {
  values: InsertUser;
  updateSet: Record<string, unknown>;
} {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const values: InsertUser = {
    openId: user.openId,
  };
  const updateSet: Record<string, unknown> = {};

  const textFields = ["name", "email", "loginMethod", "teamRole"] as const;
  type TextField = (typeof textFields)[number];

  const assignNullable = (field: TextField) => {
    const value = user[field];
    if (value === undefined) return;
    const normalized = value ?? null;
    values[field] = normalized;
    updateSet[field] = normalized;
  };

  textFields.forEach(assignNullable);

  if (user.lastSignedIn !== undefined) {
    values.lastSignedIn = user.lastSignedIn;
    updateSet.lastSignedIn = user.lastSignedIn;
  }
  if (user.role !== undefined) {
    values.role = user.role;
    updateSet.role = user.role;
  } else if (user.openId === ENV.ownerOpenId) {
    values.role = "admin";
    updateSet.role = "admin";
  }

  if (!values.lastSignedIn) {
    values.lastSignedIn = new Date();
  }

  if (Object.keys(updateSet).length === 0) {
    updateSet.lastSignedIn = new Date();
  }

  return { values, updateSet };
}

export async function upsertUser(user: InsertUser): Promise<void> {
  const { values, updateSet } = buildUserWrite(user);
  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }

  try {
    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error(
      `[Database] Failed to upsert user (${safeDbErrorCode(error)})`,
    );
    throw error;
  }
}

export async function createUserIfAbsent(
  user: InsertUser,
): Promise<{ inserted: boolean }> {
  const { values } = buildUserWrite(user);
  const db = await getDb();
  if (!db) {
    throw new Error("Database is not available");
  }
  try {
    await db.insert(users).values(values);
    return { inserted: true };
  } catch (error) {
    if (isDuplicateEntryError(error)) {
      return { inserted: false };
    }
    console.error(
      `[Database] Failed to create user (${safeDbErrorCode(error)})`,
    );
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db
    .select()
    .from(users)
    .where(eq(users.openId, openId))
    .limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserTeamRole(
  openId: string,
  expectedRole: string | null,
  teamRole: string | null,
  lastSignedIn: Date,
): Promise<{ updated: boolean }> {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const result = await db
    .update(users)
    .set({ teamRole, lastSignedIn })
    .where(
      and(
        eq(users.openId, openId),
        expectedRole === null
          ? isNull(users.teamRole)
          : eq(users.teamRole, expectedRole),
      ),
    );
  return { updated: getAffectedRows(result) === 1 };
}

// ============================================================
// Dreams AI Cards — Reps, Cards, Media & Attribution Queries
// ============================================================

export async function findRepByCode(repCode: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const rows = await db
    .select()
    .from(reps)
    .where(eq(reps.repCode, repCode))
    .limit(1);
  return rows[0] ?? null;
}

export async function listAllReps() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db.select().from(reps).orderBy(desc(reps.updatedAt)).limit(50);
}

export async function upsertRep(data: InsertRep) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db
    .insert(reps)
    .values(data)
    .onDuplicateKeyUpdate({
      set: {
        name: data.name,
        tagline: data.tagline ?? null,
        contactUrl: data.contactUrl ?? null,
        contactEmail: data.contactEmail ?? null,
        accentTheme: data.accentTheme ?? "cyan-gold",
        ...(data.googleSheetUrl !== undefined
          ? { googleSheetUrl: data.googleSheetUrl ?? null }
          : {}),
        ...(data.googleSheetWebhookUrl !== undefined
          ? { googleSheetWebhookUrl: data.googleSheetWebhookUrl ?? null }
          : {}),
      },
    });
  return findRepByCode(data.repCode);
}

export async function insertCardWithMedia(
  cardData: InsertCard,
  mediaItems: Omit<InsertCardMedia, "cardId">[],
) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const insertResult = await db.insert(cards).values(cardData);
  const insertId = Number(
    (insertResult[0] as { insertId?: number } | undefined)?.insertId,
  );
  if (!Number.isFinite(insertId) || insertId <= 0) {
    throw new Error("Failed to insert card row");
  }

  if (mediaItems.length > 0) {
    const ordered = mediaItems.map((item, idx) => ({
      ...item,
      cardId: insertId,
      sortOrder: typeof item.sortOrder === "number" ? item.sortOrder : idx,
    }));
    await db.insert(cardMedia).values(ordered);
  }

  return findCardWithMediaBySlug(cardData.slug);
}

export async function findCardWithMediaBySlug(slug: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const cardRows = await db
    .select()
    .from(cards)
    .where(eq(cards.slug, slug))
    .limit(1);

  const card = cardRows[0];
  if (!card) return null;

  const media = await db
    .select()
    .from(cardMedia)
    .where(eq(cardMedia.cardId, card.id))
    .orderBy(asc(cardMedia.sortOrder), asc(cardMedia.id));

  const rep = card.repCode ? await findRepByCode(card.repCode) : null;

  return { card, media, rep };
}

export async function listRecentCardsByRep(repCode: string, limit = 100) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  return db
    .select()
    .from(cards)
    .where(eq(cards.repCode, repCode))
    .orderBy(desc(cards.createdAt))
    .limit(limit);
}

export async function listCardsForSheetSync(repCode?: string, limit = 250) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  if (repCode) {
    return db
      .select()
      .from(cards)
      .where(eq(cards.repCode, repCode))
      .orderBy(asc(cards.createdAt))
      .limit(limit);
  }
  return db
    .select()
    .from(cards)
    .orderBy(asc(cards.createdAt))
    .limit(limit);
}

export async function markCardsSheetSynced(cardIds: number[]) {
  if (cardIds.length === 0) return;
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db
    .update(cards)
    .set({ sheetSyncedAt: new Date() })
    .where(inArray(cards.id, cardIds));
}

export async function listFeaturedSampleCards(limit = 6) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  const sampleRows = await db
    .select()
    .from(cards)
    .where(eq(cards.isSample, true))
    .orderBy(asc(cards.id))
    .limit(limit);

  const enriched = await Promise.all(
    sampleRows.map(async (card) => {
      const media = await db
        .select()
        .from(cardMedia)
        .where(eq(cardMedia.cardId, card.id))
        .orderBy(asc(cardMedia.sortOrder), asc(cardMedia.id));
      return { card, media };
    }),
  );
  return enriched;
}

export async function incrementCardViewCount(cardId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db
    .update(cards)
    .set({ viewCount: sql`${cards.viewCount} + 1` })
    .where(eq(cards.id, cardId));
}

export async function incrementCardViralClickCount(cardId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db
    .update(cards)
    .set({ viralClickCount: sql`${cards.viralClickCount} + 1` })
    .where(eq(cards.id, cardId));
}

export async function insertRepEvent(event: InsertRepEvent) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db.insert(repEvents).values(event);
}

export async function replaceCardMediaUrl(oldUrl: string, newUrl: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");
  await db
    .update(cardMedia)
    .set({
      url: newUrl,
      storageKey: newUrl.replace(/^\/manus-storage\//, ""),
    })
    .where(eq(cardMedia.url, oldUrl));
}

export async function upgradeLegacyHolidaySampleCards() {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  // Upgrade seeded Christmas 2027 sample -> Christmas 2026 sample (only if not already upgraded)
  const [legacyXmas] = await db
    .select()
    .from(cards)
    .where(and(eq(cards.slug, "christmas-2027-showcase"), eq(cards.isSample, true)))
    .limit(1);
  if (legacyXmas) {
    const [newXmas] = await db
      .select({ id: cards.id })
      .from(cards)
      .where(eq(cards.slug, "christmas-2026-showcase"))
      .limit(1);
    if (!newXmas) {
      await db
        .update(cards)
        .set({
          slug: "christmas-2026-showcase",
          occasion: "christmas-2026",
          title: "Merry Christmas 2026",
          message:
            "Wishing you a Christmas filled with cozy gatherings, laughter around the tree, and quiet moments of gratitude. Thank you for being such a bright part of our year—may 2027 bring you health, joy, and new adventures.",
        })
        .where(eq(cards.id, legacyXmas.id));
      await db
        .update(cardMedia)
        .set({ caption: "Gathered by the tree for Christmas 2026" })
        .where(
          and(
            eq(cardMedia.cardId, legacyXmas.id),
            eq(cardMedia.caption, "Gathered by the tree for Christmas 2027"),
          ),
        );
      await db
        .update(cardMedia)
        .set({ caption: "Wishing you warmth, clarity & peace in 2027" })
        .where(
          and(
            eq(cardMedia.cardId, legacyXmas.id),
            eq(cardMedia.caption, "Wishing you warmth, clarity & peace in 2028"),
          ),
        );
    }
  }

  // Upgrade seeded New Year's 2028 sample -> New Year's 2027 sample
  const [legacyNy] = await db
    .select()
    .from(cards)
    .where(and(eq(cards.slug, "new-years-2028-gala"), eq(cards.isSample, true)))
    .limit(1);
  if (legacyNy) {
    const [newNy] = await db
      .select({ id: cards.id })
      .from(cards)
      .where(eq(cards.slug, "new-years-2027-gala"))
      .limit(1);
    if (!newNy) {
      await db
        .update(cards)
        .set({
          slug: "new-years-2027-gala",
          occasion: "new-years-2027",
          title: "Happy New Year 2027",
          senderPhone: "(555) 233-2027",
          message:
            "Raising a glass to everything we built together and every breakthrough waiting in 2027. May your new year overflow with clarity, courage, laughter, and unforgettable milestones.",
        })
        .where(eq(cards.id, legacyNy.id));
      await db
        .update(cardMedia)
        .set({ caption: "Clinking glasses as 2027 lights up the skyline" })
        .where(
          and(
            eq(cardMedia.cardId, legacyNy.id),
            eq(cardMedia.caption, "Clinking glasses as 2028 lights up the skyline"),
          ),
        );
      await db
        .update(cardMedia)
        .set({ caption: "Fireworks lighting up the 2027 skyline" })
        .where(
          and(
            eq(cardMedia.cardId, legacyNy.id),
            eq(cardMedia.caption, "Fireworks lighting up the 2028 skyline"),
          ),
        );
    }
  }

  // Keep viral demo reference pointing to the upgraded Christmas 2026 showcase slug
  await db
    .update(cards)
    .set({ sourceCardSlug: "christmas-2026-showcase" })
    .where(
      and(
        eq(cards.sourceCardSlug, "christmas-2027-showcase"),
        eq(cards.isSample, true),
      ),
    );
}

export async function getRepAnalyticsSummary(repCode: string) {
  const db = await getDb();
  if (!db) throw new Error("Database is not available");

  const [cardAggRows, eventAggRows, recentCards] = await Promise.all([
    db
      .select({
        cardsCreated: sql<number>`count(*)`,
        totalViews: sql<number>`coalesce(sum(${cards.viewCount}), 0)`,
        totalViralClicks: sql<number>`coalesce(sum(${cards.viralClickCount}), 0)`,
        viralChainCards: sql<number>`coalesce(sum(case when ${cards.viralGeneration} > 1 then 1 else 0 end), 0)`,
        leadsWithContact: sql<number>`coalesce(sum(case when (${cards.senderEmail} is not null and ${cards.senderEmail} <> '') or (${cards.senderPhone} is not null and ${cards.senderPhone} <> '') then 1 else 0 end), 0)`,
        syncedToSheetCount: sql<number>`coalesce(sum(case when ${cards.sheetSyncedAt} is not null then 1 else 0 end), 0)`,
      })
      .from(cards)
      .where(eq(cards.repCode, repCode)),
    db
      .select({
        eventType: repEvents.eventType,
        count: sql<number>`count(*)`,
      })
      .from(repEvents)
      .where(eq(repEvents.repCode, repCode))
      .groupBy(repEvents.eventType),
    listRecentCardsByRep(repCode, 100),
  ]);

  const cardAgg = cardAggRows[0];
  const eventsByType: Record<string, number> = {};
  for (const row of eventAggRows) {
    eventsByType[row.eventType] = Number(row.count ?? 0);
  }

  return {
    cardsCreated: Number(cardAgg?.cardsCreated ?? 0),
    totalCardViews: Number(cardAgg?.totalViews ?? 0),
    viralCtaClicks: Math.max(
      Number(cardAgg?.totalViralClicks ?? 0),
      eventsByType.viral_cta_click ?? 0,
    ),
    repVisits: eventsByType.rep_visit ?? 0,
    viralChainCards: Number(cardAgg?.viralChainCards ?? 0),
    leadsWithContact: Number(cardAgg?.leadsWithContact ?? 0),
    syncedToSheetCount: Number(cardAgg?.syncedToSheetCount ?? 0),
    recentCards,
  };
}
