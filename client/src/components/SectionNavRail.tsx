import React, { useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTheme } from "@/contexts/ThemeContext";

export interface SectionNavItem {
  id: string;
  label: string;
  isDark?: boolean;
}

interface SectionNavRailProps {
  sections: SectionNavItem[];
}

export function SectionNavRail({ sections }: SectionNavRailProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { theme } = useTheme();

  const updateActiveSection = useCallback(() => {
    const viewportMid = window.scrollY + window.innerHeight * 0.36;
    let matched = 0;

    for (let i = 0; i < sections.length; i++) {
      const el = document.getElementById(sections[i].id);
      if (!el) continue;
      if (el.offsetTop <= viewportMid) {
        matched = i;
      }
    }

    if (
      window.innerHeight + window.scrollY >=
      document.documentElement.scrollHeight - 40
    ) {
      matched = sections.length - 1;
    }

    setActiveIndex(matched);
  }, [sections]);

  useEffect(() => {
    updateActiveSection();
    window.addEventListener("scroll", updateActiveSection, { passive: true });
    window.addEventListener("resize", updateActiveSection, { passive: true });
    return () => {
      window.removeEventListener("scroll", updateActiveSection);
      window.removeEventListener("resize", updateActiveSection);
    };
  }, [updateActiveSection]);

  const jumpTo = useCallback(
    (index: number) => {
      const bounded = Math.max(0, Math.min(sections.length - 1, index));
      const el = document.getElementById(sections[bounded].id);
      if (!el) return;
      const prefersReduced = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      el.scrollIntoView({
        behavior: prefersReduced ? "auto" : "smooth",
        block: "start",
      });
      setActiveIndex(bounded);
      setMobileMenuOpen(false);
    },
    [sections],
  );

  const currentNumber = String(activeIndex + 1).padStart(2, "0");
  const isFirst = activeIndex === 0;
  const isLast = activeIndex === sections.length - 1;
  const currentSection = sections[activeIndex];
  const onDarkBg = theme === "dark" && (currentSection?.isDark ?? true);

  return (
    <>
      {/* Desktop Floating Side Rail — inspired by approved Dreams reference */}
      <nav
        aria-label="Page section navigation"
        className="hidden lg:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col items-center"
      >
        <div
          className={cn(
            "flex flex-col items-center gap-2 rounded-full border px-2 py-2.5 backdrop-blur-xl transition-colors duration-300 shadow-xl",
            onDarkBg
              ? "bg-[#082014]/90 border-[#ef4444]/35 text-emerald-50 shadow-black/40"
              : "bg-white/94 border-[#14532d]/20 text-[#081f14] shadow-[#081f14]/12",
          )}
        >
          <button
            type="button"
            disabled={isFirst}
            onClick={() => jumpTo(activeIndex - 1)}
            aria-label="Previous section"
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#ef4444]",
              isFirst
                ? "opacity-30 cursor-not-allowed"
                : onDarkBg
                  ? "hover:bg-white/10 text-[#f87171]"
                  : "hover:bg-[#14532d]/10 text-[#b91c1c]",
            )}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>

          {!collapsed && (
            <div className="flex flex-col items-center gap-2 py-1">
              {sections.map((section, idx) => {
                const isActive = idx === activeIndex;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => jumpTo(idx)}
                    aria-label={`Jump to ${section.label}`}
                    aria-current={isActive ? "true" : undefined}
                    title={`${String(idx + 1).padStart(2, "0")} · ${section.label}`}
                    className="group relative flex h-4 w-4 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-[#ef4444]"
                  >
                    <span
                      className={cn(
                        "rounded-full transition-all duration-200",
                        isActive
                          ? onDarkBg
                            ? "h-2.5 w-2.5 bg-[#ef4444] shadow-[0_0_10px_rgba(239,68,68,0.85)]"
                            : "h-2.5 w-2.5 bg-[#b91c1c] shadow-[0_0_8px_rgba(185,28,28,0.5)]"
                          : onDarkBg
                            ? "h-1.5 w-1.5 bg-emerald-200/45 group-hover:bg-[#ffdd76] group-hover:scale-125"
                            : "h-1.5 w-1.5 bg-[#14532d]/40 group-hover:bg-[#14532d] group-hover:scale-125",
                      )}
                    />
                    <span
                      className={cn(
                        "pointer-events-none absolute right-7 whitespace-nowrap rounded-md px-2.5 py-1 text-[11px] font-medium opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 shadow-lg border",
                        onDarkBg
                          ? "bg-[#04120c]/95 border-[#ef4444]/35 text-emerald-50"
                          : "bg-[#0a2417] border-[#ef4444]/35 text-white",
                      )}
                    >
                      <span className="font-mono-tech text-[#f3c96c] mr-1.5">
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                      {section.label}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand section rail" : "Collapse section rail"}
            className={cn(
              "flex items-center gap-0.5 rounded-full px-1.5 py-1 font-mono-tech text-[11px] font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-[#ef4444]",
              onDarkBg
                ? "text-[#ffdd76] hover:bg-white/10"
                : "text-[#14532d] hover:bg-[#14532d]/10",
            )}
          >
            <span>{currentNumber}</span>
            {collapsed ? (
              <ChevronUp className="h-3 w-3" />
            ) : (
              <ChevronDown className="h-3 w-3" />
            )}
          </button>

          <button
            type="button"
            disabled={isLast}
            onClick={() => jumpTo(activeIndex + 1)}
            aria-label="Next section"
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-[#ef4444]",
              isLast
                ? "opacity-30 cursor-not-allowed"
                : onDarkBg
                  ? "hover:bg-white/10 text-[#4ade80]"
                  : "hover:bg-[#14532d]/10 text-[#14532d]",
            )}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </nav>

      {/* Mobile Compact Unobtrusive Dock */}
      <div className="lg:hidden fixed bottom-3 right-3 z-40 flex flex-col items-end gap-2">
        {mobileMenuOpen && (
          <div className="w-56 rounded-2xl border border-[#ef4444]/30 bg-[#04120c]/96 p-2 shadow-2xl backdrop-blur-xl">
            <div className="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-widest text-emerald-200/60">
              Jump to Section
            </div>
            <div className="flex flex-col gap-0.5">
              {sections.map((section, idx) => (
                <button
                  key={section.id}
                  type="button"
                  onClick={() => jumpTo(idx)}
                  className={cn(
                    "flex items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs font-medium transition-colors",
                    idx === activeIndex
                      ? "bg-[#dc2626]/22 text-white"
                      : "text-emerald-100/80 hover:bg-white/5",
                  )}
                >
                  <span>{section.label}</span>
                  <span className="font-mono-tech text-[10px] text-[#f3c96c]">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center gap-1 rounded-full border border-[#ef4444]/35 bg-[#04120c]/94 px-2 py-1.5 text-emerald-50 shadow-2xl backdrop-blur-xl">
          <button
            type="button"
            disabled={isFirst}
            onClick={() => jumpTo(activeIndex - 1)}
            aria-label="Previous section"
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full",
              isFirst ? "opacity-30" : "text-[#f87171] active:bg-white/10",
            )}
          >
            <ArrowUp className="h-3.5 w-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium text-white"
          >
            <span className="font-mono-tech text-[#ffdd76]">{currentNumber}</span>
            <span className="max-w-[96px] truncate text-[11px] text-emerald-100">
              {currentSection?.label}
            </span>
            <ChevronUp
              className={cn(
                "h-3 w-3 text-[#4ade80] transition-transform",
                mobileMenuOpen && "rotate-180",
              )}
            />
          </button>

          <button
            type="button"
            disabled={isLast}
            onClick={() => jumpTo(activeIndex + 1)}
            aria-label="Next section"
            className={cn(
              "flex h-7 w-7 items-center justify-center rounded-full",
              isLast ? "opacity-30" : "text-[#4ade80] active:bg-white/10",
            )}
          >
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </>
  );
}
