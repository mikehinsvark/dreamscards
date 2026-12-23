/**
 * Client-side free high-resolution photo search for Dreams AI Cards Studio.
 *
 * Primary source: WordPress Photo Directory REST API (100% CC0 public domain,
 * human-moderated real photography, CORS-enabled, zero API key, fast pd.w.org CDN).
 * Smart multi-word query rescue + optional Openverse fallback ensure nearly every
 * search returns crisp, watermark-free photos for any card occasion.
 */

import type { OccasionId } from "@shared/catalog";

export interface StockPhotoResult {
  id: string;
  storageKey: string;
  title: string;
  thumbUrl: string;
  fullUrl: string;
  mimeType: string;
  width?: number;
  height?: number;
  source: "wordpress" | "openverse";
}

export interface PhotoSearchResponse {
  photos: StockPhotoResult[];
  total: number;
  totalPages: number;
  page: number;
  hasMore: boolean;
  usedFallbackTerm?: string | null;
}

export interface PhotoIdeaChip {
  label: string;
  query: string;
}

export const PHOTO_SEARCH_IDEA_CHIPS: PhotoIdeaChip[] = [
  { label: "Christmas Tree", query: "christmas tree" },
  { label: "Winter Snow", query: "snow winter" },
  { label: "Fireworks", query: "fireworks" },
  { label: "Birthday Cake", query: "birthday cake" },
  { label: "Red Roses", query: "red roses" },
  { label: "Flowers", query: "flowers" },
  { label: "Beach Sunset", query: "beach sunset" },
  { label: "Tropical Resort", query: "tropical palm" },
  { label: "Golf", query: "golf" },
  { label: "Luxury Travel", query: "yacht" },
  { label: "Family Moments", query: "family" },
  { label: "Classic Cars", query: "vintage car" },
  { label: "Faith & Gratitude", query: "sunlight sky" },
  { label: "Mountains", query: "mountains" },
  { label: "Puppies", query: "puppy" },
];

export function defaultPhotoQueryForOccasion(occasion: OccasionId): string {
  switch (occasion) {
    case "christmas-2026":
      return "christmas tree";
    case "new-years-2027":
      return "fireworks";
    case "birthday":
      return "birthday cake";
    case "anniversary":
      return "red roses";
    case "thank-you":
      return "flowers";
    case "graduation":
      return "celebration";
    case "new-baby":
      return "baby";
    case "congratulations":
      return "fireworks";
    case "thinking-of-you":
      return "beach sunset";
    default:
      return "christmas tree";
  }
}

const STOP_WORDS = new Set([
  "a",
  "an",
  "the",
  "and",
  "or",
  "for",
  "of",
  "to",
  "in",
  "on",
  "with",
  "at",
  "by",
  "from",
  "my",
  "our",
  "your",
  "you",
  "happy",
  "merry",
  "thank",
  "thanks",
  "very",
  "best",
  "card",
  "cards",
  "photo",
  "photos",
  "picture",
  "pictures",
  "image",
  "images",
  "background",
  "wallpaper",
  "new",
  "year",
  "years",
  "day",
  "days",
  "2026",
  "2027",
]);

/**
 * Strip HTML tags and decode common HTML entities returned by WordPress REST responses.
 */
export function cleanPhotoCaption(raw?: string | null): string {
  if (!raw) return "";
  const stripped = raw
    .replace(/<[^>]*>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;|&#8217;|&#8216;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#8211;|&#8212;/g, "—")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  if (stripped.length <= 110) return stripped;
  return `${stripped.slice(0, 107).trimEnd()}...`;
}

/**
 * Derive fallback search keywords for multi-word queries that return too few strict matches.
 * Example: "thank you flowers" -> ["flowers"], "snowy cabin" -> ["cabin", "snow"]
 */
export function buildPhotoFallbackTerms(query: string): string[] {
  const words = query
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 2);

  if (words.length <= 1) return [];

  const meaningful = words.filter(
    (w) => !STOP_WORDS.has(w) && !/^\d+(st|nd|rd|th)?$/.test(w),
  );

  const candidates: string[] = [];

  if (meaningful.length >= 1 && meaningful.join(" ") !== query.toLowerCase()) {
    // Prefer the most specific last noun first (e.g. "thank you flowers" -> "flowers")
    candidates.push(meaningful[meaningful.length - 1]);
    if (meaningful.length >= 2) {
      candidates.push(meaningful[0]);
    }
  } else if (words.length >= 2) {
    candidates.push(words[words.length - 1]);
  }

  // Stem simple adjectives like "snowy" -> "snow"
  for (const w of meaningful) {
    if (w.length >= 5 && w.endsWith("y") && !w.endsWith("by") && !w.endsWith("py")) {
      const stem = w.slice(0, -1);
      if (stem.length >= 4 && !candidates.includes(stem)) {
        candidates.push(stem);
      }
    }
  }

  return Array.from(new Set(candidates)).slice(0, 2);
}

interface WpMediaSize {
  source_url?: string;
  width?: number;
  height?: number;
  mime_type?: string;
}

interface WpFeaturedMedia {
  source_url?: string;
  mime_type?: string;
  alt_text?: string;
  media_details?: {
    width?: number;
    height?: number;
    sizes?: Record<string, WpMediaSize>;
  };
}

interface WpPhotoPost {
  id?: number;
  slug?: string;
  title?: { rendered?: string };
  content?: { rendered?: string };
  _embedded?: {
    "wp:featuredmedia"?: WpFeaturedMedia[];
  };
}

export function parseWordPressPhotos(posts: WpPhotoPost[]): StockPhotoResult[] {
  const results: StockPhotoResult[] = [];

  for (const post of posts) {
    if (!post?.id) continue;
    const fm = post._embedded?.["wp:featuredmedia"]?.[0];
    if (!fm) continue;

    const sizes = fm.media_details?.sizes ?? {};
    // Crisp high-res slide image (1024-1536px sweet spot: razor-sharp & fast to load)
    const fullChoice =
      sizes["1536x1536"] ||
      sizes.large ||
      sizes.medium_large ||
      sizes.full ||
      (fm.source_url
        ? {
            source_url: fm.source_url,
            width: fm.media_details?.width,
            height: fm.media_details?.height,
            mime_type: fm.mime_type,
          }
        : undefined);

    const thumbChoice =
      sizes.medium_large ||
      sizes.medium ||
      sizes.thumbnail ||
      fullChoice;

    const fullUrl = fullChoice?.source_url?.trim();
    const thumbUrl = thumbChoice?.source_url?.trim() || fullUrl;

    if (!fullUrl || !fullUrl.startsWith("https://")) continue;

    const mimeType =
      fullChoice?.mime_type ||
      fm.mime_type ||
      (fullUrl.toLowerCase().endsWith(".png")
        ? "image/png"
        : fullUrl.toLowerCase().endsWith(".webp")
          ? "image/webp"
          : "image/jpeg");

    const title =
      cleanPhotoCaption(post.content?.rendered) ||
      cleanPhotoCaption(fm.alt_text) ||
      cleanPhotoCaption(post.title?.rendered) ||
      "Free CC0 Photo";

    results.push({
      id: `wp-${post.id}`,
      storageKey: `stock-photo:wp:${post.id}`,
      title,
      thumbUrl: thumbUrl || fullUrl,
      fullUrl,
      mimeType,
      width: fullChoice?.width ?? fm.media_details?.width,
      height: fullChoice?.height ?? fm.media_details?.height,
      source: "wordpress",
    });
  }

  return results;
}

interface OpenverseResult {
  id?: string;
  title?: string;
  url?: string;
  thumbnail?: string;
  width?: number;
  height?: number;
  filetype?: string;
}

async function fetchWordPressPhotos(
  term: string,
  page: number,
  perPage: number,
  signal?: AbortSignal,
): Promise<{
  photos: StockPhotoResult[];
  total: number;
  totalPages: number;
}> {
  const params = new URLSearchParams({
    search: term,
    per_page: String(perPage),
    page: String(page),
    _embed: "wp:featuredmedia",
    _fields: "id,slug,title,content,_links,_embedded",
  });

  const endpoint = `https://wordpress.org/photos/wp-json/wp/v2/photos?${params.toString()}`;
  let resp = await fetch(endpoint, { signal });

  // Graceful single retry if rapid chip tapping briefly triggers a burst 429
  if (resp.status === 429 && !signal?.aborted) {
    await new Promise((resolve) => setTimeout(resolve, 900));
    if (!signal?.aborted) {
      resp = await fetch(endpoint, { signal });
    }
  }

  // WordPress returns 400 when page exceeds X-WP-TotalPages
  if (resp.status === 400) {
    return { photos: [], total: 0, totalPages: Math.max(1, page - 1) };
  }

  if (!resp.ok) {
    throw new Error(`Photo search returned HTTP ${resp.status}`);
  }

  const total = Number(resp.headers.get("X-WP-Total") ?? "0") || 0;
  const totalPages = Number(resp.headers.get("X-WP-TotalPages") ?? "1") || 1;
  const raw = (await resp.json()) as WpPhotoPost[];
  const photos = Array.isArray(raw) ? parseWordPressPhotos(raw) : [];

  return {
    photos,
    total: total || photos.length,
    totalPages,
  };
}

async function fetchOpenverseFallback(
  term: string,
  perPage: number,
  signal?: AbortSignal,
): Promise<StockPhotoResult[]> {
  try {
    const params = new URLSearchParams({
      q: term,
      category: "photograph",
      mature: "false",
      page_size: String(perPage),
    });
    const resp = await fetch(
      `https://api.openverse.org/v1/images/?${params.toString()}`,
      { signal },
    );
    if (!resp.ok) return [];
    const data = (await resp.json()) as { results?: OpenverseResult[] };
    const out: StockPhotoResult[] = [];
    for (const item of data.results ?? []) {
      const fullUrl = item.url?.trim();
      const thumbUrl = item.thumbnail?.trim() || fullUrl;
      if (!item.id || !fullUrl || !fullUrl.startsWith("https://")) continue;
      const ft = (item.filetype || "").toLowerCase();
      const mimeType =
        ft === "png"
          ? "image/png"
          : ft === "webp"
            ? "image/webp"
            : "image/jpeg";
      out.push({
        id: `ov-${item.id}`,
        storageKey: `stock-photo:ov:${item.id}`,
        title: cleanPhotoCaption(item.title) || "Free Creative Commons Photo",
        thumbUrl: thumbUrl || fullUrl,
        fullUrl,
        mimeType,
        width: item.width,
        height: item.height,
        source: "openverse",
      });
    }
    return out;
  } catch {
    return [];
  }
}

function dedupePhotos(items: StockPhotoResult[]): StockPhotoResult[] {
  const seen = new Set<string>();
  const unique: StockPhotoResult[] = [];
  for (const item of items) {
    const key = item.fullUrl.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    unique.push(item);
  }
  return unique;
}

// Lightweight session cache so switching tabs or tapping chips is instant
const searchCache = new Map<string, PhotoSearchResponse>();

export async function searchFreePhotos(
  query: string,
  options: {
    page?: number;
    perPage?: number;
    signal?: AbortSignal;
  } = {},
): Promise<PhotoSearchResponse> {
  const clean = query.trim();
  const page = Math.max(1, options.page ?? 1);
  const perPage = Math.min(24, Math.max(6, options.perPage ?? 12));

  if (!clean) {
    return {
      photos: [],
      total: 0,
      totalPages: 0,
      page,
      hasMore: false,
      usedFallbackTerm: null,
    };
  }

  const cacheKey = `${clean.toLowerCase()}::${page}::${perPage}`;
  const cached = searchCache.get(cacheKey);
  if (cached) {
    return cached;
  }

  const primary = await fetchWordPressPhotos(clean, page, perPage, options.signal);
  let merged = primary.photos;
  let total = primary.total;
  let totalPages = primary.totalPages;
  let usedFallbackTerm: string | null = null;

  // Smart multi-word rescue on page 1 when strict AND matching returns too few photos
  if (page === 1 && merged.length < 6) {
    const fallbackTerms = buildPhotoFallbackTerms(clean);
    for (const fb of fallbackTerms) {
      if (options.signal?.aborted) break;
      try {
        const extra = await fetchWordPressPhotos(fb, 1, perPage, options.signal);
        if (extra.photos.length > 0) {
          merged = dedupePhotos([...merged, ...extra.photos]);
          if (primary.photos.length === 0) {
            usedFallbackTerm = fb;
            total = extra.total;
            totalPages = extra.totalPages;
          }
          if (merged.length >= 8) break;
        }
      } catch {
        // ignore fallback error and continue
      }
    }
  }

  // Secondary safety net on page 1 for ultra-specific queries with < 4 results
  if (page === 1 && merged.length < 4 && !options.signal?.aborted) {
    const ov = await fetchOpenverseFallback(clean, perPage, options.signal);
    if (ov.length > 0) {
      merged = dedupePhotos([...merged, ...ov]);
      total = Math.max(total, merged.length);
    }
  }

  const response: PhotoSearchResponse = {
    photos: merged,
    total,
    totalPages,
    page,
    hasMore: page < totalPages,
    usedFallbackTerm,
  };

  if (merged.length > 0) {
    searchCache.set(cacheKey, response);
  }

  return response;
}
