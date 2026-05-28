"use client";

import React, { useEffect, useState, useMemo } from "react";
import { cn } from "@/lib/utils";
import { OrbState } from "@/app/page";

interface OrbitalHUDProps {
  state: OrbState;
  isParticlesDisabled?: boolean;
}

export function OrbitalHUD({ state, isParticlesDisabled }: OrbitalHUDProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const particles = useMemo(() => {
    if (!mounted) return [];
    return [...Array(24)].map((_, i) => ({
      id: i,
      orbit: Math.floor(i / 8), // 3 orbits
      delay: Math.random() * -10,
      duration: 3 + Math.random() * 4,
    }));
  }, [mounted]);

  return (
    <div className="relative flex flex-col items-center justify-center w-[700px] h-[500px]">
      
      {/* HUD TECHNICAL TEXT LEFT */}
      <div className="absolute left-0 flex flex-col gap-1 items-start font-code text-[8px] tracking-[0.3em] text-primary/40 uppercase vertical-text">
        <span className="rotate-180" style={{ writingMode: 'vertical-rl' }}>CORE_EFFICIENCY // 99.28%</span>
        <span className="rotate-180" style={{ writingMode: 'vertical-rl' }}>SYS_THERMAL // 41°C</span>
      </div>

      {/* HUD TECHNICAL TEXT RIGHT */}
      <div className="absolute right-0 flex flex-col gap-1 items-end font-code text-[8px] tracking-[0.3em] text-primary/40 uppercase vertical-text">
        <span style={{ writingMode: 'vertical-rl' }}>AUTOMATION_PIPELINES // IDLE</span>
        <span style={{ writingMode: 'vertical-rl' }}>NET_ENCRYPTION // AES-256</span>
      </div>

      {/* CENTRAL SINGULARITY */}
      <div className={cn(
        "relative w-[450px] h-[450px] flex items-center justify-center transition-all duration-700",
        state === 'listening' ? "scale-110" : "scale-100"
      )}>
        {/* ATMOSPHERE AURA */}
        <div className="absolute w-64 h-64 rounded-full bg-primary/20 blur-[80px] animate-pulse" />
        
        {/* ORBITS */}
        <div className="absolute w-[320px] h-[160px] orb-orbit rotate-[35deg]" />
        <div className="absolute w-[320px] h-[160px] orb-orbit rotate-[-35deg]" />
        <div className="absolute w-[340px] h-[120px] orb-orbit rotate-[90deg]" />

        {/* PARTICLES IN ORBITS */}
        {mounted && particles.map((p) => (
          <div 
            key={p.id}
            className={cn(
              "absolute size-1.5 rounded-full blur-[1px] bg-white shadow-[0_0_8px_white]",
              state === 'listening' ? "bg-red-400" : "bg-primary"
            )}
            style={{
              animation: `orbit-${p.orbit % 2 === 0 ? 'cw' : 'ccw'} ${state === 'processing' ? p.duration / 2 : p.duration}s linear infinite`,
              animationDelay: `${p.delay}s`,
              offsetPath: `ellipse(160px ${p.orbit === 2 ? '60px' : '80px'} at 50% 50%)`,
              transform: `rotate(${p.orbit === 0 ? '35deg' : p.orbit === 1 ? '-35deg' : '90deg'})`
            }}
          />
        ))}

        {/* CORE SPHERE */}
        <div className={cn(
          "relative w-28 h-28 rounded-full flex items-center justify-center transition-all duration-500",
          "bg-white shadow-[0_0_40px_rgba(255,255,255,0.8),_0_0_80px_hsla(var(--primary),0.6)]",
          state === 'listening' && "bg-red-500 shadow-[0_0_60px_red,0_0_100px_red]"
        )}>
          <div className="w-full h-full rounded-full animate-pulse opacity-50 bg-white blur-xl" />
        </div>
      </div>

      {/* WAVE VISUALIZER */}
      <div className="mt-8 flex items-end gap-1.5 h-8">
        {[...Array(24)].map((_, i) => (
          <div 
            key={i}
            className="w-0.5 bg-primary/40 rounded-full"
            style={{
              height: `${Math.random() * 100}%`,
              animation: state !== 'idle' ? `wave 0.5s ease-in-out infinite alternate` : 'none',
              animationDelay: `${i * 0.05}s`
            }}
          />
        ))}
      </div>

      {/* STATE INDICATOR */}
      <div className="mt-4 font-code text-[10px] tracking-[1em] text-primary/60 uppercase">
        {state === 'idle' ? 'STANDBY' : state === 'listening' ? 'CAPTURA' : 'PROCESANDO'}
      </div>

      <style jsx>{`
        @keyframes orbit-cw {
          from { offset-distance: 0%; }
          to { offset-distance: 100%; }
        }
        @keyframes orbit-ccw {
          from { offset-distance: 100%; }
          to { offset-distance: 0%; }
        }
        @keyframes wave {
          from { height: 10%; }
          to { height: 100%; }
        }
      `}</style>
    </div>
  );
}