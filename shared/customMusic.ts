export interface CustomMusicTrack {
  id: string;
  externalTrackId?: string;
  title: string;
  artist: string;
  url: string;
  artworkUrl?: string | null;
  tag?: string;
}

export const CUSTOM_MUSIC_STORAGE_PREFIX = "dreams-custom-music:v1:";

/**
 * Curated iconic songs pre-verified from the Apple Music / iTunes catalog
 * so senders can pick beloved classics in a single tap without even typing.
 */
export const POPULAR_CLASSIC_TRACKS: CustomMusicTrack[] = [
  {
    id: "itunes-1440821356",
    externalTrackId: "1440821356",
    title: "Happy Birthday",
    artist: "Stevie Wonder",
    tag: "Birthdays",
    url: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/c7/ec/49/c7ec49c2-928f-ca06-a3b8-d88ed558db1e/mzaf_7219514641896647669.plus.aac.p.m4a",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music125/v4/10/71/7e/10717e68-72d1-e3ce-6173-a920506bf797/00602537779482.rgb.jpg/100x100bb.jpg",
  },
  {
    id: "itunes-1440787254",
    externalTrackId: "1440787254",
    title: "What a Wonderful World",
    artist: "Louis Armstrong",
    tag: "Milestones",
    url: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/f0/28/3e/f0283e36-b2b5-ae0d-5276-9b55535cbdf4/mzaf_12728860797817529355.plus.aac.p.m4a",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music221/v4/2e/8c/2f/2e8c2f46-4148-d40d-61dc-2cc8e2493aab/12UMGIM11012.rgb.jpg/100x100bb.jpg",
  },
  {
    id: "itunes-1475517693",
    externalTrackId: "1475517693",
    title: "My Way",
    artist: "Frank Sinatra",
    tag: "Classics",
    url: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/62/28/09/6228094e-44ef-697c-2d2c-69d5adc83a95/mzaf_4375370903663425252.plus.aac.p.m4a",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music113/v4/3f/c2/45/3fc2454d-f1ef-8cef-a1f3-0c5a6d751e0a/19UMGIM69266.rgb.jpg/100x100bb.jpg",
  },
  {
    id: "itunes-669854831",
    externalTrackId: "669854831",
    title: "It's Beginning To Look a Lot Like Christmas",
    artist: "Michael Bublé",
    tag: "Christmas 2026",
    url: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/ff/95/6a/ff956a33-6a60-935a-f33f-3152fbb452fe/mzaf_869252610755700544.plus.aac.p.m4a",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/37/2d/6e/372d6e16-7a32-91f0-1a03-0f2d9dbe389e/093624942788.jpg/100x100bb.jpg",
  },
  {
    id: "itunes-1528241346",
    externalTrackId: "1528241346",
    title: "O Holy Night",
    artist: "Carrie Underwood",
    tag: "Christmas 2026",
    url: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview211/v4/12/33/82/12338226-17ab-2b49-ee83-da1581def80d/mzaf_548830239117893079.plus.aac.p.m4a",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music124/v4/92/86/2c/92862c58-571b-98b7-9ec8-0901aeb1c7dc/20UMGIM69450.rgb.jpg/100x100bb.jpg",
  },
  {
    id: "itunes-1444107530",
    externalTrackId: "1444107530",
    title: "Celebration",
    artist: "Kool & The Gang",
    tag: "New Year's & Party",
    url: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/08/a2/0b/08a20b4a-ec07-2efc-f000-bd23db36672c/mzaf_3503892147503876458.plus.aac.p.m4a",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music115/v4/ad/28/93/ad2893b3-364e-70d4-96df-e991092fc562/06UMGIM01158.rgb.jpg/100x100bb.jpg",
  },
  {
    id: "itunes-1444030090",
    externalTrackId: "1444030090",
    title: "Unforgettable",
    artist: 'Nat "King" Cole',
    tag: "Anniversaries",
    url: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/f0/67/fd/f067fd31-f5e4-d0c7-0e41-15261012f2b4/mzaf_3351098631939327147.plus.aac.p.m4a",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music126/v4/4e/92/0b/4e920b65-26fe-c608-d4a0-605cb1cfeca9/16UMGIM31150.rgb.jpg/100x100bb.jpg",
  },
  {
    id: "itunes-949550091",
    externalTrackId: "949550091",
    title: "Can't Help Falling In Love",
    artist: "Elvis Presley",
    tag: "Romantic",
    url: "https://audio-ssl.itunes.apple.com/itunes-assets/AudioPreview221/v4/db/09/10/db0910a1-7b6c-13cc-dac8-285793a73762/mzaf_15845583078583707516.plus.aac.p.m4a",
    artworkUrl:
      "https://is1-ssl.mzstatic.com/image/thumb/Music211/v4/dc/79/4c/dc794ce3-b5e3-5cbe-ccf8-c10e695a38e8/886445009798.jpg/100x100bb.jpg",
  },
];

export const MUSIC_SEARCH_MOOD_CHIPS: { label: string; query: string }[] = [
  { label: "Happy Birthday", query: "happy birthday" },
  { label: "Christmas Classics", query: "christmas classics" },
  { label: "Frank Sinatra", query: "frank sinatra" },
  { label: "80s Hits", query: "80s hits" },
  { label: "Classic Rock", query: "classic rock hits" },
  { label: "Country", query: "classic country" },
  { label: "Motown Soul", query: "motown soul classics" },
  { label: "Jazz Lounge", query: "smooth jazz lounge" },
  { label: "Acoustic Guitar", query: "acoustic guitar instrumental" },
  { label: "Relaxing Piano", query: "relaxing piano" },
  { label: "Romantic", query: "romantic love song" },
  { label: "Gospel & Praise", query: "gospel praise" },
  { label: "Upbeat Party", query: "celebration party" },
];

export interface PersistedMediaLike {
  storageKey?: string | null;
  mimeType?: string | null;
  url: string;
  caption?: string | null;
}

/**
 * Detect whether a stored card media row represents a hidden custom soundtrack
 * rather than a visual photo/video slide.
 */
export function isCustomMusicMediaItem(
  item: Pick<PersistedMediaLike, "storageKey" | "mimeType">,
): boolean {
  if (
    typeof item.storageKey === "string" &&
    item.storageKey.startsWith(CUSTOM_MUSIC_STORAGE_PREFIX)
  ) {
    return true;
  }
  if (
    typeof item.mimeType === "string" &&
    item.mimeType.toLowerCase().startsWith("audio/")
  ) {
    return true;
  }
  return false;
}

/**
 * Encode a searched or curated custom song into a schema-safe cardMedia attachment
 * so custom soundtracks persist cleanly on all published cards without altering DB columns.
 */
export function encodeCustomMusicAttachment(track: CustomMusicTrack): {
  mediaType: "video";
  storageKey: string;
  url: string;
  mimeType: string;
  caption: string;
  sortOrder: number;
} {
  const cleanExternalId = (track.externalTrackId ?? "")
    .replace(/[^a-zA-Z0-9_-]/g, "")
    .slice(0, 40);
  const cleanArtwork =
    track.artworkUrl && /^https?:\/\//i.test(track.artworkUrl)
      ? track.artworkUrl.slice(0, 420)
      : "";
  const storageKey =
    `${CUSTOM_MUSIC_STORAGE_PREFIX}${cleanExternalId}|${cleanArtwork}`.slice(
      0,
      512,
    );

  // Build compact JSON caption strictly <= 240 chars
  const cleanTitle = track.title.trim().slice(0, 100) || "Custom Song";
  const cleanArtist = track.artist.trim().slice(0, 90);
  let caption = JSON.stringify({ t: cleanTitle, a: cleanArtist });
  if (caption.length > 240) {
    caption = JSON.stringify({
      t: cleanTitle.slice(0, 75),
      a: cleanArtist.slice(0, 70),
    });
  }

  const lowerUrl = track.url.toLowerCase();
  const mimeType = lowerUrl.endsWith(".mp3") ? "audio/mpeg" : "audio/mp4";

  return {
    mediaType: "video",
    storageKey,
    url: track.url.slice(0, 1024),
    mimeType,
    caption,
    sortOrder: 99,
  };
}

/**
 * Decode a hidden custom music media attachment back into a CustomMusicTrack.
 */
export function decodeCustomMusicAttachment(
  item: PersistedMediaLike,
): CustomMusicTrack | null {
  if (!isCustomMusicMediaItem(item) || !item.url) {
    return null;
  }

  let externalTrackId: string | undefined;
  let artworkUrl: string | null = null;

  if (item.storageKey?.startsWith(CUSTOM_MUSIC_STORAGE_PREFIX)) {
    const rest = item.storageKey.slice(CUSTOM_MUSIC_STORAGE_PREFIX.length);
    const pipeIdx = rest.indexOf("|");
    if (pipeIdx >= 0) {
      const rawId = rest.slice(0, pipeIdx).trim();
      const rawArt = rest.slice(pipeIdx + 1).trim();
      if (rawId) externalTrackId = rawId;
      if (rawArt && /^https?:\/\//i.test(rawArt)) artworkUrl = rawArt;
    } else if (rest.trim()) {
      externalTrackId = rest.trim();
    }
  }

  let title = "Custom Song";
  let artist = "";

  if (item.caption) {
    const trimmed = item.caption.trim();
    if (trimmed.startsWith("{")) {
      try {
        const parsed = JSON.parse(trimmed) as {
          t?: unknown;
          a?: unknown;
          title?: unknown;
          artist?: unknown;
        };
        const t = parsed.t ?? parsed.title;
        const a = parsed.a ?? parsed.artist;
        if (typeof t === "string" && t.trim()) title = t.trim();
        if (typeof a === "string" && a.trim()) artist = a.trim();
      } catch {
        title = trimmed.slice(0, 100);
      }
    } else {
      const parts = trimmed.split(/\s+[—-]\s+/);
      if (parts.length >= 2) {
        title = parts[0]!.trim();
        artist = parts.slice(1).join(" - ").trim();
      } else {
        title = trimmed;
      }
    }
  }

  return {
    id: externalTrackId ? `itunes-${externalTrackId}` : `custom-${item.url.slice(-16)}`,
    externalTrackId,
    title,
    artist,
    url: item.url,
    artworkUrl,
  };
}

/**
 * Separate real visual slides (photos/videos) from any hidden custom music record.
 */
export function splitCardMediaAndCustomMusic<T extends PersistedMediaLike>(
  rawMedia: T[],
): {
  visualMedia: T[];
  customMusic: CustomMusicTrack | null;
} {
  const visualMedia: T[] = [];
  let customMusic: CustomMusicTrack | null = null;

  for (const item of rawMedia) {
    if (isCustomMusicMediaItem(item)) {
      const decoded = decodeCustomMusicAttachment(item);
      if (decoded) {
        customMusic = decoded;
      }
    } else {
      visualMedia.push(item);
    }
  }

  return { visualMedia, customMusic };
}
