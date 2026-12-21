import React, { useMemo } from "react";
import type { AmbientEffectId } from "@shared/catalog";

interface AmbientParticlesProps {
  effect: AmbientEffectId;
  density?: "subtle" | "full";
}

interface ParticleSpec {
  id: number;
  left: string;
  top: string;
  size: number;
  delay: string;
  duration: string;
  color: string;
  opacity: number;
}

function seededRandom(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function AmbientParticles({
  effect,
  density = "subtle",
}: AmbientParticlesProps) {
  const count = density === "full" ? 26 : 14;

  const particles = useMemo<ParticleSpec[]>(() => {
    if (effect === "none") return [];
    const confettiPalette = ["#dc2626", "#22c55e", "#f3c96c", "#ef4444", "#ffffff"];

    return Array.from({ length: count }, (_, idx) => {
      const r1 = seededRandom(idx + 11);
      const r2 = seededRandom(idx + 47);
      const r3 = seededRandom(idx + 89);
      const r4 = seededRandom(idx + 131);

      if (effect === "snowfall") {
        return {
          id: idx,
          left: `${Math.round(r1 * 98)}%`,
          top: `${Math.round(-10 - r2 * 25)}%`,
          size: 3 + Math.round(r3 * 5),
          delay: `${(r4 * 8).toFixed(2)}s`,
          duration: `${(7 + r3 * 6).toFixed(2)}s`,
          color: "rgba(255, 255, 255, 0.9)",
          opacity: 0.45 + r2 * 0.45,
        };
      }

      if (effect === "gold-sparkles") {
        return {
          id: idx,
          left: `${Math.round(4 + r1 * 92)}%`,
          top: `${Math.round(6 + r2 * 88)}%`,
          size: 4 + Math.round(r3 * 6),
          delay: `${(r4 * 4.5).toFixed(2)}s`,
          duration: `${(2.8 + r3 * 3.2).toFixed(2)}s`,
          color: idx % 3 === 0 ? "#ef4444" : idx % 3 === 1 ? "#ffdd76" : "#4ade80",
          opacity: 0.55 + r2 * 0.4,
        };
      }

      if (effect === "confetti") {
        return {
          id: idx,
          left: `${Math.round(2 + r1 * 96)}%`,
          top: `${Math.round(-12 - r2 * 20)}%`,
          size: 6 + Math.round(r3 * 5),
          delay: `${(r4 * 6.5).toFixed(2)}s`,
          duration: `${(5.5 + r3 * 4.5).toFixed(2)}s`,
          color: confettiPalette[idx % confettiPalette.length],
          opacity: 0.85,
        };
      }

      // soft-bokeh
      return {
        id: idx,
        left: `${Math.round(r1 * 90)}%`,
        top: `${Math.round(r2 * 88)}%`,
        size: 32 + Math.round(r3 * 64),
        delay: `${(r4 * 5).toFixed(2)}s`,
        duration: `${(5 + r3 * 4.5).toFixed(2)}s`,
        color:
          idx % 2 === 0
            ? "rgba(243, 201, 108, 0.24)"
            : "rgba(220, 38, 38, 0.2)",
        opacity: 0.5,
      };
    });
  }, [effect, count]);

  if (effect === "none" || particles.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden z-[2]"
    >
      {particles.map((p) => {
        if (effect === "snowfall") {
          return (
            <span
              key={p.id}
              className="ambient-particle absolute rounded-full"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                backgroundColor: p.color,
                opacity: p.opacity,
                boxShadow: "0 0 8px rgba(255,255,255,0.65)",
                animation: `snowfallDrift ${p.duration} linear ${p.delay} infinite`,
              }}
            />
          );
        }

        if (effect === "gold-sparkles") {
          return (
            <span
              key={p.id}
              className="ambient-particle absolute"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                background: p.color,
                clipPath:
                  "polygon(50% 0%, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0% 50%, 38% 38%)",
                filter: `drop-shadow(0 0 6px ${p.color})`,
                animation: `sparkleFloat ${p.duration} ease-in-out ${p.delay} infinite`,
              }}
            />
          );
        }

        if (effect === "confetti") {
          return (
            <span
              key={p.id}
              className="ambient-particle absolute rounded-[2px]"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${Math.max(4, Math.round(p.size * 0.52))}px`,
                backgroundColor: p.color,
                opacity: p.opacity,
                animation: `confettiFall ${p.duration} linear ${p.delay} infinite`,
              }}
            />
          );
        }

        return (
          <span
            key={p.id}
            className="ambient-particle absolute rounded-full blur-xl"
            style={{
              left: p.left,
              top: p.top,
              width: `${p.size}px`,
              height: `${p.size}px`,
              background: p.color,
              animation: `bokehPulse ${p.duration} ease-in-out ${p.delay} infinite`,
            }}
          />
        );
      })}
    </div>
  );
}
