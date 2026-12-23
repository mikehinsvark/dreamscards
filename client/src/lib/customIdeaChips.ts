/**
 * Lightweight localStorage persistence for user-customized one-tap Idea Chips
 * in Step 2 (Search Photos) and Step 3 (Search Any Song).
 */

export interface IdeaChipItem {
  label: string;
  query: string;
  isCustom?: boolean;
}

export const PHOTO_CUSTOM_CHIPS_KEY = "dreams-custom-photo-chips:v1";
export const MUSIC_CUSTOM_CHIPS_KEY = "dreams-custom-music-chips:v1";
export const MAX_CUSTOM_CHIPS = 12;

export function normalizeCustomChip(rawInput: string): IdeaChipItem | null {
  const cleaned = rawInput.replace(/\s+/g, " ").trim().slice(0, 32);
  if (cleaned.length < 2) return null;

  // Title-case display label cleanly while preserving acronyms/numbers like "80s" or "BBQ"
  const label = cleaned
    .split(" ")
    .map((word) => {
      if (word.length <= 1) return word.toUpperCase();
      if (/^[A-Z0-9&]+$/.test(word)) return word;
      return word.charAt(0).toUpperCase() + word.slice(1);
    })
    .join(" ");

  return {
    label,
    query: cleaned.toLowerCase(),
    isCustom: true,
  };
}

export function mergeWithCustomChip(
  existingCustom: IdeaChipItem[],
  builtIn: IdeaChipItem[],
  rawInput: string,
): { chips: IdeaChipItem[]; added: IdeaChipItem | null; reason?: "invalid" | "duplicate" | "limit" } {
  const candidate = normalizeCustomChip(rawInput);
  if (!candidate) {
    return { chips: existingCustom, added: null, reason: "invalid" };
  }

  const targetLower = candidate.query.toLowerCase();
  const labelLower = candidate.label.toLowerCase();

  const alreadyExists = [...builtIn, ...existingCustom].some(
    (c) =>
      c.query.toLowerCase() === targetLower ||
      c.label.toLowerCase() === labelLower,
  );
  if (alreadyExists) {
    return { chips: existingCustom, added: null, reason: "duplicate" };
  }

  if (existingCustom.length >= MAX_CUSTOM_CHIPS) {
    return { chips: existingCustom, added: null, reason: "limit" };
  }

  return {
    chips: [...existingCustom, candidate],
    added: candidate,
  };
}

export function loadCustomChips(storageKey: string): IdeaChipItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid: IdeaChipItem[] = [];
    for (const item of parsed) {
      if (
        item &&
        typeof item.label === "string" &&
        typeof item.query === "string" &&
        item.label.trim().length >= 2 &&
        item.query.trim().length >= 2
      ) {
        valid.push({
          label: item.label.trim().slice(0, 32),
          query: item.query.trim().slice(0, 48),
          isCustom: true,
        });
      }
      if (valid.length >= MAX_CUSTOM_CHIPS) break;
    }
    return valid;
  } catch {
    return [];
  }
}

export function saveCustomChips(
  storageKey: string,
  chips: IdeaChipItem[],
): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      storageKey,
      JSON.stringify(
        chips.slice(0, MAX_CUSTOM_CHIPS).map((c) => ({
          label: c.label,
          query: c.query,
        })),
      ),
    );
  } catch {
    // ignore private-browsing storage quota errors
  }
}
