import React, {
  createContext,
  useCallback,
  useContext,
  useState,
} from "react";
import { useLocation } from "wouter";
import { normalizeRepHubGateCode } from "@shared/catalog";

const STORAGE_KEY = "dreams_rephub_gate_code";

function readStoredGateCode(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return normalizeRepHubGateCode(window.sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}

interface RepHubGateContextValue {
  unlockedCode: string | null;
  isGateOpen: boolean;
  openGate: () => void;
  closeGate: () => void;
  unlockWithCode: (rawCode: string) => string | null;
  lockGate: () => void;
}

const RepHubGateContext = createContext<RepHubGateContextValue | undefined>(
  undefined,
);

export function RepHubGateProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [, setLocation] = useLocation();
  const [unlockedCode, setUnlockedCode] = useState<string | null>(
    readStoredGateCode,
  );
  const [isGateOpen, setIsGateOpen] = useState(false);

  const openGate = useCallback(() => {
    setIsGateOpen(true);
  }, []);

  const closeGate = useCallback(() => {
    setIsGateOpen(false);
  }, []);

  const unlockWithCode = useCallback(
    (rawCode: string): string | null => {
      const valid = normalizeRepHubGateCode(rawCode);
      if (!valid) return null;
      try {
        window.sessionStorage.setItem(STORAGE_KEY, valid);
      } catch {
        // Ignore storage restrictions
      }
      setUnlockedCode(valid);
      setIsGateOpen(false);
      setLocation(`/reps?code=${encodeURIComponent(valid)}`);
      return valid;
    },
    [setLocation],
  );

  const lockGate = useCallback(() => {
    try {
      window.sessionStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage restrictions
    }
    setUnlockedCode(null);
    setIsGateOpen(true);
  }, []);

  return (
    <RepHubGateContext.Provider
      value={{
        unlockedCode,
        isGateOpen,
        openGate,
        closeGate,
        unlockWithCode,
        lockGate,
      }}
    >
      {children}
    </RepHubGateContext.Provider>
  );
}

export function useRepHubGate() {
  const ctx = useContext(RepHubGateContext);
  if (!ctx) {
    throw new Error("useRepHubGate must be used within RepHubGateProvider");
  }
  return ctx;
}
