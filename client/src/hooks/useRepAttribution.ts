import { useCallback, useEffect, useMemo, useState } from "react";
import { normalizeRepCode } from "@shared/catalog";
import { trpc } from "@/lib/trpc";

const STORAGE_KEY = "dreams_ai_cards_rep_code";
const SOURCE_CARD_KEY = "dreams_ai_cards_source_card";

function readQueryRep(): string | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  return normalizeRepCode(params.get("rep") || params.get("refid"));
}

function readQuerySourceCard(): string | null {
  if (typeof window === "undefined") return null;
  const params = new URLSearchParams(window.location.search);
  const raw = params.get("from")?.trim().toLowerCase().replace(/[^a-z0-9-]+/g, "");
  return raw && raw.length >= 2 && raw.length <= 64 ? raw : null;
}

function readStoredSourceCard(): string | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.sessionStorage.getItem(SOURCE_CARD_KEY);
    return raw && raw.length >= 2 ? raw : null;
  } catch {
    return null;
  }
}

function persistSourceCard(slug: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (slug) {
      window.sessionStorage.setItem(SOURCE_CARD_KEY, slug);
    } else {
      window.sessionStorage.removeItem(SOURCE_CARD_KEY);
    }
  } catch {
    // ignore storage errors
  }
}

function readStoredRep(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return normalizeRepCode(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

function persistRep(code: string | null) {
  if (typeof window === "undefined") return;
  try {
    if (code) {
      window.localStorage.setItem(STORAGE_KEY, code);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota / private-browsing errors
  }
}

export function useRepAttribution(routeRepParam?: string | null) {
  const normalizedRouteRep = useMemo(
    () => normalizeRepCode(routeRepParam),
    [routeRepParam],
  );

  const [activeRepCode, setActiveRepCode] = useState<string | null>(() => {
    return normalizedRouteRep ?? readQueryRep() ?? readStoredRep();
  });

  const [sourceCardSlug, setSourceCardSlug] = useState<string | null>(() => {
    const q = readQuerySourceCard();
    if (q) {
      persistSourceCard(q);
      return q;
    }
    return readStoredSourceCard();
  });

  const trackVisit = trpc.reps.trackVisit.useMutation();

  useEffect(() => {
    const queryRep = readQueryRep();
    const querySource = readQuerySourceCard();
    if (querySource) {
      setSourceCardSlug(querySource);
      persistSourceCard(querySource);
    }
    const resolved = normalizedRouteRep ?? queryRep;
    if (resolved) {
      setActiveRepCode(resolved);
      persistRep(resolved);
    } else {
      const stored = readStoredRep();
      if (stored && !activeRepCode) {
        setActiveRepCode(stored);
      }
    }
  }, [normalizedRouteRep]);

  // Record a rep visit once per session per rep code when arriving via replicated URL
  useEffect(() => {
    const explicitRep = normalizedRouteRep ?? readQueryRep();
    if (!explicitRep || typeof window === "undefined") return;
    const visitFlag = `dreams_rep_visited_${explicitRep}`;
    try {
      if (window.sessionStorage.getItem(visitFlag)) return;
      window.sessionStorage.setItem(visitFlag, "1");
    } catch {
      // Proceed even if sessionStorage is unavailable
    }
    trackVisit.mutate({ repCode: explicitRep });
  }, [normalizedRouteRep]);

  const repQuery = trpc.reps.getProfile.useQuery(
    { repCode: activeRepCode ?? "" },
    {
      enabled: Boolean(activeRepCode),
      staleTime: 60_000,
    },
  );

  const setRepCode = useCallback((code: string | null) => {
    const normalized = normalizeRepCode(code);
    setActiveRepCode(normalized);
    persistRep(normalized);
  }, []);

  return {
    repCode: activeRepCode,
    repProfile: repQuery.data?.rep ?? null,
    sourceCardSlug,
    isLoadingRep: repQuery.isLoading,
    setRepCode,
  };
}
