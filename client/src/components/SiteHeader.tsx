import React, { useState } from "react";
import { Link } from "wouter";
import { Menu, Moon, Sparkles, Sun, Users, X } from "lucide-react";
import { BRAND_ICON_URL, buildRepReplicatedPath } from "@shared/catalog";
import { resolveMediaUrl } from "@/lib/runtimeUrls";
import { useTheme } from "@/contexts/ThemeContext";
import { useRepHubGate } from "@/contexts/RepHubGateContext";
import { cn } from "@/lib/utils";
import type { Rep } from "../../../drizzle/schema";

interface SiteHeaderProps {
  repCode?: string | null;
  repProfile?: Rep | null;
  onJumpToBuilder?: () => void;
  compact?: boolean;
}

export function SiteHeader({
  repCode,
  repProfile,
  onJumpToBuilder,
  compact = false,
}: SiteHeaderProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const { theme, toggleTheme } = useTheme();
  const { openGate } = useRepHubGate();
  const isLight = theme === "light";

  const homeHref = repCode ? buildRepReplicatedPath(repCode) : "/";

  const scrollTo = (id: string) => {
    setMenuOpen(false);
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.location.href = `${homeHref}#${id}`;
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full">
      {/* Signature 3px Dreams luminous top bar */}
      <div className="dreams-top-bar w-full" />

      <div
        className={cn(
          "border-b backdrop-blur-xl transition-colors duration-300",
          isLight
            ? "border-[#14532d]/15 bg-white/94"
            : "border-white/10 bg-[#04120c]/92",
        )}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          {/* Brand Wordmark */}
          <Link
            href={homeHref}
            className="flex shrink-0 items-center gap-2 sm:gap-2.5 group focus-visible:outline-2 focus-visible:outline-[#ef4444] rounded-lg"
          >
            <div
              className={cn(
                "relative h-8 w-8 sm:h-9 sm:w-9 shrink-0 overflow-hidden rounded-xl border shadow-[0_0_16px_rgba(220,38,38,0.28)]",
                isLight
                  ? "border-[#b91c1c]/35 bg-[#0a2417]"
                  : "border-[#f3c96c]/45 bg-[#0a2417]",
              )}
            >
              <img
                src={resolveMediaUrl(BRAND_ICON_URL)}
                alt="Dreams AI Cards Emblem"
                className="h-full w-full object-cover"
              />
            </div>
            <div className="flex flex-col leading-none whitespace-nowrap">
              <div className="flex items-baseline gap-1 sm:gap-1.5">
                <span
                  className={cn(
                    "text-xs sm:text-sm font-extrabold tracking-[0.14em] sm:tracking-[0.16em]",
                    isLight ? "text-[#081f14]" : "text-white",
                  )}
                >
                  DREAMS
                </span>
                <span
                  className={cn(
                    "font-display italic text-base sm:text-lg font-semibold",
                    isLight ? "text-[#b91c1c]" : "text-[#f3c96c]",
                  )}
                >
                  AI Cards
                </span>
              </div>
              <span
                className={cn(
                  "hidden sm:inline text-[9.5px] font-medium tracking-[0.11em] uppercase",
                  isLight ? "text-[#14532d]" : "text-[#4ade80]/90",
                )}
              >
                All-Occasions Card Studio
              </span>
            </div>
          </Link>

          {/* Desktop Navigation */}
          {!compact && (
            <nav
              aria-label="Primary navigation"
              className="hidden xl:flex items-center gap-0.5"
            >
              {[
                { id: "christmas-2026", label: "Christmas 2026" },
                { id: "new-years-2027", label: "New Year's 2027" },
                { id: "birthdays", label: "Birthdays" },
                { id: "anniversaries", label: "Anniversaries" },
                { id: "other-occasions", label: "All Occasions" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className={cn(
                    "whitespace-nowrap rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors",
                    isLight
                      ? "text-[#1f3b2c] hover:bg-[#14532d]/8 hover:text-[#b91c1c]"
                      : "text-emerald-100/80 hover:bg-[#dc2626]/15 hover:text-white",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </nav>
          )}

          {/* Right Actions + Light/Dark Switcher + Rep Attribution Pill */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {toggleTheme && (
              <button
                type="button"
                onClick={toggleTheme}
                aria-label={isLight ? "Switch to Dark Edition" : "Switch to Light Edition"}
                title={isLight ? "Switch to Dark Christmas Edition" : "Switch to Light Snowy Edition"}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2 sm:px-2.5 py-1.5 text-xs font-semibold transition-colors",
                  isLight
                    ? "border-[#14532d]/20 bg-[#f2faf4] text-[#14532d] hover:border-[#b91c1c]/40 hover:text-[#b91c1c]"
                    : "border-white/15 bg-white/5 text-[#ffdd76] hover:border-[#ffdd76]/50 hover:bg-white/10",
                )}
              >
                {isLight ? (
                  <>
                    <Moon className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Dark</span>
                  </>
                ) : (
                  <>
                    <Sun className="h-3.5 w-3.5" />
                    <span className="hidden md:inline">Light</span>
                  </>
                )}
              </button>
            )}

            {repCode && (
              <button
                type="button"
                onClick={openGate}
                title={
                  repProfile?.name
                    ? `Hosted by ${repProfile.name} (${repCode})`
                    : `Replicated Studio · Rep ${repCode}`
                }
                className={cn(
                  "hidden lg:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors",
                  isLight
                    ? "border-[#14532d]/30 bg-[#e8f5ec] text-[#14532d] hover:bg-[#d8eedf]"
                    : "border-[#4ade80]/40 bg-[#16a34a]/18 text-[#86efac] hover:bg-[#16a34a]/28",
                )}
              >
                <span className={isLight ? "text-[#b91c1c]" : "text-[#ffdd76]"}>
                  ◈
                </span>
                <span className="font-mono-tech font-semibold tracking-wide">
                  REP {repCode}
                </span>
                {repProfile?.name && (
                  <span className="hidden 2xl:inline border-l border-current/20 pl-1.5 max-w-[130px] truncate opacity-85">
                    {repProfile.name}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={openGate}
              className={cn(
                "hidden sm:inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                isLight
                  ? "border-[#14532d]/22 bg-white text-[#14532d] hover:border-[#b91c1c]/45 hover:bg-[#fff5f5] hover:text-[#b91c1c]"
                  : "border-white/15 bg-white/5 text-emerald-50 hover:border-[#ef4444]/50 hover:bg-[#dc2626]/18 hover:text-white",
              )}
            >
              <Users
                className={cn(
                  "h-3.5 w-3.5",
                  isLight ? "text-[#b91c1c]" : "text-[#f87171]",
                )}
              />
              Rep Hub
            </button>

            <button
              type="button"
              onClick={() => {
                if (onJumpToBuilder) {
                  onJumpToBuilder();
                } else {
                  scrollTo("builder");
                }
              }}
              className="inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-lg bg-gradient-to-r from-[#dc2626] via-[#ef4444] to-[#b91c1c] px-2.5 sm:px-3.5 py-1.5 sm:py-2 text-xs font-bold text-white shadow-[0_0_20px_rgba(220,38,38,0.36)] transition-all hover:brightness-110 active:scale-[0.98]"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#ffdd76]" />
              <span className="sm:hidden">Free Card</span>
              <span className="hidden sm:inline">Send a Free Card</span>
            </button>

            <button
              type="button"
              onClick={() => setMenuOpen((o) => !o)}
              aria-label="Toggle navigation menu"
              className={cn(
                "xl:hidden flex shrink-0 h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-lg border",
                isLight
                  ? "border-[#14532d]/20 bg-[#f2faf4] text-[#081f14]"
                  : "border-white/15 bg-white/5 text-emerald-50",
              )}
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Dropdown Drawer */}
        {menuOpen && (
          <div
            className={cn(
              "xl:hidden border-t px-4 py-3 space-y-2",
              isLight
                ? "border-[#14532d]/15 bg-[#fdfbf7]"
                : "border-white/10 bg-[#061a10]",
            )}
          >
            {repCode && (
              <div
                className={cn(
                  "flex items-center justify-between rounded-xl border px-3 py-2 text-xs",
                  isLight
                    ? "border-[#14532d]/25 bg-[#e8f5ec]"
                    : "border-[#4ade80]/30 bg-[#16a34a]/15",
                )}
              >
                <span
                  className={cn(
                    "font-mono-tech font-semibold",
                    isLight ? "text-[#14532d]" : "text-[#86efac]",
                  )}
                >
                  ◈ REP {repCode}
                </span>
                {repProfile?.name && (
                  <span
                    className={cn(
                      "truncate max-w-[170px]",
                      isLight ? "text-[#081f14]" : "text-emerald-50",
                    )}
                  >
                    {repProfile.name}
                  </span>
                )}
              </div>
            )}
            <div className="grid grid-cols-2 gap-1.5">
              {[
                { id: "christmas-2026", label: "Christmas 2026" },
                { id: "new-years-2027", label: "New Year's 2027" },
                { id: "birthdays", label: "Birthdays" },
                { id: "anniversaries", label: "Anniversaries" },
                { id: "other-occasions", label: "All Occasions" },
                { id: "builder", label: "Send a Free Card" },
              ].map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => scrollTo(item.id)}
                  className={cn(
                    "rounded-lg border px-3 py-2 text-left text-xs font-medium",
                    isLight
                      ? "border-[#14532d]/15 bg-white text-[#081f14]"
                      : "border-white/10 bg-white/5 text-emerald-50",
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                openGate();
              }}
              className={cn(
                "flex w-full items-center justify-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold",
                isLight
                  ? "border-[#b91c1c]/35 bg-[#fff5f5] text-[#b91c1c]"
                  : "border-[#ef4444]/40 bg-[#dc2626]/18 text-[#fca5a5]",
              )}
            >
              <Users className="h-3.5 w-3.5" />
              Open Rep Replication Hub
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
