import { afterAll, describe, expect, it } from "vitest";
import {
  buildCardSharePath,
  buildRenewalsForLifeUrl,
  buildRenewalsForLifestyleUrl,
  buildRepReplicatedPath,
  buildTemplateSharePath,
  buildViralBuilderPath,
  decodeCustomMusicAttachment,
  DREAMS_SHARE_TEMPLATES,
  encodeCustomMusicAttachment,
  FEATURED_DEMO_REP_CODE,
  getDreamsShareTemplateById,
  isCustomMusicMediaItem,
  MUSIC_SEARCH_MOOD_CHIPS,
  normalizeRepCode,
  normalizeRepHubGateCode,
  OCCASION_OPTIONS,
  OCCASION_WRITING_SUGGESTIONS,
  POPULAR_CLASSIC_TRACKS,
  renderDreamsTemplateMessage,
  splitCardMediaAndCustomMusic,
} from "../shared/catalog";
import { appRouter } from "./routers";
import { closeDb } from "./db";
import {
  buildGoogleSheetRowPayload,
  DEFAULT_GOOGLE_SHEET_ID,
  extractSpreadsheetId,
  resolveSheetTarget,
  toGoogleSheetValuesRow,
} from "./services/googleSheets";
import type { TrpcContext } from "./_core/context";

function createPublicContext(): TrpcContext {
  return {
    user: null,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => undefined,
    } as unknown as TrpcContext["res"],
  };
}

describe("Dreams AI Cards — Pure Rep & Viral Link Helpers", () => {
  it("normalizes rep IDs cleanly and rejects reserved paths", () => {
    expect(normalizeRepCode("aa0233")).toBe("AA0233");
    expect(normalizeRepCode(" /AA0233/ ")).toBe("AA0233");
    expect(normalizeRepCode("Rep-99_Pro")).toBe("REP-99_PRO");
    expect(normalizeRepCode("reps")).toBeNull();
    expect(normalizeRepCode("404")).toBeNull();
    expect(normalizeRepCode("api")).toBeNull();
    expect(normalizeRepCode("a")).toBeNull();
    expect(normalizeRepCode("invalid space")).toBeNull();
    expect(FEATURED_DEMO_REP_CODE).toBe("AA0233");
  });

  it("constructs consistent share paths and viral recipient-to-builder paths", () => {
    expect(buildCardSharePath("holiday-demo-abc123", "aa0233")).toBe(
      "/AA0233/c/holiday-demo-abc123",
    );
    expect(buildCardSharePath("holiday-demo-abc123", null)).toBe(
      "/c/holiday-demo-abc123",
    );
    expect(buildViralBuilderPath("aa0233")).toBe("/AA0233#builder");
    expect(buildViralBuilderPath(undefined)).toBe("/#builder");
    expect(buildViralBuilderPath("aa0233", "xmas-demo-123")).toBe(
      "/AA0233?from=xmas-demo-123#builder",
    );
    expect(buildRepReplicatedPath("aa0233")).toBe("/AA0233");
  });

  it("enforces AA + 4 digits for the Rep Hub Access Gate and builds Explore Dreams URLs", () => {
    expect(normalizeRepHubGateCode("AA0000")).toBe("AA0000");
    expect(normalizeRepHubGateCode("aa0233")).toBe("AA0233");
    expect(normalizeRepHubGateCode(" aa9999 ")).toBe("AA9999");
    expect(normalizeRepHubGateCode("AA4821")).toBe("AA4821");
    expect(normalizeRepHubGateCode("BB0233")).toBeNull();
    expect(normalizeRepHubGateCode("AA023")).toBeNull();
    expect(normalizeRepHubGateCode("AA02334")).toBeNull();
    expect(normalizeRepHubGateCode("AA02A3")).toBeNull();
    expect(normalizeRepHubGateCode("1234")).toBeNull();
    expect(normalizeRepHubGateCode("")).toBeNull();
    expect(buildRenewalsForLifeUrl("AA0233")).toBe(
      "https://renewalsforlife.info/?refid=AA0233",
    );
    expect(buildRenewalsForLifeUrl("AA0000")).toBe(
      "https://renewalsforlife.info/?refid=AA0000",
    );
  });

  it("provides writing suggestions for every occasion and 11 updated shareable DREAMS templates", () => {
    for (const occ of OCCASION_OPTIONS) {
      const list = OCCASION_WRITING_SUGGESTIONS[occ.id];
      expect(Array.isArray(list)).toBe(true);
      expect(list.length).toBeGreaterThanOrEqual(3);
    }

    expect(DREAMS_SHARE_TEMPLATES).toHaveLength(11);

    const wave = getDreamsShareTemplateById("wave-of-opportunity");
    const power = getDreamsShareTemplateById("power-business-plan");
    expect(wave).not.toBeNull();
    expect(power).not.toBeNull();

    const waveRendered = renderDreamsTemplateMessage(wave!, "aa0233");
    expect(waveRendered).toContain("7,500+");
    expect(waveRendered).toContain("$800K+");
    expect(waveRendered).toContain("220 Sandler");
    expect(waveRendered).toContain("$18 PEPM");
    expect(waveRendered).toContain("$30 PEPM");
    expect(waveRendered).toContain("TruMark Health");
    expect(waveRendered).toContain("DREAMS Tax");
    expect(waveRendered).toContain("DREAMS Score AI");
    expect(waveRendered).toContain("AI Leverage Lab");
    expect(waveRendered).toContain("Who is your beneficiary?");
    expect(waveRendered).toContain("https://renewalsforlife.info/?refid=AA0233");
    expect(waveRendered).toContain("https://renewalsforlifestyle.com/AA0233/");
    expect(waveRendered.length).toBeLessThanOrEqual(4000);

    const powerRendered = renderDreamsTemplateMessage(power!, "AA4821");
    expect(powerRendered).toContain("NAME THE NUMBER");
    expect(powerRendered).toContain("Stop-Selling Test");
    expect(powerRendered).toContain("CHOOSE A RESULT");
    expect(powerRendered).toContain("PROTECT THE TIME");
    expect(powerRendered).toContain("Think big and keep it simple.");
    expect(powerRendered).toContain("https://renewalsforlifestyle.com/AA4821/");
    expect(powerRendered.length).toBeLessThanOrEqual(4000);

    expect(buildRenewalsForLifestyleUrl("aa0233")).toBe(
      "https://renewalsforlifestyle.com/AA0233/",
    );
    expect(buildTemplateSharePath("wave-of-opportunity", "aa0233")).toBe(
      "/AA0233?template=wave-of-opportunity#builder",
    );

    // Verify zero legacy brand or forbidden demo code strings remain in any DREAMS template
    for (const tpl of DREAMS_SHARE_TEMPLATES) {
      const combined = `${tpl.name} ${tpl.description} ${renderDreamsTemplateMessage(tpl, "AA0233")}`;
      expect(combined).not.toMatch(/Virtual Financial/i);
      expect(combined).not.toMatch(/\bWFG\b/);
      expect(combined).not.toMatch(/AA003\b/);
    }
  });

  it("encodes, decodes, and separates custom searched music attachments cleanly from visual slides", () => {
    expect(POPULAR_CLASSIC_TRACKS.length).toBeGreaterThanOrEqual(8);
    expect(MUSIC_SEARCH_MOOD_CHIPS.length).toBeGreaterThanOrEqual(8);

    const sample = POPULAR_CLASSIC_TRACKS[0]!;
    const encoded = encodeCustomMusicAttachment(sample);
    expect(encoded.mediaType).toBe("video");
    expect(encoded.mimeType).toBe("audio/mp4");
    expect(encoded.storageKey.length).toBeLessThanOrEqual(512);
    expect(encoded.caption.length).toBeLessThanOrEqual(240);
    expect(isCustomMusicMediaItem(encoded)).toBe(true);

    const decoded = decodeCustomMusicAttachment(encoded);
    expect(decoded).not.toBeNull();
    expect(decoded?.title).toBe(sample.title);
    expect(decoded?.artist).toBe(sample.artist);
    expect(decoded?.url).toBe(sample.url);
    expect(decoded?.externalTrackId).toBe(sample.externalTrackId);
    expect(decoded?.artworkUrl).toBe(sample.artworkUrl);

    const { visualMedia, customMusic } = splitCardMediaAndCustomMusic([
      {
        storageKey: "public/cards/uploads/photo1.jpg",
        mimeType: "image/jpeg",
        url: "/manus-storage/public/cards/uploads/photo1.jpg",
        caption: "Birthday cake",
      },
      encoded,
    ]);
    expect(visualMedia).toHaveLength(1);
    expect(visualMedia[0]?.caption).toBe("Birthday cake");
    expect(customMusic?.title).toBe(sample.title);
    expect(customMusic?.artist).toBe(sample.artist);
  });
});

describe("Dreams AI Cards — Full-Stack Database & Attribution Flow", () => {
  const caller = appRouter.createCaller(createPublicContext());

  afterAll(async () => {
    await closeDb();
  });

  it("upserts a rep profile, records visits, creates a multimedia card, preserves slide order, and tracks viral attribution", async () => {
    const repCode = "AA0233";

    // 1. Upsert rep replication profile
    const savedRep = await caller.reps.upsertProfile({
      repCode: "aa0233",
      name: "Dreams Showcase Partner",
      tagline: "Celebrating milestones with Dreams AI Cards",
      contactUrl: "https://renewalsforlifestyle.com/AA0233/",
      contactEmail: "partner@example.com",
      accentTheme: "cyan-gold",
    });

    expect(savedRep.rep?.repCode).toBe(repCode);
    expect(savedRep.replicatedPath).toBe("/AA0233");

    // 2. Record a replicated landing visit
    const visit = await caller.reps.trackVisit({ repCode: "aa0233" });
    expect(visit.recorded).toBe(true);

    // 3. Create a card with ordered photo + video attachments under rep attribution
    const created = await caller.cards.create({
      occasion: "christmas-2026",
      cardFormat: "cinematic-slideshow",
      title: "Merry Christmas 2026",
      subtitle: "From our home to yours",
      recipientName: "Elena & Marcus",
      senderName: "The Carter Family",
      senderEmail: "carter.family@example.com",
      senderPhone: "(555) 890-1234",
      message:
        "Wishing you peaceful mornings, glowing lights, and joyful memories all season long.",
      themeId: "cosmic-gold",
      fontStyle: "editorial-serif",
      borderStyle: "gold-foil",
      ambientEffect: "snowfall",
      musicTrackId: "starlight-hearth",
      repCode: "aa0233",
      media: [
        {
          mediaType: "image",
          storageKey: "public/cards/uploads/slide-one.webp",
          url: "/manus-storage/public/cards/uploads/slide-one.webp",
          mimeType: "image/webp",
          caption: "First winter snowfall",
          sortOrder: 0,
        },
        {
          mediaType: "video",
          storageKey: "public/cards/uploads/holiday-toast.mp4",
          url: "/manus-storage/public/cards/uploads/holiday-toast.mp4",
          mimeType: "video/mp4",
          caption: "Our Christmas Eve toast",
          sortOrder: 1,
        },
        {
          mediaType: "image",
          storageKey: "public/cards/uploads/slide-three.webp",
          url: "/manus-storage/public/cards/uploads/slide-three.webp",
          mimeType: "image/webp",
          caption: "Cheers to 2027",
          sortOrder: 2,
        },
      ],
    });

    expect(created.card.repCode).toBe(repCode);
    expect(created.sharePath).toBe(`/AA0233/c/${created.card.slug}`);
    expect(created.viralBuilderPath).toBe("/AA0233#builder");
    expect(created.media).toHaveLength(3);
    expect(created.media[0]?.mediaType).toBe("image");
    expect(created.media[1]?.mediaType).toBe("video");
    expect(created.media[1]?.caption).toBe("Our Christmas Eve toast");
    expect(created.media[2]?.sortOrder).toBe(2);

    // 4. Retrieve card via plain /c/:slug (no rep in URL) and confirm persisted repCode flows into viral footer
    const loaded = await caller.cards.getBySlug({
      slug: created.card.slug,
      trackView: true,
    });

    expect(loaded.card.slug).toBe(created.card.slug);
    expect(loaded.card.viewCount).toBe(1);
    expect(loaded.effectiveRepCode).toBe(repCode);
    expect(loaded.rep?.name).toBe("Dreams Showcase Partner");
    expect(loaded.viralBuilderPath).toBe("/AA0233#builder");
    expect(loaded.media.map((m) => m.caption)).toEqual([
      "First winter snowfall",
      "Our Christmas Eve toast",
      "Cheers to 2027",
    ]);

    // 5. Simulate recipient clicking "Build Your Own AI Card" in the viral footer
    const viralClick = await caller.cards.trackViralClick({
      slug: created.card.slug,
    });

    expect(viralClick.tracked).toBe(true);
    expect(viralClick.effectiveRepCode).toBe(repCode);
    expect(viralClick.viralBuilderPath).toBe(
      `/AA0233?from=${created.card.slug}#builder`,
    );

    // 5b. Simulate recipient building a Gen-2 viral card from that link (even without passing repCode explicitly!)
    const gen2Card = await caller.cards.create({
      occasion: "new-years-2027",
      cardFormat: "luxury-gold-foil",
      title: "Happy New Year 2027",
      subtitle: "Inspired by your Christmas card",
      recipientName: "Grandma & Grandpa",
      senderName: "Elena & Marcus",
      senderEmail: "elena.marcus@example.com",
      senderPhone: "(555) 444-2027",
      message: "Wishing you health, laughter, and joy throughout 2027!",
      themeId: "champagne-gala",
      fontStyle: "editorial-serif",
      borderStyle: "gold-foil",
      ambientEffect: "gold-sparkles",
      musicTrackId: "midnight-champagne",
      repCode: null,
      sourceCardSlug: created.card.slug,
      media: [],
    });

    expect(gen2Card.card.repCode).toBe(repCode);
    expect(gen2Card.card.viralGeneration).toBe(2);
    expect(gen2Card.card.sourceCardSlug).toBe(created.card.slug);
    expect(gen2Card.card.senderEmail).toBe("elena.marcus@example.com");

    // 6. Verify Rep Replication Hub live analytics reflect every event
    const dashboard = await caller.reps.getProfile({ repCode });
    expect(dashboard).not.toBeNull();
    expect(dashboard!.analytics.cardsCreated).toBeGreaterThanOrEqual(2);
    expect(dashboard!.analytics.viralChainCards).toBeGreaterThanOrEqual(1);
    expect(dashboard!.analytics.leadsWithContact).toBeGreaterThanOrEqual(2);
    expect(dashboard!.analytics.totalCardViews).toBeGreaterThanOrEqual(1);
    expect(dashboard!.analytics.viralCtaClicks).toBeGreaterThanOrEqual(1);
    expect(dashboard!.analytics.repVisits).toBeGreaterThanOrEqual(1);
    expect(
      dashboard!.analytics.recentCards.some((c) => c.slug === created.card.slug),
    ).toBe(true);
    expect(
      dashboard!.analytics.recentCards.some((c) => c.slug === gen2Card.card.slug),
    ).toBe(true);
  });

  it("creates an unattributed card cleanly and returns /c/:slug and /#builder", async () => {
    const created = await caller.cards.create({
      occasion: "birthday",
      cardFormat: "two-sided-keepsake",
      title: "Happy Birthday Maya!",
      subtitle: "Celebrating your brightest year",
      recipientName: "Maya",
      senderName: "Liam",
      message: "Hope today brings laughter, cake, and unforgettable memories.",
      themeId: "ivory-atelier",
      fontStyle: "editorial-serif",
      borderStyle: "double-heirloom",
      ambientEffect: "confetti",
      musicTrackId: "golden-candles",
      repCode: null,
      media: [
        {
          mediaType: "image",
          storageKey: "public/cards/uploads/bday.webp",
          url: "/manus-storage/public/cards/uploads/bday.webp",
          mimeType: "image/webp",
          caption: "Birthday wish",
          sortOrder: 0,
        },
      ],
    });

    expect(created.card.repCode).toBeNull();
    expect(created.sharePath).toBe(`/c/${created.card.slug}`);
    expect(created.viralBuilderPath).toBe("/#builder");
  });

  it("persists and round-trips a card created with a custom searched song without polluting visual slides", async () => {
    const sinatra = POPULAR_CLASSIC_TRACKS.find((t) => t.artist === "Frank Sinatra")!;
    const encodedSong = encodeCustomMusicAttachment(sinatra);

    const created = await caller.cards.create({
      occasion: "birthday",
      cardFormat: "cinematic-slideshow",
      title: "Happy 80th Birthday!",
      subtitle: "Celebrating a lifetime of joy",
      recipientName: "Greg",
      senderName: "Friends & Family",
      message: "Here is to an unforgettable 80th birthday celebration!",
      themeId: "emerald-hearth",
      fontStyle: "editorial-serif",
      borderStyle: "gold-foil",
      ambientEffect: "confetti",
      musicTrackId: "golden-candles",
      repCode: null,
      media: [
        {
          mediaType: "image",
          storageKey: "public/cards/uploads/party.webp",
          url: "/manus-storage/public/cards/uploads/party.webp",
          mimeType: "image/webp",
          caption: "Cheers!",
          sortOrder: 0,
        },
        {
          mediaType: "image",
          storageKey: "stock-photo:wp:9166",
          url: "https://pd.w.org/2026/12/9166b2a99969add55.85431401-1230x1536.jpg",
          mimeType: "image/jpeg",
          caption: null,
          sortOrder: 1,
        },
        encodedSong,
      ],
    });

    const loaded = await caller.cards.getBySlug({
      slug: created.card.slug,
      trackView: false,
    });

    const { visualMedia, customMusic } = splitCardMediaAndCustomMusic(loaded.media);
    expect(visualMedia).toHaveLength(2);
    expect(visualMedia[0]?.caption).toBe("Cheers!");
    expect(visualMedia[1]?.url).toBe(
      "https://pd.w.org/2026/12/9166b2a99969add55.85431401-1230x1536.jpg",
    );
    expect(customMusic).not.toBeNull();
    expect(customMusic?.title).toBe("My Way");
    expect(customMusic?.artist).toBe("Frank Sinatra");
    expect(customMusic?.url).toBe(sinatra.url);
    expect(customMusic?.externalTrackId).toBe(sinatra.externalTrackId);
  });

  it("rejects unknown card slugs with NOT_FOUND and invalid rep contact URLs with BAD_REQUEST", async () => {
    await expect(
      caller.cards.getBySlug({ slug: "nonexistent-card-slug-999" }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });

    await expect(
      caller.reps.upsertProfile({
        repCode: "VALID99",
        name: "Test Rep",
        contactUrl: "javascript:alert(1)",
      }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });

    await expect(
      caller.reps.upsertProfile({
        repCode: "VALID99",
        name: "Test Rep",
        googleSheetUrl: "https://example.com/not-a-sheet",
      }),
    ).rejects.toMatchObject({ code: "BAD_REQUEST" });
  });

  it("formats viral sharing rows for Google Sheets, resolves custom sheet URLs, and skips live Drive writes in test mode", async () => {
    expect(
      extractSpreadsheetId(
        "https://docs.google.com/spreadsheets/d/1Kj32g1ibPc-LdVvwKTew4CbinD_Jn2Vhyf9Q6A0eKy0/edit#gid=0",
      ),
    ).toBe("1Kj32g1ibPc-LdVvwKTew4CbinD_Jn2Vhyf9Q6A0eKy0");
    expect(extractSpreadsheetId("https://example.com/bad")).toBeNull();

    const defaultTarget = resolveSheetTarget(null);
    expect(defaultTarget.spreadsheetId).toBe(DEFAULT_GOOGLE_SHEET_ID);
    expect(defaultTarget.isCustomSheet).toBe(false);

    const rowPayload = buildGoogleSheetRowPayload(
      {
        createdAt: new Date("2026-12-21T12:00:00.000Z"),
        repCode: "AA0233",
        senderName: "Alex Rivera",
        senderEmail: "alex@example.com",
        senderPhone: "(555) 123-4567",
        recipientName: "Jordan Lee",
        occasion: "christmas-2026",
        title: "Merry Christmas 2026",
        viralGeneration: 2,
        sourceCardSlug: "christmas-2026-showcase",
        viewCount: 14,
        viralClickCount: 3,
        slug: "christmas-2026-jordan-abc123",
      },
    );
    const valuesRow = toGoogleSheetValuesRow(rowPayload);
    expect(valuesRow).toHaveLength(14);
    expect(valuesRow[1]).toBe("AA0233");
    expect(valuesRow[2]).toBe("Alex Rivera");
    expect(valuesRow[3]).toBe("alex@example.com");
    expect(valuesRow[4]).toBe("(555) 123-4567");
    expect(valuesRow[8]).toBe("Viral Gen 2");
    expect(valuesRow[13]).toBe(
      "https://dreamscards.com/AA0233/c/christmas-2026-jordan-abc123",
    );

    const status = await caller.reps.getSheetStatus({ repCode: "AA0233" });
    expect(status.spreadsheetId).toBe(DEFAULT_GOOGLE_SHEET_ID);
    expect(status.spreadsheetUrl).toContain(DEFAULT_GOOGLE_SHEET_ID);

    const syncResult = await caller.reps.syncToGoogleSheet({
      repCode: "AA0233",
    });
    expect(syncResult.ok).toBe(true);
    expect(syncResult.mode).toBe("test-skipped");
  });
});
