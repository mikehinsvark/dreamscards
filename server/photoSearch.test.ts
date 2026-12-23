import { describe, expect, it } from "vitest";
import {
  buildPhotoFallbackTerms,
  cleanPhotoCaption,
  defaultPhotoQueryForOccasion,
  parseWordPressPhotos,
  PHOTO_SEARCH_IDEA_CHIPS,
} from "../client/src/lib/photoSearch";
import {
  MAX_CUSTOM_CHIPS,
  mergeWithCustomChip,
  normalizeCustomChip,
} from "../client/src/lib/customIdeaChips";
import { MUSIC_SEARCH_MOOD_CHIPS } from "../shared/customMusic";

describe("photoSearch helpers", () => {
  it("strips HTML tags and decodes entities cleanly in captions", () => {
    expect(
      cleanPhotoCaption("<p>Red &amp; Gold Christmas Tree &#8217;26</p>\n"),
    ).toBe("Red & Gold Christmas Tree '26");

    const longCaption = `<p>${"A very bright festive snow scene ".repeat(6)}</p>`;
    const cleaned = cleanPhotoCaption(longCaption);
    expect(cleaned.length).toBeLessThanOrEqual(110);
    expect(cleaned.endsWith("...")).toBe(true);
  });

  it("extracts smart fallback keywords for multi-word queries", () => {
    expect(buildPhotoFallbackTerms("thank you flowers")).toEqual(["flowers"]);
    expect(buildPhotoFallbackTerms("new year fireworks")).toEqual([
      "fireworks",
    ]);
    expect(buildPhotoFallbackTerms("snowy cabin")).toContain("cabin");
    expect(buildPhotoFallbackTerms("snowy cabin")).toContain("snow");
    expect(buildPhotoFallbackTerms("roses")).toEqual([]);
  });

  it("maps every occasion to a crisp starter query and includes 10 idea chips", () => {
    expect(PHOTO_SEARCH_IDEA_CHIPS.length).toBe(15);
    expect(PHOTO_SEARCH_IDEA_CHIPS.some((c) => c.label === "Golf")).toBe(true);
    expect(
      PHOTO_SEARCH_IDEA_CHIPS.some((c) => c.label === "Tropical Resort"),
    ).toBe(true);
    expect(
      PHOTO_SEARCH_IDEA_CHIPS.some((c) => c.label === "Luxury Travel"),
    ).toBe(true);
    expect(MUSIC_SEARCH_MOOD_CHIPS.length).toBe(13);
    expect(defaultPhotoQueryForOccasion("christmas-2026")).toBe(
      "christmas tree",
    );
    expect(defaultPhotoQueryForOccasion("birthday")).toBe("birthday cake");
    expect(defaultPhotoQueryForOccasion("new-years-2027")).toBe("fireworks");
    expect(defaultPhotoQueryForOccasion("anniversary")).toBe("red roses");
  });

  it("normalizes, deduplicates, and caps custom user-pinned idea chips cleanly", () => {
    expect(normalizeCustomChip("  hawaii sunset  ")).toEqual({
      label: "Hawaii Sunset",
      query: "hawaii sunset",
      isCustom: true,
    });
    expect(normalizeCustomChip("a")).toBeNull();

    const first = mergeWithCustomChip([], PHOTO_SEARCH_IDEA_CHIPS, "pickleball");
    expect(first.added?.label).toBe("Pickleball");
    expect(first.chips).toHaveLength(1);

    // Duplicate against built-in or custom is rejected cleanly
    const dupBuiltIn = mergeWithCustomChip(
      first.chips,
      PHOTO_SEARCH_IDEA_CHIPS,
      "golf",
    );
    expect(dupBuiltIn.added).toBeNull();
    expect(dupBuiltIn.reason).toBe("duplicate");

    const dupCustom = mergeWithCustomChip(
      first.chips,
      PHOTO_SEARCH_IDEA_CHIPS,
      "Pickleball",
    );
    expect(dupCustom.added).toBeNull();
    expect(dupCustom.reason).toBe("duplicate");

    // Respects max custom chip limit
    const fullList = Array.from({ length: MAX_CUSTOM_CHIPS }, (_, i) => ({
      label: `Custom ${i + 1}`,
      query: `custom ${i + 1}`,
      isCustom: true,
    }));
    const capped = mergeWithCustomChip(
      fullList,
      PHOTO_SEARCH_IDEA_CHIPS,
      "extra chip",
    );
    expect(capped.added).toBeNull();
    expect(capped.reason).toBe("limit");
  });

  it("parses WordPress Photo Directory posts preferring high-res 1536x1536 or large sizes", () => {
    const parsed = parseWordPressPhotos([
      {
        id: 98765,
        title: { rendered: "98765" },
        content: { rendered: "<p>Decorated Christmas tree with red lights</p>" },
        _embedded: {
          "wp:featuredmedia": [
            {
              source_url: "https://pd.w.org/2026/12/original.jpg",
              mime_type: "image/jpeg",
              media_details: {
                width: 4000,
                height: 3000,
                sizes: {
                  medium: {
                    source_url: "https://pd.w.org/2026/12/original-300x225.jpg",
                    width: 300,
                    height: 225,
                    mime_type: "image/jpeg",
                  },
                  medium_large: {
                    source_url: "https://pd.w.org/2026/12/original-768x576.jpg",
                    width: 768,
                    height: 576,
                    mime_type: "image/jpeg",
                  },
                  "1536x1536": {
                    source_url:
                      "https://pd.w.org/2026/12/original-1536x1152.jpg",
                    width: 1536,
                    height: 1152,
                    mime_type: "image/jpeg",
                  },
                },
              },
            },
          ],
        },
      },
      {
        id: 111,
        _embedded: {
          "wp:featuredmedia": [{ source_url: "http://insecure.local/a.jpg" }],
        },
      },
    ]);

    expect(parsed).toHaveLength(1);
    expect(parsed[0]).toMatchObject({
      id: "wp-98765",
      storageKey: "stock-photo:wp:98765",
      title: "Decorated Christmas tree with red lights",
      thumbUrl: "https://pd.w.org/2026/12/original-768x576.jpg",
      fullUrl: "https://pd.w.org/2026/12/original-1536x1152.jpg",
      mimeType: "image/jpeg",
      source: "wordpress",
    });
  });

  it("converts card share routes into HTTP-200 /card/ links for rich SMS and iMessage previews", () => {
    expect(toRichPreviewCardPath("/AA0233/c/christmas-2026-abc123")).toBe(
      "/card/?s=christmas-2026-abc123&rep=AA0233",
    );
    expect(toRichPreviewCardPath("/aa0233/c/birthday-greg-carlston-gzicyh")).toBe(
      "/card/?s=birthday-greg-carlston-gzicyh&rep=AA0233",
    );
    expect(toRichPreviewCardPath("/c/birthday-greg-carlston-gzicyh")).toBe(
      "/card/?s=birthday-greg-carlston-gzicyh",
    );
    expect(toRichPreviewCardPath("/AA0233")).toBe("/AA0233");
  });
});
import { toRichPreviewCardPath } from "../client/src/lib/runtimeUrls";
