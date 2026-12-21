import React, { useCallback, useRef } from "react";
import { cn } from "@/lib/utils";

type GlowTone = "crimson" | "cyan" | "gold" | "emerald" | "royal";

const GLOW_TONE_VARS: Record<GlowTone, { primary: string; secondary: string }> = {
  crimson: { primary: "239, 68, 68", secondary: "243, 201, 108" },
  cyan: { primary: "239, 68, 68", secondary: "243, 201, 108" },
  gold: { primary: "243, 201, 108", secondary: "239, 68, 68" },
  emerald: { primary: "52, 211, 153", secondary: "243, 201, 108" },
  royal: { primary: "34, 197, 94", secondary: "239, 68, 68" },
};

interface GlowCardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: GlowTone;
  children: React.ReactNode;
}

export function GlowCard({
  tone = "crimson",
  className,
  style,
  onPointerMove,
  children,
  ...props
}: GlowCardProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<HTMLDivElement>) => {
      const el = cardRef.current;
      if (el && e.pointerType !== "touch") {
        const rect = el.getBoundingClientRect();
        el.style.setProperty("--mx", `${e.clientX - rect.left}px`);
        el.style.setProperty("--my", `${e.clientY - rect.top}px`);
      }
      onPointerMove?.(e);
    },
    [onPointerMove],
  );

  const vars = GLOW_TONE_VARS[tone];

  return (
    <div
      ref={cardRef}
      onPointerMove={handlePointerMove}
      style={
        {
          ...style,
          "--glow-rgb": vars.primary,
          "--glow-secondary-rgb": vars.secondary,
        } as React.CSSProperties
      }
      className={cn("dreams-glow-card", className)}
      {...props}
    >
      {children}
    </div>
  );
}
