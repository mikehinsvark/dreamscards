import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "wouter";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  KeyRound,
  Lock,
  ShieldCheck,
  Sparkles,
  Unlock,
  X,
} from "lucide-react";
import {
  BRAND_ICON_URL,
  buildRenewalsForLifeUrl,
  normalizeRepHubGateCode,
} from "@shared/catalog";
import { resolveMediaUrl } from "@/lib/runtimeUrls";
import { useTheme } from "@/contexts/ThemeContext";
import { useRepHubGate } from "@/contexts/RepHubGateContext";
import { GlowCard } from "@/components/GlowCard";
import { cn } from "@/lib/utils";

interface RepHubGateModalProps {
  /** When true, renders as a full-screen page gate on /reps with a Back Home link instead of dismiss X */
  blockingPage?: boolean;
}

export function RepHubGateModal({
  blockingPage = false,
}: RepHubGateModalProps) {
  const { unlockedCode, isGateOpen, closeGate, unlockWithCode } =
    useRepHubGate();
  const [location] = useLocation();
  const { theme } = useTheme();
  const isLight = theme === "light";

  const [codeInput, setCodeInput] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const [unlockingCode, setUnlockingCode] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isDirectLockedRepsRoute =
    !unlockedCode && (location === "/reps" || location === "/reps/");
  const visible = blockingPage
    ? true
    : isGateOpen && !isDirectLockedRepsRoute;

  // Reset and auto-focus cleanly whenever the gate opens
  useEffect(() => {
    if (!visible) return;
    setCodeInput("");
    setErrorMsg(null);
    setUnlockingCode(null);
    const focusTimer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 60);
    return () => window.clearTimeout(focusTimer);
  }, [visible]);

  // Escape key closes the popup modal (when not blocking /reps directly)
  useEffect(() => {
    if (!visible || blockingPage) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeGate();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [visible, blockingPage, closeGate]);

  if (!visible) return null;

  const validCode = normalizeRepHubGateCode(codeInput);
  const chars = codeInput.padEnd(6, " ").slice(0, 6).split("");
  const activeSlotIndex = Math.min(codeInput.length, 5);

  const handleChange = (raw: string) => {
    const cleaned = raw
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, "")
      .slice(0, 6);
    setCodeInput(cleaned);
    if (errorMsg) setErrorMsg(null);
  };

  const triggerShake = (message: string) => {
    setErrorMsg(message);
    setShaking(false);
    window.requestAnimationFrame(() => {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 400);
    });
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (unlockingCode) return;

    const normalized = normalizeRepHubGateCode(codeInput);
    if (!normalized) {
      if (!codeInput) {
        triggerShake("Enter your Dreams Rep Code: AA followed by 4 digits (e.g. AA0000).");
      } else if (!codeInput.startsWith("AA")) {
        triggerShake('Rep codes begin with "AA" followed by 4 digits (e.g. AA0000).');
      } else {
        triggerShake("Complete all 4 digits after AA to unlock the Rep Hub (e.g. AA0233).");
      }
      return;
    }

    setUnlockingCode(normalized);
    window.setTimeout(() => {
      unlockWithCode(normalized);
      setUnlockingCode(null);
    }, 320);
  };

  const previewExploreUrl = validCode ? buildRenewalsForLifeUrl(validCode) : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="rephub-gate-title"
      className={cn(
        "fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6 overflow-y-auto",
        isLight
          ? "bg-[#04120c]/65 backdrop-blur-2xl"
          : "bg-[#020b07]/82 backdrop-blur-2xl",
      )}
      onClick={(e) => {
        if (!blockingPage && e.target === e.currentTarget) {
          closeGate();
        }
      }}
    >
      {/* Atmospheric Holiday Aurora Glows behind the vault */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 overflow-hidden"
      >
        <div
          className="absolute -top-24 left-1/2 h-[420px] w-[620px] -translate-x-1/2 rounded-full opacity-45 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(220,38,38,0.42) 0%, rgba(243,201,108,0.22) 45%, transparent 72%)",
          }}
        />
        <div
          className="absolute -bottom-24 left-1/2 h-[380px] w-[580px] -translate-x-1/2 rounded-full opacity-45 blur-3xl"
          style={{
            background:
              "radial-gradient(circle, rgba(22,163,74,0.4) 0%, rgba(52,211,153,0.18) 48%, transparent 72%)",
          }}
        />
      </div>

      {/* Main Luxury Vault Card */}
      <GlowCard
        tone={validCode ? "emerald" : "crimson"}
        className={cn(
          "animate-gate-enter relative w-full max-w-[490px] overflow-hidden rounded-[28px] border shadow-[0_32px_90px_rgba(0,0,0,0.65)]",
          shaking && "animate-gate-shake",
          isLight
            ? "border-[#14532d]/25 bg-gradient-to-b from-[#fffdfa] via-[#fbf7f0] to-[#f2faf4] text-[#081f14]"
            : "border-[#ffdd76]/25 bg-gradient-to-b from-[#0a2618] via-[#061910] to-[#04120c] text-[#f6faf7]",
        )}
      >
        {/* Signature 3px Dreams Luminous Ribbon */}
        <div className="dreams-top-bar w-full" />

        {/* Subtle geometric vault grid background */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage:
              "linear-gradient(to right, currentColor 1px, transparent 1px), linear-gradient(to bottom, currentColor 1px, transparent 1px)",
            backgroundSize: "28px 28px",
          }}
        />

        {/* Top Bar: Status Pill + Close / Back */}
        <div className="relative flex items-center justify-between px-6 pt-5">
          <div
            className={cn(
              "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10.5px] font-bold uppercase tracking-[0.16em] transition-all duration-300",
              unlockingCode || validCode
                ? isLight
                  ? "border-[#15803d]/40 bg-[#dcfce7] text-[#14532d]"
                  : "border-[#4ade80]/50 bg-[#16a34a]/22 text-[#86efac] shadow-[0_0_16px_rgba(74,222,128,0.28)]"
                : isLight
                  ? "border-[#b91c1c]/30 bg-[#fff5f5] text-[#b91c1c]"
                  : "border-[#ffdd76]/35 bg-[#ffdd76]/10 text-[#ffdd76]",
            )}
          >
            {unlockingCode ? (
              <>
                <Unlock className="h-3 w-3" />
                <span>Access Granted · {unlockingCode}</span>
              </>
            ) : validCode ? (
              <>
                <ShieldCheck className="h-3 w-3" />
                <span>Code Ready · {validCode}</span>
              </>
            ) : (
              <>
                <Lock className="h-3 w-3" />
                <span>Partner Access Gate</span>
              </>
            )}
          </div>

          {blockingPage ? (
            <Link
              href="/"
              className={cn(
                "inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-semibold transition-colors",
                isLight
                  ? "border-[#14532d]/20 bg-white/80 text-[#14532d] hover:bg-[#e8f5ec]"
                  : "border-white/15 bg-white/5 text-emerald-100/80 hover:bg-white/10 hover:text-white",
              )}
            >
              <ArrowLeft className="h-3 w-3" />
              Back to Studio
            </Link>
          ) : (
            <button
              type="button"
              onClick={closeGate}
              aria-label="Close Rep Hub Access Gate"
              className={cn(
                "flex h-8 w-8 items-center justify-center rounded-full border transition-colors",
                isLight
                  ? "border-[#14532d]/20 bg-white/85 text-[#081f14] hover:border-[#b91c1c]/40 hover:text-[#b91c1c]"
                  : "border-white/15 bg-white/5 text-emerald-100/75 hover:border-[#ef4444]/50 hover:bg-[#dc2626]/20 hover:text-white",
              )}
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Body */}
        <div className="relative px-6 pb-7 pt-5 sm:px-8 sm:pb-8">
          {/* Animated Orbiting Crest + Dreams Emblem */}
          <div className="flex flex-col items-center text-center">
            <div className="relative flex h-20 w-20 items-center justify-center">
              {/* Rotating conic vault ring */}
              <div
                aria-hidden="true"
                className="animate-vault-orbit absolute inset-0 rounded-full p-[2px]"
                style={{
                  background: validCode
                    ? "conic-gradient(from 0deg, #22c55e, #ffdd76, #34d399, transparent 72%, #22c55e)"
                    : "conic-gradient(from 0deg, #dc2626, #ffdd76, #22c55e, transparent 70%, #dc2626)",
                }}
              >
                <div
                  className={cn(
                    "h-full w-full rounded-full",
                    isLight ? "bg-[#fdfaf5]" : "bg-[#061a10]",
                  )}
                />
              </div>

              {/* Inner emblem badge */}
              <div
                className={cn(
                  "relative z-10 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl border shadow-xl transition-transform duration-300",
                  validCode ? "scale-105" : "",
                  isLight
                    ? "border-[#b91c1c]/35 bg-[#0a2417]"
                    : "border-[#ffdd76]/50 bg-[#0a2417]",
                )}
              >
                <img
                  src={resolveMediaUrl(BRAND_ICON_URL)}
                  alt="Dreams AI Cards Emblem"
                  className="h-full w-full object-cover"
                />
              </div>

              {/* Floating Key / Verified Jewel */}
              <span
                className={cn(
                  "absolute -bottom-0.5 -right-0.5 z-20 flex h-7 w-7 items-center justify-center rounded-full border-2 shadow-lg transition-all duration-300",
                  validCode
                    ? "border-white bg-[#16a34a] text-white scale-110"
                    : "border-[#ffdd76]/70 bg-[#b91c1c] text-[#ffdd76]",
                )}
              >
                {validCode ? (
                  <CheckCircle2 className="h-3.5 w-3.5" />
                ) : (
                  <KeyRound className="h-3.5 w-3.5" />
                )}
              </span>
            </div>

            <div
              className={cn(
                "mt-4 text-[10.5px] font-bold uppercase tracking-[0.22em]",
                isLight ? "text-[#14532d]" : "text-[#86efac]",
              )}
            >
              ◈ Dreams Rep Replication Hub
            </div>

            <h2
              id="rephub-gate-title"
              className={cn(
                "mt-1.5 font-display text-3xl sm:text-4xl font-bold leading-tight",
                isLight ? "text-[#081f14]" : "text-white",
              )}
            >
              Enter Your{" "}
              <span
                className={cn(
                  "italic",
                  isLight ? "text-[#b91c1c]" : "text-[#f3c96c]",
                )}
              >
                Rep Code.
              </span>
            </h2>

            <p
              className={cn(
                "mt-2 max-w-sm text-xs sm:text-[13px] leading-relaxed",
                isLight ? "text-[#2b4236]" : "text-emerald-100/75",
              )}
            >
              Type your 6-character Dreams Rep ID (
              <span className="font-mono-tech font-bold">AA</span> followed by 4
              digits, like{" "}
              <span className="font-mono-tech font-bold">AA0000</span>) to
              unlock your Rep Hub &amp; replicated links.
            </p>
          </div>

          {/* Access Code Form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {/* 6 Illuminated Crystal Code Slots (click anywhere to focus input) */}
            <div
              onClick={() => inputRef.current?.focus()}
              className="flex items-center justify-center gap-1.5 sm:gap-2 cursor-text select-none"
              aria-hidden="true"
            >
              {chars.map((ch, idx) => {
                const filled = ch !== " ";
                const isPrefix = idx < 2;
                const isCurrent = idx === activeSlotIndex && !validCode;
                const isBadPrefix = isPrefix && filled && ch !== "A";
                const isBadDigit = !isPrefix && filled && !/\d/.test(ch);
                const isSlotValid =
                  (isPrefix && ch === "A") || (!isPrefix && /\d/.test(ch));

                return (
                  <React.Fragment key={idx}>
                    {idx === 2 && (
                      <span
                        className={cn(
                          "px-0.5 font-mono-tech text-lg font-bold",
                          validCode
                            ? isLight
                              ? "text-[#15803d]"
                              : "text-[#4ade80]"
                            : isLight
                              ? "text-[#14532d]/35"
                              : "text-[#ffdd76]/45",
                        )}
                      >
                        ·
                      </span>
                    )}
                    <div
                      className={cn(
                        "relative flex h-13 w-11 sm:h-14 sm:w-12 items-center justify-center rounded-2xl border font-mono-tech text-xl sm:text-2xl font-extrabold transition-all duration-200",
                        isBadPrefix || isBadDigit
                          ? "border-[#ef4444] bg-[#dc2626]/18 text-[#ef4444] shadow-[0_0_16px_rgba(239,68,68,0.28)]"
                          : validCode
                            ? isLight
                              ? "border-[#15803d] bg-[#dcfce7] text-[#14532d] shadow-[0_0_16px_rgba(22,163,74,0.22)]"
                              : "border-[#4ade80]/75 bg-[#16a34a]/22 text-[#86efac] shadow-[0_0_20px_rgba(74,222,128,0.28)]"
                            : isSlotValid
                              ? isPrefix
                                ? isLight
                                  ? "border-[#b91c1c]/55 bg-[#fff5f5] text-[#b91c1c]"
                                  : "border-[#ffdd76]/65 bg-[#ffdd76]/14 text-[#ffdd76]"
                                : isLight
                                  ? "border-[#15803d]/55 bg-[#e8f5ec] text-[#14532d]"
                                  : "border-[#4ade80]/55 bg-[#16a34a]/16 text-[#86efac]"
                              : isCurrent
                                ? isLight
                                  ? "border-[#b91c1c]/60 bg-white text-[#081f14]/35 ring-2 ring-[#b91c1c]/20"
                                  : "border-[#ffdd76]/70 bg-[#0d2f1e] text-white/30 ring-2 ring-[#ffdd76]/20"
                                : isLight
                                  ? "border-[#14532d]/18 bg-white/85 text-[#14532d]/22"
                                  : "border-white/12 bg-[#04120c]/85 text-emerald-100/20",
                      )}
                    >
                      <span>{filled ? ch : isPrefix ? "A" : "0"}</span>
                      {isCurrent && !filled && (
                        <span
                          className={cn(
                            "absolute bottom-2 h-0.5 w-4 rounded-full animate-pulse",
                            isLight ? "bg-[#b91c1c]" : "bg-[#ffdd76]",
                          )}
                        />
                      )}
                    </div>
                  </React.Fragment>
                );
              })}
            </div>

            {/* Real Accessible Input Field */}
            <div className="relative">
              <label htmlFor="rephub-gate-input" className="sr-only">
                Dreams Rep Code (AA followed by 4 digits, e.g. AA0000)
              </label>
              <input
                ref={inputRef}
                id="rephub-gate-input"
                type="text"
                inputMode="text"
                autoComplete="off"
                autoCorrect="off"
                autoCapitalize="characters"
                spellCheck={false}
                maxLength={6}
                value={codeInput}
                onChange={(e) => handleChange(e.target.value)}
                placeholder="Type your code (e.g. AA0000)"
                className={cn(
                  "w-full rounded-2xl border px-4 py-3.5 text-center font-mono-tech text-base sm:text-lg font-bold tracking-[0.22em] uppercase outline-none transition-all",
                  validCode
                    ? isLight
                      ? "border-[#15803d] bg-[#f2faf4] text-[#14532d] ring-2 ring-[#16a34a]/20"
                      : "border-[#4ade80]/70 bg-[#0d2d1d] text-[#86efac] ring-2 ring-[#4ade80]/20"
                    : errorMsg
                      ? "border-[#ef4444] bg-[#dc2626]/10 text-[#ef4444]"
                      : isLight
                        ? "border-[#14532d]/22 bg-white text-[#081f14] placeholder:text-[#2b4236]/40 placeholder:tracking-normal placeholder:font-sans placeholder:text-xs focus:border-[#b91c1c]"
                        : "border-white/15 bg-[#04120c]/90 text-white placeholder:text-emerald-200/40 placeholder:tracking-normal placeholder:font-sans placeholder:text-xs focus:border-[#ffdd76]/60",
                )}
              />
              {codeInput.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setCodeInput("");
                    setErrorMsg(null);
                    inputRef.current?.focus();
                  }}
                  aria-label="Clear Rep Code"
                  className={cn(
                    "absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-xs transition-colors",
                    isLight
                      ? "text-[#2b4236]/60 hover:bg-[#14532d]/10 hover:text-[#081f14]"
                      : "text-emerald-200/50 hover:bg-white/10 hover:text-white",
                  )}
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              )}
            </div>

            {/* Inline Validation Error OR Live Replicated Destination Preview */}
            {errorMsg ? (
              <div
                role="alert"
                className={cn(
                  "rounded-xl border px-3.5 py-2.5 text-center text-xs font-semibold",
                  isLight
                    ? "border-[#b91c1c]/35 bg-[#fff5f5] text-[#b91c1c]"
                    : "border-[#ef4444]/45 bg-[#dc2626]/18 text-[#fecaca]",
                )}
              >
                {errorMsg}
              </div>
            ) : validCode && previewExploreUrl ? (
              <div
                className={cn(
                  "rounded-2xl border p-3.5 space-y-2 transition-all",
                  isLight
                    ? "border-[#15803d]/30 bg-[#e8f5ec]"
                    : "border-[#4ade80]/35 bg-[#16a34a]/14",
                )}
              >
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span
                    className={cn(
                      "inline-flex items-center gap-1.5 font-bold",
                      isLight ? "text-[#14532d]" : "text-[#86efac]",
                    )}
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    Replicated Studio Ready
                  </span>
                  <span className="font-mono-tech font-bold opacity-85">
                    dreamscards.com/{validCode}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 border-t border-current/10 pt-2 text-[11px]">
                  <span className="opacity-75">Explore Dreams Site</span>
                  <a
                    href={previewExploreUrl}
                    target="_blank"
                    rel="noreferrer"
                    className={cn(
                      "inline-flex items-center gap-1 font-mono-tech font-semibold hover:underline",
                      isLight ? "text-[#b91c1c]" : "text-[#ffdd76]",
                    )}
                  >
                    renewalsforlife.info/?refid={validCode}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
            ) : (
              <div
                className={cn(
                  "flex items-center justify-center gap-2 text-[11px]",
                  isLight ? "text-[#2b4236]/80" : "text-emerald-100/60",
                )}
              >
                <span className="inline-block h-1.5 w-1.5 rounded-full bg-[#22c55e]" />
                <span>
                  Any valid <strong className="font-mono-tech">AA</strong> + 4
                  digits unlocks instant access (AA0000 – AA9999)
                </span>
              </div>
            )}

            {/* Primary Unlock CTA */}
            <button
              type="submit"
              disabled={Boolean(unlockingCode)}
              className={cn(
                "w-full inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-3.5 text-sm font-extrabold transition-all active:scale-[0.985]",
                unlockingCode
                  ? "bg-gradient-to-r from-[#16a34a] to-[#14532d] text-white shadow-[0_0_28px_rgba(34,197,94,0.45)]"
                  : validCode
                    ? "bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#b91c1c] text-white shadow-[0_0_30px_rgba(220,38,38,0.48)] ring-2 ring-[#ffdd76]/60 hover:brightness-110"
                    : "bg-gradient-to-r from-[#b91c1c] to-[#991b1b] text-[#ffdd76] shadow-md hover:brightness-110",
              )}
            >
              {unlockingCode ? (
                <>
                  <Unlock className="h-4 w-4 text-[#ffdd76]" />
                  <span>Unlocking Rep Hub ({unlockingCode})…</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4 text-[#ffdd76]" />
                  <span>
                    {validCode
                      ? `Unlock Rep Hub · ${validCode}`
                      : "Unlock Rep Hub"}
                  </span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>
        </div>
      </GlowCard>
    </div>
  );
}
