import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Check,
  Image as ImageIcon,
  Loader2,
  Plus,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import { toast } from "sonner";
import type { OccasionId } from "@shared/catalog";
import {
  defaultPhotoQueryForOccasion,
  PHOTO_SEARCH_IDEA_CHIPS,
  searchFreePhotos,
  type StockPhotoResult,
} from "@/lib/photoSearch";
import {
  type IdeaChipItem,
  loadCustomChips,
  MAX_CUSTOM_CHIPS,
  mergeWithCustomChip,
  PHOTO_CUSTOM_CHIPS_KEY,
  saveCustomChips,
} from "@/lib/customIdeaChips";
import { cn } from "@/lib/utils";

interface StudioPhotoSearchProps {
  isLight: boolean;
  occasion: OccasionId;
  selectedUrls: string[];
  coverUrl: string | null;
  remainingSlots: number;
  onTogglePhoto: (photo: StockPhotoResult) => void;
  onUseAsCover: (photo: StockPhotoResult) => void;
}

export function StudioPhotoSearch({
  isLight,
  occasion,
  selectedUrls,
  coverUrl,
  remainingSlots,
  onTogglePhoto,
  onUseAsCover,
}: StudioPhotoSearchProps) {
  const initialQuery = defaultPhotoQueryForOccasion(occasion);
  const [query, setQuery] = useState(initialQuery);
  const [activeTerm, setActiveTerm] = useState(initialQuery);
  const [results, setResults] = useState<StockPhotoResult[]>([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [isSearching, setIsSearching] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [fallbackNote, setFallbackNote] = useState<string | null>(null);
  const [customChips, setCustomChips] = useState<IdeaChipItem[]>(() =>
    loadCustomChips(PHOTO_CUSTOM_CHIPS_KEY),
  );
  const [isAddingChip, setIsAddingChip] = useState(false);
  const [newChipText, setNewChipText] = useState("");

  const abortRef = useRef<AbortController | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const newChipInputRef = useRef<HTMLInputElement | null>(null);
  const hasInitializedRef = useRef(false);

  const runSearch = useCallback(async (term: string, nextPage = 1) => {
    const clean = term.trim();
    if (!clean) {
      abortRef.current?.abort();
      setResults([]);
      setPage(1);
      setHasMore(false);
      setTotalCount(0);
      setHasSearched(false);
      setSearchError(null);
      setFallbackNote(null);
      setIsSearching(false);
      setIsLoadingMore(false);
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (nextPage === 1) {
      setIsSearching(true);
      setSearchError(null);
      setFallbackNote(null);
      setHasSearched(true);
    } else {
      setIsLoadingMore(true);
    }

    try {
      const res = await searchFreePhotos(clean, {
        page: nextPage,
        perPage: 12,
        signal: controller.signal,
      });

      if (controller.signal.aborted) return;

      setActiveTerm(res.usedFallbackTerm || clean);
      setFallbackNote(
        res.usedFallbackTerm
          ? `Showing close matches for "${res.usedFallbackTerm}"`
          : null,
      );
      setPage(res.page);
      setHasMore(res.hasMore);
      setTotalCount(res.total);

      if (nextPage === 1) {
        setResults(res.photos);
      } else {
        setResults((prev) => {
          const existing = new Set(prev.map((p) => p.fullUrl));
          const extra = res.photos.filter((p) => !existing.has(p.fullUrl));
          return [...prev, ...extra];
        });
      }
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      if (!controller.signal.aborted) {
        setSearchError(
          "Could not load free photos right now. Please try another search.",
        );
        if (nextPage === 1) setResults([]);
      }
    } finally {
      if (!controller.signal.aborted) {
        setIsSearching(false);
        setIsLoadingMore(false);
      }
    }
  }, []);

  // Auto-load occasion-matched photos the first time the panel mounts
  useEffect(() => {
    if (!hasInitializedRef.current) {
      hasInitializedRef.current = true;
      void runSearch(initialQuery, 1);
    }
    return () => {
      abortRef.current?.abort();
    };
  }, [initialQuery, runSearch]);

  // Debounced live search as the user types
  useEffect(() => {
    if (!hasInitializedRef.current) return;
    const clean = query.trim();
    if (!clean) {
      setResults([]);
      setHasSearched(false);
      setSearchError(null);
      setHasMore(false);
      return;
    }
    if (clean.length < 2) return;
    if (clean.toLowerCase() === activeTerm.toLowerCase() && results.length > 0) {
      return;
    }

    const timer = window.setTimeout(() => {
      void runSearch(clean, 1);
    }, 380);

    return () => window.clearTimeout(timer);
  }, [query, activeTerm, results.length, runSearch]);

  const handleChipClick = (chipQuery: string) => {
    setQuery(chipQuery);
    void runSearch(chipQuery, 1);
  };

  const allChips: IdeaChipItem[] = [...PHOTO_SEARCH_IDEA_CHIPS, ...customChips];

  const handleOpenAddChip = () => {
    const cleanQuery = query.trim();
    const alreadyInBar = allChips.some(
      (c) => c.query.toLowerCase() === cleanQuery.toLowerCase(),
    );
    setNewChipText(cleanQuery && !alreadyInBar ? cleanQuery : "");
    setIsAddingChip(true);
    window.setTimeout(() => newChipInputRef.current?.focus(), 30);
  };

  const handleSaveCustomChip = () => {
    const res = mergeWithCustomChip(
      customChips,
      PHOTO_SEARCH_IDEA_CHIPS,
      newChipText,
    );
    if (!res.added) {
      if (res.reason === "duplicate") {
        toast.info("That shortcut chip is already in your bar.");
      } else if (res.reason === "limit") {
        toast.error(`You can pin up to ${MAX_CUSTOM_CHIPS} custom photo chips.`);
      } else {
        toast.error("Type at least 2 characters for your shortcut chip.");
      }
      return;
    }
    setCustomChips(res.chips);
    saveCustomChips(PHOTO_CUSTOM_CHIPS_KEY, res.chips);
    setIsAddingChip(false);
    setNewChipText("");
    setQuery(res.added.query);
    void runSearch(res.added.query, 1);
    toast.success(`Pinned "${res.added.label}" to your photo idea chips!`);
  };

  const handleRemoveCustomChip = (chipQuery: string) => {
    const next = customChips.filter((c) => c.query !== chipQuery);
    setCustomChips(next);
    saveCustomChips(PHOTO_CUSTOM_CHIPS_KEY, next);
  };

  const selectedSet = new Set(selectedUrls);

  return (
    <div className="space-y-3">
      {/* Search Bar */}
      <div className="relative flex items-center gap-1.5">
        <div className="relative flex-1">
          <Search
            className={cn(
              "pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2",
              isLight ? "text-[#14532d]/60" : "text-emerald-100/55",
            )}
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                void runSearch(query, 1);
              }
            }}
            placeholder="Search any photo (e.g. Christmas tree, roses, fireworks, beach, puppy)..."
            aria-label="Search free high-resolution photos"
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
              aria-label="Clear photo search"
              onClick={() => {
                setQuery("");
                setActiveTerm("");
                setResults([]);
                setHasSearched(false);
                setHasMore(false);
                setSearchError(null);
                setFallbackNote(null);
                inputRef.current?.focus();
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
          onClick={() => void runSearch(query, 1)}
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

      {/* 10 One-Tap Quick Photo Idea Chips */}
      {/* One-Tap Photo Idea Chips + Custom "+ Add Chip" Personalization */}
      <div className="space-y-1.5">
        <div className="flex flex-wrap items-center gap-1.5">
          {allChips.map((chip) => {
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
                    onClick={() => handleRemoveCustomChip(chip.query)}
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
              onClick={handleOpenAddChip}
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
                  handleSaveCustomChip();
                } else if (e.key === "Escape") {
                  setIsAddingChip(false);
                  setNewChipText("");
                }
              }}
              placeholder="Name your photo shortcut (e.g. Hawaii, Coffee, Sailing)..."
              aria-label="Custom photo idea chip name"
              className={cn(
                "flex-1 bg-transparent px-2 py-1 text-[11.5px] outline-none",
                isLight
                  ? "text-[#081f14] placeholder:text-[#2b4236]/50"
                  : "text-white placeholder:text-emerald-100/45",
              )}
            />
            <button
              type="button"
              onClick={handleSaveCustomChip}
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

      {/* Results Header Hint */}
      {results.length > 0 && !isSearching && (
        <div className="flex flex-wrap items-center justify-between gap-2 text-[10.5px]">
          <span
            className={cn(
              "font-medium",
              isLight ? "text-[#2b4236]/85" : "text-emerald-100/70",
            )}
          >
            {fallbackNote
              ? fallbackNote
              : `${totalCount > results.length ? `${totalCount}+` : results.length} free CC0 photos · Tap any photo to add`}
          </span>
          {remainingSlots === 0 && (
            <span className="font-semibold text-[#ef4444]">
              Card slide limit reached
            </span>
          )}
        </div>
      )}

      {/* Photo Grid / States */}
      {isSearching && results.length === 0 ? (
        <div
          className={cn(
            "flex items-center justify-center gap-2 rounded-xl border py-8 text-xs",
            isLight
              ? "border-[#14532d]/12 bg-white/80 text-[#2b4236]"
              : "border-white/10 bg-[#0a2417]/60 text-emerald-100/75",
          )}
        >
          <Loader2 className="h-4 w-4 animate-spin text-[#ef4444]" />
          <span>Finding crisp free photos...</span>
        </div>
      ) : searchError ? (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2.5 text-xs text-red-400">
          {searchError}
        </div>
      ) : results.length > 0 ? (
        <div className="space-y-2.5">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-72 overflow-y-auto pr-0.5">
            {results.map((photo) => {
              const isAdded = selectedSet.has(photo.fullUrl);
              const isCover = coverUrl === photo.fullUrl;

              return (
                <div
                  key={photo.id}
                  onClick={() => onTogglePhoto(photo)}
                  role="button"
                  tabIndex={0}
                  aria-label={
                    isAdded
                      ? `Remove ${photo.title} from card`
                      : `Add ${photo.title} to card`
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      onTogglePhoto(photo);
                    }
                  }}
                  className={cn(
                    "group relative aspect-[4/3] overflow-hidden rounded-xl border bg-black/25 cursor-pointer transition-all",
                    isAdded
                      ? isLight
                        ? "border-[#15803d] ring-2 ring-[#15803d]/40"
                        : "border-[#4ade80] ring-2 ring-[#4ade80]/35"
                      : isLight
                        ? "border-[#14532d]/18 hover:border-[#b91c1c]"
                        : "border-white/12 hover:border-[#ffdd76]/70",
                  )}
                >
                  <img
                    src={photo.thumbUrl}
                    alt={photo.title}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />

                  {/* Subtle bottom scrim for crisp action legibility */}
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-black/80 via-black/35 to-transparent" />

                  {/* Top-Right Status Pill */}
                  <div className="absolute right-1.5 top-1.5 flex items-center gap-1">
                    {isAdded ? (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-[#15803d] px-2 py-0.5 text-[10px] font-bold text-white shadow-md">
                        <Check className="h-2.5 w-2.5" />
                        {isCover ? "Cover" : "Added"}
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-sm transition-colors group-hover:bg-[#dc2626]">
                        <Plus className="h-2.5 w-2.5" />
                        Add
                      </span>
                    )}
                  </div>

                  {/* Bottom Bar: 1-Tap "Use as Cover" Action */}
                  <div className="absolute inset-x-1.5 bottom-1.5 flex items-center justify-between gap-1">
                    <span className="truncate text-[9.5px] font-medium text-white/85 drop-shadow">
                      {photo.title}
                    </span>
                    {!isCover && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onUseAsCover(photo);
                        }}
                        title="Set as front cover photo"
                        className="shrink-0 rounded-full border border-[#ffdd76]/60 bg-black/75 px-2 py-0.5 text-[9.5px] font-bold text-[#ffdd76] backdrop-blur-sm transition-all hover:bg-[#ffdd76] hover:text-[#081f14]"
                      >
                        <span className="inline-flex items-center gap-0.5">
                          <Sparkles className="h-2.5 w-2.5" />
                          Cover
                        </span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-0.5">
              <button
                type="button"
                disabled={isLoadingMore}
                onClick={() => void runSearch(activeTerm || query, page + 1)}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-all disabled:opacity-50",
                  isLight
                    ? "border-[#14532d]/25 bg-white text-[#14532d] hover:border-[#b91c1c] hover:text-[#b91c1c]"
                    : "border-white/18 bg-[#0a2417] text-[#ffdd76] hover:border-[#ffdd76]",
                )}
              >
                {isLoadingMore ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin" />
                    <span>Loading more photos...</span>
                  </>
                ) : (
                  <>
                    <ImageIcon className="h-3 w-3" />
                    <span>Load More Photos</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>
      ) : hasSearched ? (
        <div
          className={cn(
            "rounded-xl border px-3 py-5 text-center text-xs",
            isLight
              ? "border-[#14532d]/14 bg-white text-[#2b4236]"
              : "border-white/10 bg-[#0a2417]/60 text-emerald-100/70",
          )}
        >
          No photos matched &ldquo;{query.trim()}&rdquo;. Try a simpler word
          like &ldquo;flowers&rdquo;, &ldquo;sunset&rdquo;, or tap one of the
          quick ideas above.
        </div>
      ) : (
        <p
          className={cn(
            "text-[11px] leading-relaxed",
            isLight ? "text-[#2b4236]/80" : "text-emerald-100/65",
          )}
        >
          Type any subject above—or tap a quick idea chip—to browse thousands of
          free high-resolution photos and add them to your card in one tap.
        </p>
      )}
    </div>
  );
}
