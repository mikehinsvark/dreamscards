import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Disc3,
  Loader2,
  Music,
  Pause,
  Play,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import {
  type CustomMusicTrack,
  getMusicTrackById,
  MUSIC_SEARCH_MOOD_CHIPS,
  MUSIC_TRACKS,
  type MusicTrackId,
  POPULAR_CLASSIC_TRACKS,
} from "@shared/catalog";
import { searchUnlimitedMusic } from "@/lib/musicSearch";
import {
  type IdeaChipItem,
  loadCustomChips,
  MAX_CUSTOM_CHIPS,
  mergeWithCustomChip,
  MUSIC_CUSTOM_CHIPS_KEY,
  saveCustomChips,
} from "@/lib/customIdeaChips";
import { cn } from "@/lib/utils";

interface StudioMusicPickerProps {
  isLight: boolean;
  selectedTrackId: MusicTrackId;
  selectedCustomMusic: CustomMusicTrack | null;
  playingTrackId: string | null;
  onSelectBuiltInTrack: (trackId: MusicTrackId) => void;
  onSelectCustomMusic: (track: CustomMusicTrack) => void;
  onToggleTrackPreview: (trackId: string, url: string | null) => void;
}

export function StudioMusicPicker({
  isLight,
  selectedTrackId,
  selectedCustomMusic,
  playingTrackId,
  onSelectBuiltInTrack,
  onSelectCustomMusic,
  onToggleTrackPreview,
}: StudioMusicPickerProps) {
  const [musicTab, setMusicTab] = useState<"curated" | "search">("curated");
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<CustomMusicTrack[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [customChips, setCustomChips] = useState<IdeaChipItem[]>(() =>
    loadCustomChips(MUSIC_CUSTOM_CHIPS_KEY),
  );
  const [isAddingChip, setIsAddingChip] = useState(false);
  const [newChipText, setNewChipText] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const newChipInputRef = useRef<HTMLInputElement | null>(null);

  const runSearch = useCallback(async (term: string) => {
    const clean = term.trim();
    if (!clean) {
      abortRef.current?.abort();
      setSearchResults([]);
      setHasSearched(false);
      setSearchError(null);
      setIsSearching(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setIsSearching(true);
    setSearchError(null);
    setHasSearched(true);

    try {
      const tracks = await searchUnlimitedMusic(clean, controller.signal);
      if (!controller.signal.aborted) {
        setSearchResults(tracks);
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (!controller.signal.aborted) {
        setSearchError(
          "Could not load songs right now. Please try another search.",
        );
        setSearchResults([]);
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsSearching(false);
      }
    }
  }, []);

  // Debounced live search when typing in the Search Any Song tab
  useEffect(() => {
    if (musicTab !== "search") return;
    const clean = query.trim();
    if (!clean) {
      setSearchResults([]);
      setHasSearched(false);
      setSearchError(null);
      return;
    }
    if (clean.length < 2) return;

    const timer = window.setTimeout(() => {
      void runSearch(clean);
    }, 340);

    return () => window.clearTimeout(timer);
  }, [query, musicTab, runSearch]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const activeBuiltIn = getMusicTrackById(selectedTrackId);
  const activeSummary = selectedCustomMusic
    ? {
        id: selectedCustomMusic.id,
        title: selectedCustomMusic.title,
        subtitle: selectedCustomMusic.artist,
        url: selectedCustomMusic.url,
        artworkUrl: selectedCustomMusic.artworkUrl ?? null,
      }
    : {
        id: activeBuiltIn.id,
        title: activeBuiltIn.title,
        subtitle: activeBuiltIn.occasionLabel,
        url: activeBuiltIn.url,
        artworkUrl: null as string | null,
      };

  const isActivePlaying = playingTrackId === activeSummary.id;

  const handleChooseCustom = (track: CustomMusicTrack) => {
    onSelectCustomMusic(track);
    toast.success(`Selected "${track.title}" by ${track.artist}`);
  };

  const handleChipClick = (chipQuery: string) => {
    setQuery(chipQuery);
    void runSearch(chipQuery);
  };

  const allMusicChips: IdeaChipItem[] = [
    ...MUSIC_SEARCH_MOOD_CHIPS,
    ...customChips,
  ];

  const handleOpenAddMusicChip = () => {
    const cleanQuery = query.trim();
    const alreadyInBar = allMusicChips.some(
      (c) => c.query.toLowerCase() === cleanQuery.toLowerCase(),
    );
    setNewChipText(cleanQuery && !alreadyInBar ? cleanQuery : "");
    setIsAddingChip(true);
    window.setTimeout(() => newChipInputRef.current?.focus(), 30);
  };

  const handleSaveCustomMusicChip = () => {
    const res = mergeWithCustomChip(
      customChips,
      MUSIC_SEARCH_MOOD_CHIPS,
      newChipText,
    );
    if (!res.added) {
      if (res.reason === "duplicate") {
        toast.info("That shortcut chip is already in your bar.");
      } else if (res.reason === "limit") {
        toast.error(`You can pin up to ${MAX_CUSTOM_CHIPS} custom song chips.`);
      } else {
        toast.error("Type at least 2 characters for your shortcut chip.");
      }
      return;
    }
    setCustomChips(res.chips);
    saveCustomChips(MUSIC_CUSTOM_CHIPS_KEY, res.chips);
    setIsAddingChip(false);
    setNewChipText("");
    setQuery(res.added.query);
    void runSearch(res.added.query);
    toast.success(`Pinned "${res.added.label}" to your song idea chips!`);
  };

  const handleRemoveCustomMusicChip = (chipQuery: string) => {
    const next = customChips.filter((c) => c.query !== chipQuery);
    setCustomChips(next);
    saveCustomChips(MUSIC_CUSTOM_CHIPS_KEY, next);
  };

  return (
    <div className="space-y-2.5">
      {/* Header + Compact Selected Song Summary */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className={cn(
            "flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em]",
            isLight ? "text-[#14532d]" : "text-[#86efac]",
          )}
        >
          <Music className="h-3.5 w-3.5" />
          <span>Background Music</span>
        </div>

        {/* Active Song Indicator Pill */}
        <div
          className={cn(
            "inline-flex max-w-full items-center gap-2 rounded-full border px-2.5 py-1 text-[11px]",
            isLight
              ? "border-[#14532d]/22 bg-[#f2faf4] text-[#081f14]"
              : "border-[#ffdd76]/35 bg-[#04120c]/85 text-white",
          )}
        >
          {activeSummary.artworkUrl ? (
            <img
              src={activeSummary.artworkUrl}
              alt=""
              className="h-4 w-4 shrink-0 rounded-full object-cover border border-black/15"
            />
          ) : (
            <Disc3
              className={cn(
                "h-3.5 w-3.5 shrink-0",
                isActivePlaying && "animate-spin",
                isLight ? "text-[#b91c1c]" : "text-[#ffdd76]",
              )}
            />
          )}
          <span className="max-w-[190px] sm:max-w-[230px] truncate font-semibold">
            {activeSummary.title}
            {selectedCustomMusic ? ` · ${activeSummary.subtitle}` : ""}
          </span>
          {activeSummary.url && (
            <button
              type="button"
              onClick={() =>
                onToggleTrackPreview(activeSummary.id, activeSummary.url)
              }
              aria-label={
                isActivePlaying
                  ? `Pause ${activeSummary.title}`
                  : `Play ${activeSummary.title}`
              }
              className={cn(
                "flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors",
                isActivePlaying
                  ? "bg-[#14532d] text-white"
                  : isLight
                    ? "bg-[#b91c1c] text-white hover:bg-[#991b1b]"
                    : "bg-[#ffdd76]/20 text-[#ffdd76] hover:bg-[#ffdd76]/35",
              )}
            >
              {isActivePlaying ? (
                <Pause className="h-2.5 w-2.5" />
              ) : (
                <Play className="h-2.5 w-2.5 ml-0.5" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Clean Container with 2 Simple Tabs: Curated Picks | Search Any Song */}
      <div
        className={cn(
          "rounded-2xl border p-3 space-y-3 transition-colors",
          isLight
            ? "border-[#14532d]/18 bg-[#f4faf6]"
            : "border-white/12 bg-[#04120c]/72",
        )}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1 rounded-xl border border-current/10 bg-black/5 p-0.5">
            <button
              type="button"
              onClick={() => setMusicTab("curated")}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all",
                musicTab === "curated"
                  ? isLight
                    ? "bg-[#14532d] text-white shadow-sm"
                    : "bg-[#16a34a]/30 text-[#86efac]"
                  : isLight
                    ? "text-[#2b4236] hover:text-[#081f14]"
                    : "text-emerald-100/70 hover:text-white",
              )}
            >
              <Sparkles className="h-3 w-3" />
              Curated Picks
            </button>
            <button
              type="button"
              onClick={() => {
                setMusicTab("search");
                window.setTimeout(() => searchInputRef.current?.focus(), 40);
              }}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-bold transition-all",
                musicTab === "search"
                  ? "bg-gradient-to-r from-[#dc2626] to-[#b91c1c] text-white shadow-sm"
                  : isLight
                    ? "text-[#b91c1c] hover:bg-[#fff5f5]"
                    : "text-[#ffdd76] hover:text-white",
              )}
            >
              <Search className="h-3 w-3" />
              Search Any Song
            </button>
          </div>

          <span
            className={cn(
              "text-[10.5px]",
              isLight ? "text-[#2b4236]/80" : "text-emerald-100/60",
            )}
          >
            {musicTab === "curated"
              ? "Originals + timeless classics"
              : "Millions of songs · 1-tap preview"}
          </span>
        </div>

        {musicTab === "curated" ? (
          <div className="space-y-3">
            {/* Built-in Dreams Originals + Silent */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {MUSIC_TRACKS.map((track) => {
                const selected =
                  !selectedCustomMusic && selectedTrackId === track.id;
                const isPlaying = playingTrackId === track.id;
                return (
                  <div
                    key={track.id}
                    onClick={() => onSelectBuiltInTrack(track.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectBuiltInTrack(track.id);
                      }
                    }}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl border px-3 py-2 transition-all cursor-pointer",
                      selected
                        ? isLight
                          ? "border-[#b91c1c] bg-[#fff5f5]"
                          : "border-[#ef4444]/65 bg-[#dc2626]/20"
                        : isLight
                          ? "border-[#14532d]/16 bg-white hover:border-[#b91c1c]/45"
                          : "border-white/12 bg-[#0a2417]/80 hover:border-white/25",
                    )}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-xs font-bold">
                          {track.title}
                        </span>
                        {selected && (
                          <Check
                            className={cn(
                              "h-3 w-3 shrink-0",
                              isLight ? "text-[#15803d]" : "text-[#4ade80]",
                            )}
                          />
                        )}
                      </div>
                      <p className="truncate text-[10px] opacity-65">
                        {track.occasionLabel}
                      </p>
                    </div>

                    {track.url && (
                      <button
                        type="button"
                        aria-label={
                          isPlaying
                            ? `Pause ${track.title}`
                            : `Preview ${track.title}`
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleTrackPreview(track.id, track.url);
                        }}
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors",
                          isPlaying
                            ? isLight
                              ? "border-[#14532d] bg-[#14532d] text-white"
                              : "border-[#4ade80] bg-[#16a34a]/25 text-[#86efac]"
                            : isLight
                              ? "border-[#b91c1c]/30 bg-white text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white"
                              : "border-white/20 bg-white/5 text-[#ffdd76] hover:border-[#ffdd76]",
                        )}
                      >
                        {isPlaying ? (
                          <Pause className="h-3 w-3" />
                        ) : (
                          <Play className="h-3 w-3 ml-0.5" />
                        )}
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Popular Classic Favorites (1-Tap) */}
            <div
              className={cn(
                "border-t pt-2.5 space-y-2",
                isLight ? "border-[#14532d]/14" : "border-white/10",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={cn(
                    "text-[10px] font-bold uppercase tracking-[0.14em]",
                    isLight ? "text-[#14532d]/80" : "text-[#ffdd76]/90",
                  )}
                >
                  Popular Classics
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setMusicTab("search");
                    window.setTimeout(() => searchInputRef.current?.focus(), 40);
                  }}
                  className={cn(
                    "text-[11px] font-bold underline underline-offset-2 transition-colors",
                    isLight
                      ? "text-[#b91c1c] hover:text-[#14532d]"
                      : "text-[#ffdd76] hover:text-white",
                  )}
                >
                  Search millions more →
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-0.5">
                {POPULAR_CLASSIC_TRACKS.map((song) => {
                  const selected = selectedCustomMusic?.id === song.id;
                  const isPlaying = playingTrackId === song.id;
                  return (
                    <div
                      key={song.id}
                      onClick={() => handleChooseCustom(song)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleChooseCustom(song);
                        }
                      }}
                      className={cn(
                        "flex items-center justify-between gap-2 rounded-xl border p-1.5 pr-2 transition-all cursor-pointer",
                        selected
                          ? isLight
                            ? "border-[#b91c1c] bg-[#fff5f5]"
                            : "border-[#ffdd76]/75 bg-[#ffdd76]/12"
                          : isLight
                            ? "border-[#14532d]/14 bg-white hover:border-[#b91c1c]/45"
                            : "border-white/10 bg-[#0a2417]/80 hover:border-[#4ade80]/45",
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        {song.artworkUrl ? (
                          <img
                            src={song.artworkUrl}
                            alt=""
                            loading="lazy"
                            className="h-8 w-8 shrink-0 rounded-lg object-cover border border-black/15"
                          />
                        ) : (
                          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-black/25">
                            <Music className="h-3.5 w-3.5" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1">
                            <span className="truncate text-[11.5px] font-bold">
                              {song.title}
                            </span>
                            {selected && (
                              <Check
                                className={cn(
                                  "h-3 w-3 shrink-0",
                                  isLight ? "text-[#15803d]" : "text-[#4ade80]",
                                )}
                              />
                            )}
                          </div>
                          <p className="truncate text-[10px] opacity-65">
                            {song.artist}
                            {song.tag ? ` · ${song.tag}` : ""}
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-label={
                          isPlaying
                            ? `Pause ${song.title}`
                            : `Preview ${song.title}`
                        }
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleTrackPreview(song.id, song.url);
                        }}
                        className={cn(
                          "flex h-7 w-7 shrink-0 items-center justify-center rounded-full border transition-colors",
                          isPlaying
                            ? isLight
                              ? "border-[#14532d] bg-[#14532d] text-white"
                              : "border-[#4ade80] bg-[#16a34a]/25 text-[#86efac]"
                            : isLight
                              ? "border-[#b91c1c]/30 bg-white text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white"
                              : "border-white/20 bg-white/5 text-[#ffdd76] hover:border-[#ffdd76]",
                        )}
                      >
                        {isPlaying ? (
                          <Pause className="h-3 w-3" />
                        ) : (
                          <Play className="h-3 w-3 ml-0.5" />
                        )}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          /* ================= SEARCH ANY SONG (UNLIMITED CATALOG) ================= */
          <div className="space-y-2.5">
            {/* Search Input Bar */}
            <div className="relative flex items-center gap-1.5">
              <div className="relative flex-1">
                <Search
                  className={cn(
                    "pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2",
                    isLight ? "text-[#14532d]/60" : "text-emerald-100/55",
                  )}
                />
                <input
                  ref={searchInputRef}
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void runSearch(query);
                    }
                  }}
                  placeholder="Type any song, artist, or mood (e.g. Sinatra, Happy Birthday, Piano)..."
                  aria-label="Search any song or artist"
                  className={cn(
                    "w-full rounded-xl border py-2 pl-9 pr-8 text-xs sm:text-[13px] outline-none focus:border-[#dc2626]",
                    isLight
                      ? "border-[#14532d]/22 bg-white text-[#081f14] placeholder:text-[#2b4236]/50"
                      : "border-white/15 bg-[#0a2417] text-white placeholder:text-emerald-100/45",
                  )}
                />
                {query && (
                  <button
                    type="button"
                    aria-label="Clear song search"
                    onClick={() => {
                      setQuery("");
                      setSearchResults([]);
                      setHasSearched(false);
                      setSearchError(null);
                      searchInputRef.current?.focus();
                    }}
                    className={cn(
                      "absolute right-2.5 top-1/2 -translate-y-1/2 rounded-full p-0.5 transition-colors",
                      isLight
                        ? "text-[#2b4236]/60 hover:bg-black/5 hover:text-[#081f14]"
                        : "text-emerald-100/60 hover:bg-white/10 hover:text-white",
                    )}
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                disabled={isSearching || !query.trim()}
                onClick={() => void runSearch(query)}
                className="inline-flex h-[36px] shrink-0 items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#dc2626] to-[#b91c1c] px-3.5 text-xs font-bold text-white transition-all hover:brightness-110 disabled:opacity-50"
              >
                {isSearching ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Search className="h-3.5 w-3.5" />
                )}
                <span className="hidden sm:inline">Search</span>
              </button>
            </div>

            {/* One-Tap Quick Mood / Genre Search Chips */}
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-1.5">
                {allMusicChips.map((chip) => {
                  const isActiveChip =
                    query.trim().toLowerCase() === chip.query.toLowerCase();
                  return (
                    <div
                      key={`${chip.isCustom ? "custom" : "std"}-${chip.label}`}
                      className={cn(
                        "inline-flex items-center rounded-full border transition-all",
                        isActiveChip
                          ? isLight
                            ? "border-[#b91c1c] bg-[#b91c1c] text-white"
                            : "border-[#ffdd76] bg-[#ffdd76]/20 text-[#ffdd76]"
                          : chip.isCustom
                            ? isLight
                              ? "border-[#15803d]/35 bg-[#e8f5ec] text-[#14532d] hover:border-[#b91c1c]"
                              : "border-[#4ade80]/40 bg-[#16a34a]/20 text-[#86efac] hover:border-[#ffdd76]"
                            : isLight
                              ? "border-[#14532d]/20 bg-white text-[#14532d] hover:border-[#b91c1c] hover:text-[#b91c1c]"
                              : "border-white/15 bg-[#0a2417] text-emerald-50/90 hover:border-[#ffdd76]/60 hover:text-[#ffdd76]",
                      )}
                    >
                      <button
                        type="button"
                        onClick={() => handleChipClick(chip.query)}
                        className={cn(
                          "py-0.5 text-[10.5px] font-semibold active:scale-[0.98]",
                          chip.isCustom ? "pl-2.5 pr-1" : "px-2.5",
                        )}
                      >
                        {chip.label}
                      </button>
                      {chip.isCustom && (
                        <button
                          type="button"
                          aria-label={`Remove custom chip ${chip.label}`}
                          onClick={() =>
                            handleRemoveCustomMusicChip(chip.query)
                          }
                          className="mr-1 rounded-full p-0.5 opacity-75 hover:bg-black/15 hover:opacity-100"
                        >
                          <X className="h-2.5 w-2.5" />
                        </button>
                      )}
                    </div>
                  );
                })}

                {!isAddingChip && customChips.length < MAX_CUSTOM_CHIPS && (
                  <button
                    type="button"
                    onClick={handleOpenAddMusicChip}
                    className={cn(
                      "inline-flex items-center gap-1 rounded-full border border-dashed px-2.5 py-0.5 text-[10.5px] font-bold transition-all",
                      isLight
                        ? "border-[#b91c1c]/45 bg-[#fff5f5] text-[#b91c1c] hover:border-[#b91c1c] hover:bg-[#b91c1c] hover:text-white"
                        : "border-[#ffdd76]/45 bg-[#ffdd76]/10 text-[#ffdd76] hover:border-[#ffdd76] hover:bg-[#ffdd76]/20",
                    )}
                  >
                    <Plus className="h-2.5 w-2.5" />
                    <span>Add Chip</span>
                  </button>
                )}
              </div>

              {isAddingChip && (
                <div
                  className={cn(
                    "flex items-center gap-1.5 rounded-xl border p-1.5",
                    isLight
                      ? "border-[#14532d]/20 bg-white"
                      : "border-white/15 bg-[#0a2417]",
                  )}
                >
                  <input
                    ref={newChipInputRef}
                    type="text"
                    value={newChipText}
                    maxLength={32}
                    onChange={(e) => setNewChipText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleSaveCustomMusicChip();
                      } else if (e.key === "Escape") {
                        setIsAddingChip(false);
                        setNewChipText("");
                      }
                    }}
                    placeholder="Name your song shortcut (e.g. Elvis, Michael Buble, Jazz)..."
                    aria-label="Custom song idea chip name"
                    className={cn(
                      "flex-1 bg-transparent px-2 py-1 text-[11.5px] outline-none",
                      isLight
                        ? "text-[#081f14] placeholder:text-[#2b4236]/50"
                        : "text-white placeholder:text-emerald-100/45",
                    )}
                  />
                  <button
                    type="button"
                    onClick={handleSaveCustomMusicChip}
                    className="rounded-lg bg-[#14532d] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#166534]"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    aria-label="Cancel custom chip"
                    onClick={() => {
                      setIsAddingChip(false);
                      setNewChipText("");
                    }}
                    className="rounded-lg p-1 opacity-65 hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              )}
            </div>

            {/* Search Results Area */}
            {isSearching && searchResults.length === 0 ? (
              <div
                className={cn(
                  "flex items-center justify-center gap-2 rounded-xl border py-6 text-xs",
                  isLight
                    ? "border-[#14532d]/12 bg-white/80 text-[#2b4236]"
                    : "border-white/10 bg-[#0a2417]/60 text-emerald-100/75",
                )}
              >
                <Loader2 className="h-4 w-4 animate-spin text-[#ef4444]" />
                <span>Searching songs...</span>
              </div>
            ) : searchError ? (
              <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-400">
                {searchError}
              </div>
            ) : searchResults.length > 0 ? (
              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
                {searchResults.map((song) => {
                  const selected = selectedCustomMusic?.id === song.id;
                  const isPlaying = playingTrackId === song.id;
                  return (
                    <div
                      key={song.id}
                      onClick={() => handleChooseCustom(song)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          handleChooseCustom(song);
                        }
                      }}
                      className={cn(
                        "flex items-center justify-between gap-2.5 rounded-xl border p-2 pr-2.5 transition-all cursor-pointer",
                        selected
                          ? isLight
                            ? "border-[#b91c1c] bg-[#fff5f5]"
                            : "border-[#ffdd76]/75 bg-[#ffdd76]/14"
                          : isLight
                            ? "border-[#14532d]/14 bg-white hover:border-[#b91c1c]/45"
                            : "border-white/10 bg-[#0a2417]/85 hover:border-[#4ade80]/50",
                      )}
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        {song.artworkUrl ? (
                          <img
                            src={song.artworkUrl}
                            alt=""
                            loading="lazy"
                            className="h-9 w-9 shrink-0 rounded-lg object-cover border border-black/15"
                          />
                        ) : (
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-black/25">
                            <Music className="h-4 w-4" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate text-xs font-bold">
                              {song.title}
                            </span>
                            {selected && (
                              <span
                                className={cn(
                                  "inline-flex shrink-0 items-center gap-0.5 rounded-full px-1.5 py-0.5 text-[9.5px] font-bold",
                                  isLight
                                    ? "bg-[#14532d] text-white"
                                    : "bg-[#16a34a]/30 text-[#86efac]",
                                )}
                              >
                                <Check className="h-2.5 w-2.5" />
                                Selected
                              </span>
                            )}
                          </div>
                          <p className="truncate text-[11px] opacity-70">
                            {song.artist}
                            {song.tag ? ` · ${song.tag}` : ""}
                          </p>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          aria-label={
                            isPlaying
                              ? `Pause ${song.title}`
                              : `Preview ${song.title}`
                          }
                          onClick={(e) => {
                            e.stopPropagation();
                            onToggleTrackPreview(song.id, song.url);
                          }}
                          className={cn(
                            "flex h-7 w-7 items-center justify-center rounded-full border transition-colors",
                            isPlaying
                              ? isLight
                                ? "border-[#14532d] bg-[#14532d] text-white"
                                : "border-[#4ade80] bg-[#16a34a]/25 text-[#86efac]"
                              : isLight
                                ? "border-[#b91c1c]/30 bg-white text-[#b91c1c] hover:bg-[#b91c1c] hover:text-white"
                                : "border-white/20 bg-white/5 text-[#ffdd76] hover:border-[#ffdd76]",
                          )}
                        >
                          {isPlaying ? (
                            <Pause className="h-3 w-3" />
                          ) : (
                            <Play className="h-3 w-3 ml-0.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : hasSearched ? (
              <div
                className={cn(
                  "rounded-xl border px-3 py-4 text-center text-xs",
                  isLight
                    ? "border-[#14532d]/14 bg-white text-[#2b4236]"
                    : "border-white/10 bg-[#0a2417]/60 text-emerald-100/70",
                )}
              >
                No songs matched &ldquo;{query.trim()}&rdquo;. Try an artist
                name or tap one of the quick moods above.
              </div>
            ) : (
              <p
                className={cn(
                  "text-[11px] leading-relaxed",
                  isLight ? "text-[#2b4236]/80" : "text-emerald-100/65",
                )}
              >
                Type any song title, artist, or genre above—or tap any mood chip
                to browse and preview right away. Your pick loops smoothly on
                the shared card.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
