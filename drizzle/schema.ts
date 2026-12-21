import {
  boolean,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  text,
  timestamp,
  varchar,
} from "drizzle-orm/mysql-core";

/**
 * Core user table backing auth flow.
 */
export const users = mysqlTable("users", {
  id: int("id").autoincrement().primaryKey(),
  openId: varchar("openId", { length: 64 }).notNull().unique(),
  name: text("name"),
  email: varchar("email", { length: 320 }),
  loginMethod: varchar("loginMethod", { length: 64 }),
  teamRole: varchar("teamRole", { length: 64 }),
  role: mysqlEnum("role", ["user", "admin"]).default("user").notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  lastSignedIn: timestamp("lastSignedIn").defaultNow().notNull(),
});

export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

/**
 * Dreams Rep Replication profiles (e.g. AA0233 -> /AA0233/).
 */
export const reps = mysqlTable("reps", {
  id: int("id").autoincrement().primaryKey(),
  repCode: varchar("repCode", { length: 32 }).notNull().unique(),
  name: varchar("name", { length: 120 }).notNull(),
  tagline: varchar("tagline", { length: 240 }),
  contactUrl: varchar("contactUrl", { length: 512 }),
  contactEmail: varchar("contactEmail", { length: 320 }),
  accentTheme: varchar("accentTheme", { length: 32 }).default("cyan-gold").notNull(),
  googleSheetUrl: varchar("googleSheetUrl", { length: 512 }),
  googleSheetWebhookUrl: varchar("googleSheetWebhookUrl", { length: 512 }),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
});

export type Rep = typeof reps.$inferSelect;
export type InsertRep = typeof reps.$inferInsert;

/**
 * Published AI Greeting Cards with permanent shareable slugs and rep attribution.
 */
export const cards = mysqlTable(
  "cards",
  {
    id: int("id").autoincrement().primaryKey(),
    slug: varchar("slug", { length: 64 }).notNull().unique(),
    occasion: varchar("occasion", { length: 48 }).notNull(),
    cardFormat: varchar("cardFormat", { length: 48 }).notNull(),
    title: varchar("title", { length: 180 }).notNull(),
    subtitle: varchar("subtitle", { length: 220 }),
    recipientName: varchar("recipientName", { length: 120 }).notNull(),
    senderName: varchar("senderName", { length: 120 }).notNull(),
    senderEmail: varchar("senderEmail", { length: 320 }),
    senderPhone: varchar("senderPhone", { length: 40 }),
    message: text("message").notNull(),
    themeId: varchar("themeId", { length: 48 }).notNull(),
    fontStyle: varchar("fontStyle", { length: 32 }).default("editorial-serif").notNull(),
    borderStyle: varchar("borderStyle", { length: 32 }).default("gold-foil").notNull(),
    ambientEffect: varchar("ambientEffect", { length: 32 }).default("gold-sparkles").notNull(),
    musicTrackId: varchar("musicTrackId", { length: 48 }).default("starlight-hearth").notNull(),
    repCode: varchar("repCode", { length: 32 }),
    sourceCardSlug: varchar("sourceCardSlug", { length: 64 }),
    viralGeneration: int("viralGeneration").default(1).notNull(),
    viewCount: int("viewCount").default(0).notNull(),
    viralClickCount: int("viralClickCount").default(0).notNull(),
    isSample: boolean("isSample").default(false).notNull(),
    sheetSyncedAt: timestamp("sheetSyncedAt"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().onUpdateNow().notNull(),
  },
  (table) => [
    index("cards_repCode_idx").on(table.repCode),
    index("cards_occasion_idx").on(table.occasion),
  ],
);

export type Card = typeof cards.$inferSelect;
export type InsertCard = typeof cards.$inferInsert;

/**
 * Ordered photos and short videos attached to a published card.
 */
export const cardMedia = mysqlTable(
  "cardMedia",
  {
    id: int("id").autoincrement().primaryKey(),
    cardId: int("cardId")
      .notNull()
      .references(() => cards.id, { onDelete: "cascade" }),
    mediaType: mysqlEnum("mediaType", ["image", "video"]).notNull(),
    storageKey: varchar("storageKey", { length: 512 }).notNull(),
    url: varchar("url", { length: 1024 }).notNull(),
    mimeType: varchar("mimeType", { length: 100 }).notNull(),
    caption: varchar("caption", { length: 240 }),
    sortOrder: int("sortOrder").default(0).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [index("cardMedia_cardId_sort_idx").on(table.cardId, table.sortOrder)],
);

export type CardMedia = typeof cardMedia.$inferSelect;
export type InsertCardMedia = typeof cardMedia.$inferInsert;

/**
 * Referral and viral attribution events for Rep Replication analytics.
 */
export const repEvents = mysqlTable(
  "repEvents",
  {
    id: int("id").autoincrement().primaryKey(),
    repCode: varchar("repCode", { length: 32 }).notNull(),
    cardId: int("cardId").references(() => cards.id, { onDelete: "set null" }),
    eventType: mysqlEnum("eventType", [
      "rep_visit",
      "card_created",
      "card_viewed",
      "viral_cta_click",
    ]).notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
  },
  (table) => [index("repEvents_repCode_type_idx").on(table.repCode, table.eventType)],
);

export type RepEvent = typeof repEvents.$inferSelect;
export type InsertRepEvent = typeof repEvents.$inferInsert;
