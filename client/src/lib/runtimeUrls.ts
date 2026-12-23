/**
 * Runtime URL helpers for Dreams AI Cards.
 *
 * - Public shareable & replicated links always use the canonical custom domain
 *   (`https://dreamscards.com`, e.g. `https://dreamscards.com/AA0000`).
 * - When the frontend is served from GitHub Pages (`dreamscards.com`,
 *   `www.dreamscards.com`, or `*.github.io`), API and cloud media requests route
 *   seamlessly to the live Dreams AI Cards cloud backend.
 * - When running locally or directly on the cloud backend host, API and media
 *   requests stay same-origin.
 */

export const CANONICAL_PUBLIC_ORIGIN = "https://dreamscards.com";
export const CLOUD_BACKEND_ORIGIN = "https://dreamsaicards.manus.space";

const EXTERNAL_STATIC_HOST_SUFFIXES = [".github.io"];
const EXTERNAL_STATIC_EXACT_HOSTS = new Set([
  "dreamscards.com",
  "www.dreamscards.com",
]);

export function isExternalStaticHost(hostname?: string): boolean {
  const host = (
    hostname ??
    (typeof window !== "undefined" ? window.location.hostname : "")
  )
    .trim()
    .toLowerCase();

  if (!host) return false;
  if (EXTERNAL_STATIC_EXACT_HOSTS.has(host)) return true;
  return EXTERNAL_STATIC_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix));
}

/**
 * Returns the backend API origin for the current host:
 * - `VITE_API_ORIGIN` override if explicitly configured at build time
 * - `https://dreamsaicards.manus.space` when running on GitHub Pages / dreamscards.com
 * - `""` (same-origin relative URLs) when running locally or directly on the backend host
 */
export function getApiOrigin(): string {
  const configured = (
    import.meta.env?.VITE_API_ORIGIN as string | undefined
  )?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  if (isExternalStaticHost()) {
    return CLOUD_BACKEND_ORIGIN;
  }
  return "";
}

/**
 * Resolve a backend API path (e.g. `/api/trpc`, `/api/media/upload`) against the active API origin.
 */
export function resolveApiUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const origin = getApiOrigin();
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return origin ? `${origin}${normalizedPath}` : normalizedPath;
}

/**
 * Resolve a stored media URL (images, videos, studio music tracks under `/manus-storage/...`)
 * so assets load reliably both on same-origin preview and on the GitHub Pages custom domain.
 */
export function resolveMediaUrl(url?: string | null): string {
  if (!url) return "";
  if (/^(https?:\/\/|data:|blob:)/i.test(url)) return url;
  if (url.startsWith("/manus-storage/")) {
    const origin = getApiOrigin();
    return origin ? `${origin}${url}` : url;
  }
  return url;
}

/**
 * Build a full canonical public link on `https://dreamscards.com`.
 */
export function buildPublicSiteUrl(path: string): string {
  if (/^https?:\/\//i.test(path)) return path;
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${CANONICAL_PUBLIC_ORIGIN}${normalizedPath}`;
}

/**
 * Convert a card route (`/c/<slug>` or `/<REP>/c/<slug>`) into the static
 * HTTP-200 `/card/?s=<slug>` link so texting apps (iMessage, SMS/RCS,
 * WhatsApp, Facebook Messenger) always fetch a 200 OK response and display
 * the rich Dreams AI Card pop-up preview image on GitHub Pages.
 */
export function toRichPreviewCardPath(path: string): string {
  const clean = path.trim();
  const repCardMatch = clean.match(/^\/([A-Za-z0-9_-]+)\/c\/([^/?#]+)\/?$/);
  if (repCardMatch) {
    const [, repCode, slug] = repCardMatch;
    return `/card/?s=${encodeURIComponent(slug)}&rep=${encodeURIComponent(repCode.toUpperCase())}`;
  }
  const directCardMatch = clean.match(/^\/c\/([^/?#]+)\/?$/);
  if (directCardMatch) {
    const [, slug] = directCardMatch;
    return `/card/?s=${encodeURIComponent(slug)}`;
  }
  return clean;
}
