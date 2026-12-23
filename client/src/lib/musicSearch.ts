import type { CustomMusicTrack } from "@shared/customMusic";

interface ITunesSearchResultItem {
  trackId?: number;
  trackName?: string;
  artistName?: string;
  previewUrl?: string;
  artworkUrl100?: string;
  artworkUrl60?: string;
  primaryGenreName?: string;
}

interface ITunesSearchResponse {
  resultCount?: number;
  results?: ITunesSearchResultItem[];
}

async function fetchItunesTerm(
  term: string,
  limit = 16,
  signal?: AbortSignal,
): Promise<CustomMusicTrack[]> {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&country=US&media=music&entity=song&limit=${limit}`;
  const resp = await fetch(url, { signal });
  if (!resp.ok) {
    throw new Error(`Music search temporarily unavailable (${resp.status})`);
  }
  const data = (await resp.json()) as ITunesSearchResponse;
  const rows = Array.isArray(data.results) ? data.results : [];

  const tracks: CustomMusicTrack[] = [];
  for (const item of rows) {
    if (!item.previewUrl || !/^https:\/\//i.test(item.previewUrl)) continue;
    if (!item.trackName || !item.artistName) continue;
    const trackIdStr = item.trackId ? String(item.trackId) : undefined;
    tracks.push({
      id: trackIdStr ? `itunes-${trackIdStr}` : `itunes-${tracks.length}`,
      externalTrackId: trackIdStr,
      title: item.trackName.trim(),
      artist: item.artistName.trim(),
      url: item.previewUrl,
      artworkUrl: item.artworkUrl100 || item.artworkUrl60 || null,
      tag: item.primaryGenreName || undefined,
    });
  }
  return tracks;
}

function dedupeTracks(lists: CustomMusicTrack[][], max = 16): CustomMusicTrack[] {
  const seen = new Set<string>();
  const merged: CustomMusicTrack[] = [];

  for (const list of lists) {
    for (const track of list) {
      const key = track.externalTrackId || `${track.title.toLowerCase()}::${track.artist.toLowerCase()}`;
      if (seen.has(key)) continue;
      seen.add(key);
      merged.push(track);
      if (merged.length >= max) return merged;
    }
  }
  return merged;
}

/**
 * Search millions of playable songs by title, artist, genre, or mood
 * directly via Apple's CORS-enabled iTunes Search API.
 */
export async function searchUnlimitedMusic(
  rawQuery: string,
  signal?: AbortSignal,
): Promise<CustomMusicTrack[]> {
  const query = rawQuery.trim();
  if (!query) return [];

  const lower = query.toLowerCase().replace(/\s+/g, " ");

  // Apple's iTunes search endpoint occasionally returns 0 for the exact 2-word
  // phrase "happy birthday"; fan out cleanly so users get iconic birthday hits right away.
  if (lower === "happy birthday" || lower === "birthday") {
    const [stevie, classics, celebration] = await Promise.all([
      fetchItunesTerm("happy birthday stevie wonder", 6, signal).catch(() => []),
      fetchItunesTerm("happy birthday song", 8, signal).catch(() => []),
      fetchItunesTerm("birthday celebration song", 6, signal).catch(() => []),
    ]);
    return dedupeTracks([stevie, classics, celebration], 16);
  }

  let results = await fetchItunesTerm(query, 16, signal);

  // Automatic fallback rescue if an exact phrase returns 0 hits
  if (results.length === 0 && !lower.endsWith(" song")) {
    results = await fetchItunesTerm(`${query} song`, 16, signal);
  }

  if (results.length === 0) {
    const words = query.split(/\s+/).filter(Boolean);
    if (words.length > 2) {
      results = await fetchItunesTerm(words.slice(0, 2).join(" "), 16, signal);
    }
  }

  return dedupeTracks([results], 16);
}

/**
 * Look up a fresh preview URL by iTunes trackId if a historical CDN URL ever fails to load.
 */
export async function refreshCustomMusicTrackUrl(
  externalTrackId: string,
): Promise<string | null> {
  if (!externalTrackId || !/^\d+$/.test(externalTrackId)) return null;
  try {
    const url = `https://itunes.apple.com/lookup?id=${encodeURIComponent(externalTrackId)}&country=US`;
    const resp = await fetch(url);
    if (!resp.ok) return null;
    const data = (await resp.json()) as ITunesSearchResponse;
    const hit = data.results?.find(
      (r) => typeof r.previewUrl === "string" && /^https:\/\//i.test(r.previewUrl),
    );
    return hit?.previewUrl ?? null;
  } catch {
    return null;
  }
}
