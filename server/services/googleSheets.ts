import { execFile } from "node:child_process";
import fs from "node:fs";
import { promisify } from "node:util";
import type { Card, Rep } from "../../drizzle/schema";
import { buildCardSharePath, getOccasionLabel } from "../../shared/catalog";

const execFileAsync = promisify(execFile);

export const DEFAULT_GOOGLE_SHEET_ID =
  process.env.GOOGLE_SHEET_ID?.trim() ||
  "1Kj32g1ibPc-LdVvwKTew4CbinD_Jn2Vhyf9Q6A0eKy0";

export const DEFAULT_GOOGLE_SHEET_TAB =
  process.env.GOOGLE_SHEET_TAB?.trim() || "Viral Sharing Contacts";

export const DEFAULT_PUBLIC_SITE_ORIGIN =
  process.env.PUBLIC_SITE_ORIGIN?.trim() || "https://dreamscards.com";

export const GOOGLE_SHEET_HEADERS = [
  "Created At",
  "Rep Code",
  "Creator Name",
  "Email",
  "Phone",
  "Recipient Name",
  "Occasion",
  "Card Title",
  "Sharing Depth",
  "Source Card",
  "Card Views",
  "Viral Clicks",
  "Card Slug",
  "Card URL",
] as const;

export function buildSpreadsheetUrl(spreadsheetId: string): string {
  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
}

export const DEFAULT_GOOGLE_SHEET_URL = buildSpreadsheetUrl(
  DEFAULT_GOOGLE_SHEET_ID,
);

/**
 * Extract a Google Spreadsheet ID from either a full Google Sheets URL or a bare ID.
 */
export function extractSpreadsheetId(urlOrId?: string | null): string | null {
  const raw = urlOrId?.trim();
  if (!raw) return null;

  const urlMatch = raw.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]{15,120})/);
  if (urlMatch?.[1]) {
    return urlMatch[1];
  }

  if (/^[a-zA-Z0-9-_]{20,120}$/.test(raw)) {
    return raw;
  }

  return null;
}

/**
 * Resolve the effective Google Sheet ID and clickable URL for a rep (falling back to the default Drive spreadsheet).
 */
export function resolveSheetTarget(rep?: Pick<Rep, "googleSheetUrl" | "googleSheetWebhookUrl"> | null) {
  const customId = extractSpreadsheetId(rep?.googleSheetUrl);
  const spreadsheetId = customId ?? DEFAULT_GOOGLE_SHEET_ID;
  const spreadsheetUrl = rep?.googleSheetUrl?.trim()
    ? customId
      ? buildSpreadsheetUrl(customId)
      : rep.googleSheetUrl.trim()
    : DEFAULT_GOOGLE_SHEET_URL;
  const webhookUrl =
    rep?.googleSheetWebhookUrl?.trim() ||
    process.env.GOOGLE_SHEETS_WEBHOOK_URL?.trim() ||
    null;

  return {
    spreadsheetId,
    spreadsheetUrl,
    webhookUrl,
    isCustomSheet: Boolean(customId && customId !== DEFAULT_GOOGLE_SHEET_ID),
  };
}

export interface GoogleSheetRowPayload {
  createdAt: string;
  repCode: string;
  creatorName: string;
  email: string;
  phone: string;
  recipientName: string;
  occasion: string;
  cardTitle: string;
  sharingDepth: string;
  sourceCard: string;
  cardViews: number;
  viralClicks: number;
  cardSlug: string;
  cardUrl: string;
}

export function buildGoogleSheetRowPayload(
  card: Pick<
    Card,
    | "createdAt"
    | "repCode"
    | "senderName"
    | "senderEmail"
    | "senderPhone"
    | "recipientName"
    | "occasion"
    | "title"
    | "viralGeneration"
    | "sourceCardSlug"
    | "viewCount"
    | "viralClickCount"
    | "slug"
  >,
  origin = DEFAULT_PUBLIC_SITE_ORIGIN,
): GoogleSheetRowPayload {
  const cleanOrigin = origin.replace(/\/+$/, "") || DEFAULT_PUBLIC_SITE_ORIGIN;
  const sharePath = buildCardSharePath(card.slug, card.repCode);
  const createdAtDate = card.createdAt ? new Date(card.createdAt) : new Date();
  const createdAtIso = Number.isNaN(createdAtDate.getTime())
    ? new Date().toISOString()
    : createdAtDate.toISOString();

  return {
    createdAt: createdAtIso,
    repCode: card.repCode ?? "DIRECT",
    creatorName: card.senderName,
    email: card.senderEmail ?? "",
    phone: card.senderPhone ?? "",
    recipientName: card.recipientName,
    occasion: getOccasionLabel(card.occasion),
    cardTitle: card.title,
    sharingDepth:
      (card.viralGeneration ?? 1) > 1
        ? `Viral Gen ${card.viralGeneration}`
        : "Direct Gen 1",
    sourceCard: card.sourceCardSlug ?? "Direct Studio Visit",
    cardViews: card.viewCount ?? 0,
    viralClicks: card.viralClickCount ?? 0,
    cardSlug: card.slug,
    cardUrl: `${cleanOrigin}${sharePath}`,
  };
}

export function toGoogleSheetValuesRow(
  payload: GoogleSheetRowPayload,
): (string | number)[] {
  return [
    payload.createdAt,
    payload.repCode,
    payload.creatorName,
    payload.email,
    payload.phone,
    payload.recipientName,
    payload.occasion,
    payload.cardTitle,
    payload.sharingDepth,
    payload.sourceCard,
    payload.cardViews,
    payload.viralClicks,
    payload.cardSlug,
    payload.cardUrl,
  ];
}

function isAutomatedTestRuntime(): boolean {
  return (
    process.env.VITEST === "true" ||
    Boolean(process.env.VITEST_WORKER_ID) ||
    process.env.NODE_ENV === "test"
  );
}

const CONNECTOR_ENV_PATH = "/home/ubuntu/.connector_env";

/**
 * Load fresh Google Workspace CLI env tokens from the Sandbox connector file when present,
 * without hardcoding or persisting any credentials in project files.
 */
function buildGwsEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...process.env };
  if (env.GOOGLE_WORKSPACE_CLI_TOKEN || env.GOOGLE_WORKSPACE_CLI_CREDENTIALS_FILE) {
    return env;
  }
  try {
    if (!fs.existsSync(CONNECTOR_ENV_PATH)) {
      return env;
    }
    const raw = fs.readFileSync(CONNECTOR_ENV_PATH, "utf8");
    for (const line of raw.split(/\r?\n/)) {
      const match = line.match(
        /^\s*(?:export\s+)?(GOOGLE_WORKSPACE_CLI_TOKEN|GOOGLE_DRIVE_TOKEN|GOOGLE_WORKSPACE_CLI_CREDENTIALS_FILE)=(.*)$/,
      );
      if (!match) continue;
      const key = match[1];
      let val = match[2].trim();
      if (
        (val.startsWith("'") && val.endsWith("'")) ||
        (val.startsWith('"') && val.endsWith('"'))
      ) {
        val = val.slice(1, -1);
      }
      if (key && val) {
        env[key] = val;
      }
    }
  } catch {
    // Ignore if connector file is unavailable (e.g. standalone published container)
  }
  return env;
}

let cachedGwsAvailable: { value: boolean; checkedAt: number } | null = null;
const GWS_CACHE_TTL_MS = 60_000;

export async function isGwsDirectSyncAvailable(): Promise<boolean> {
  if (isAutomatedTestRuntime()) return false;
  const now = Date.now();
  if (cachedGwsAvailable && now - cachedGwsAvailable.checkedAt < GWS_CACHE_TTL_MS) {
    return cachedGwsAvailable.value;
  }

  try {
    const gwsEnv = buildGwsEnv();
    const hasAuth = Boolean(
      gwsEnv.GOOGLE_WORKSPACE_CLI_TOKEN ||
        gwsEnv.GOOGLE_WORKSPACE_CLI_CREDENTIALS_FILE,
    );
    if (!hasAuth) {
      cachedGwsAvailable = { value: false, checkedAt: now };
      return false;
    }
    await execFileAsync("gws", ["--version"], { timeout: 3_000, env: gwsEnv });
    cachedGwsAvailable = { value: true, checkedAt: now };
    return true;
  } catch {
    cachedGwsAvailable = { value: false, checkedAt: now };
    return false;
  }
}

async function readExistingSlugsViaGws(
  spreadsheetId: string,
): Promise<Set<string>> {
  const existing = new Set<string>();
  try {
    const { stdout } = await execFileAsync(
      "gws",
      [
        "sheets",
        "spreadsheets",
        "values",
        "get",
        "--params",
        JSON.stringify({
          spreadsheetId,
          range: `'${DEFAULT_GOOGLE_SHEET_TAB}'!M2:M5000`,
        }),
      ],
      { timeout: 12_000, maxBuffer: 2 * 1024 * 1024, env: buildGwsEnv() },
    );
    const parsed = JSON.parse(stdout) as { values?: unknown[][] };
    if (Array.isArray(parsed.values)) {
      for (const row of parsed.values) {
        const slug = typeof row?.[0] === "string" ? row[0].trim() : "";
        if (slug) existing.add(slug);
      }
    }
  } catch (err) {
    console.warn("[GoogleSheets] Could not read existing slugs via gws:", err);
  }
  return existing;
}

async function appendValuesViaGws(
  spreadsheetId: string,
  values: (string | number)[][],
): Promise<{ ok: boolean; error?: string }> {
  if (values.length === 0) return { ok: true };
  try {
    await execFileAsync(
      "gws",
      [
        "sheets",
        "spreadsheets",
        "values",
        "append",
        "--params",
        JSON.stringify({
          spreadsheetId,
          range: `'${DEFAULT_GOOGLE_SHEET_TAB}'!A:N`,
          valueInputOption: "USER_ENTERED",
          insertDataOption: "INSERT_ROWS",
        }),
        "--json",
        JSON.stringify({ values }),
      ],
      { timeout: 15_000, maxBuffer: 2 * 1024 * 1024, env: buildGwsEnv() },
    );
    return { ok: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Failed to append to Google Sheet";
    console.warn("[GoogleSheets] gws append error:", message);
    return { ok: false, error: message };
  }
}

async function postRowsViaWebhook(
  webhookUrl: string,
  spreadsheetId: string,
  rows: GoogleSheetRowPayload[],
): Promise<{ ok: boolean; error?: string }> {
  if (rows.length === 0) return { ok: true };
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 10_000);
    const response = await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        spreadsheetId,
        tabName: DEFAULT_GOOGLE_SHEET_TAB,
        headers: GOOGLE_SHEET_HEADERS,
        rows,
        values: rows.map(toGoogleSheetValuesRow),
      }),
      signal: controller.signal,
    });
    clearTimeout(timer);

    if (!response.ok) {
      return {
        ok: false,
        error: `Webhook returned HTTP ${response.status}`,
      };
    }
    return { ok: true };
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Webhook sync request failed";
    console.warn("[GoogleSheets] webhook sync error:", message);
    return { ok: false, error: message };
  }
}

export interface SyncCardsToSheetResult {
  ok: boolean;
  mode: "gws" | "webhook" | "unavailable" | "test-skipped";
  appendedCount: number;
  alreadyInSheetCount: number;
  syncedCardIds: number[];
  spreadsheetId: string;
  spreadsheetUrl: string;
  message: string;
}

/**
 * Sync one or more card creator records (name, email, phone, card details)
 * into the target Google Drive spreadsheet without creating duplicate rows.
 */
export async function syncCardsToGoogleSheet(params: {
  cards: Card[];
  rep?: Pick<Rep, "googleSheetUrl" | "googleSheetWebhookUrl"> | null;
  origin?: string;
  checkExistingSlugs?: boolean;
}): Promise<SyncCardsToSheetResult> {
  const target = resolveSheetTarget(params.rep);

  if (params.cards.length === 0) {
    return {
      ok: true,
      mode: isAutomatedTestRuntime() ? "test-skipped" : "gws",
      appendedCount: 0,
      alreadyInSheetCount: 0,
      syncedCardIds: [],
      spreadsheetId: target.spreadsheetId,
      spreadsheetUrl: target.spreadsheetUrl,
      message: "No contacts to sync yet.",
    };
  }

  if (isAutomatedTestRuntime()) {
    return {
      ok: true,
      mode: "test-skipped",
      appendedCount: 0,
      alreadyInSheetCount: 0,
      syncedCardIds: [],
      spreadsheetId: target.spreadsheetId,
      spreadsheetUrl: target.spreadsheetUrl,
      message: "External Google Sheets sync is skipped in isolated test runs.",
    };
  }

  // Prefer webhook when explicitly configured (enables 24/7 sync on published containers)
  if (target.webhookUrl) {
    const payloads = params.cards.map((card) =>
      buildGoogleSheetRowPayload(card, params.origin),
    );
    const webhookRes = await postRowsViaWebhook(
      target.webhookUrl,
      target.spreadsheetId,
      payloads,
    );
    if (webhookRes.ok) {
      return {
        ok: true,
        mode: "webhook",
        appendedCount: params.cards.length,
        alreadyInSheetCount: 0,
        syncedCardIds: params.cards.map((c) => c.id),
        spreadsheetId: target.spreadsheetId,
        spreadsheetUrl: target.spreadsheetUrl,
        message: `Synced ${params.cards.length} contact(s) to Google Sheet via webhook.`,
      };
    }
  }

  // Direct Google Drive sync via pre-authenticated gws CLI
  const gwsReady = await isGwsDirectSyncAvailable();
  if (!gwsReady) {
    return {
      ok: false,
      mode: "unavailable",
      appendedCount: 0,
      alreadyInSheetCount: 0,
      syncedCardIds: [],
      spreadsheetId: target.spreadsheetId,
      spreadsheetUrl: target.spreadsheetUrl,
      message:
        "Add your Google Apps Script Web App URL under Google Sheet Sync to push live contacts directly from the published website.",
    };
  }

  let existingSlugs = new Set<string>();
  if (params.checkExistingSlugs !== false) {
    existingSlugs = await readExistingSlugsViaGws(target.spreadsheetId);
  }

  const cardsToAppend: Card[] = [];
  const alreadyPresentIds: number[] = [];

  for (const card of params.cards) {
    if (existingSlugs.has(card.slug)) {
      alreadyPresentIds.push(card.id);
    } else {
      cardsToAppend.push(card);
    }
  }

  if (cardsToAppend.length > 0) {
    const values = cardsToAppend.map((card) =>
      toGoogleSheetValuesRow(buildGoogleSheetRowPayload(card, params.origin)),
    );
    const appendRes = await appendValuesViaGws(target.spreadsheetId, values);
    if (!appendRes.ok) {
      return {
        ok: false,
        mode: "gws",
        appendedCount: 0,
        alreadyInSheetCount: alreadyPresentIds.length,
        syncedCardIds: alreadyPresentIds,
        spreadsheetId: target.spreadsheetId,
        spreadsheetUrl: target.spreadsheetUrl,
        message: appendRes.error || "Could not write to Google Drive spreadsheet.",
      };
    }
  }

  const allSyncedIds = [
    ...alreadyPresentIds,
    ...cardsToAppend.map((c) => c.id),
  ];

  const message =
    cardsToAppend.length > 0
      ? `Added ${cardsToAppend.length} contact${cardsToAppend.length === 1 ? "" : "s"} to your Google Drive spreadsheet!`
      : `All ${alreadyPresentIds.length} contact${alreadyPresentIds.length === 1 ? "" : "s"} are already in your Google Drive spreadsheet.`;

  return {
    ok: true,
    mode: "gws",
    appendedCount: cardsToAppend.length,
    alreadyInSheetCount: alreadyPresentIds.length,
    syncedCardIds: allSyncedIds,
    spreadsheetId: target.spreadsheetId,
    spreadsheetUrl: target.spreadsheetUrl,
    message,
  };
}

/**
 * Compact Google Apps Script snippet reps can optionally deploy on their Google Sheet
 * for 24/7 direct webhook pushes from any published custom domain.
 */
export const GOOGLE_APPS_SCRIPT_BRIDGE_SNIPPET = `function doPost(e) {
  var body = JSON.parse(e.postData.contents);
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(body.tabName || "Viral Sharing Contacts") || ss.getSheets()[0];
  var existing = sheet.getLastRow() > 1
    ? sheet.getRange(2, 13, sheet.getLastRow() - 1, 1).getValues().flat()
    : [];
  var slugSet = {};
  existing.forEach(function(s) { if (s) slugSet[String(s)] = true; });
  (body.values || []).forEach(function(row) {
    var slug = String(row[12] || "");
    if (!slug || !slugSet[slug]) {
      sheet.appendRow(row);
      if (slug) slugSet[slug] = true;
    }
  });
  return ContentService.createTextOutput(JSON.stringify({ ok: true }))
    .setMimeType(ContentService.MimeType.JSON);
}`;
