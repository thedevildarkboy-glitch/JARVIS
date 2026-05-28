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

  // Simulating the dense particle cloud from the reference
  const particles = useMemo(() => {
    if (!mounted) return [];
    return [...Array(120)].map((_, i) => ({
      id: i,
      x: (Math.random() - 0.5) * 200,
      y: (Math.random() - 0.5) * 200,
      size: Math.random() * 2 + 1,
      delay: Math.random() * -20,
      duration: 10 + Math.random() * 20,
      opacity: 0.1 + Math.random() * 0.5,
    }));
  }, [mounted]);

  return (
    <div className="relative flex flex-col items-center justify-center w-[700px] h-[500px]">
      
      {/* HUD TECHNICAL TEXT LEFT */}
      <div className="absolute left-0 flex flex-col gap-1 items-start font-code text-[8px] tracking-[0.3em] text-primary/40 uppercase vertical-text">
        <span className="rotate-180" style={{ writingMode: 'vertical-rl' }}>SINGULARITY_CORE // ACTIVE</span>
        <span className="rotate-180" style={{ writingMode: 'vertical-rl' }}>ENERGY_FLUX // STABLE</span>
      </div>

      {/* HUD TECHNICAL TEXT RIGHT */}
      <div className="absolute right-0 flex flex-col gap-1 items-end font-code text-[8px] tracking-[0.3em] text-primary/40 uppercase vertical-text">
        <span style={{ writingMode: 'vertical-rl' }}>QUANTUM_OSCILLATOR // 99.9%</span>
        <span style={{ writingMode: 'vertical-rl' }}>NEURAL_MAP // SYNCHRONIZED</span>
      </div>

      {/* CENTRAL SINGULARITY DESIGN */}
      <div className={cn(
        "relative w-[450px] h-[450px] flex items-center justify-center transition-all duration-700",
        state === 'listening' ? "scale-110" : "scale-100"
      )}>
        {/* OUTER ATMOSPHERE AURA */}
        <div className="absolute w-80 h-80 rounded-full bg-primary/5 blur-[100px] animate-pulse" />
        
        {/* SWIRLING PARTICLE CLOUD */}
        <div className={cn(
          "absolute w-full h-full flex items-center justify-center transition-all duration-1000",
          state === 'processing' ? "rotate-[360deg] scale-105" : "rotate-0"
        )}>
          {mounted && !isParticlesDisabled && particles.map((p) => (
            <div 
              key={p.id}
              className={cn(
                "absolute rounded-full bg-primary/40 blur-[0.5px]",
                state === 'listening' ? "bg-red-400" : "bg-primary"
              )}
              style={{
                width: `${p.size}px`,
                height: `${p.size}px`,
                left: `calc(50% + ${p.x}px)`,
                top: `calc(50% + ${p.y}px)`,
                opacity: p.opacity,
                animation: `float-${p.id % 2 === 0 ? 'cw' : 'ccw'} ${state === 'processing' ? p.duration / 4 : p.duration}s linear infinite`,
                animationDelay: `${p.delay}s`,
              }}
            />
          ))}
        </div>

        {/* NEON CORE RINGS (Singularity look) */}
        <div className="relative flex items-center justify-center">
          {/* Main Neon Ring */}
          <div className={cn(
            "w-48 h-48 rounded-full border-[3px] border-primary/60 shadow-[0_0_30px_hsla(var(--primary),0.8),inset_0_0_20px_hsla(var(--primary),0.4)] transition-all duration-500",
            state === 'listening' && "border-red-500 shadow-[0_0_50px_red,inset_0_0_30px_red]"
          )} />
          
          {/* Inner Dark Singularity */}
          <div className="absolute w-44 h-44 rounded-full bg-[#050308] shadow-[inset_0_0_30px_black]" />
          
          {/* Internal Glow Star */}
          <div className={cn(
            "absolute w-2 h-2 rounded-full bg-white shadow-[0_0_20px_2px_white,0_0_40px_10px_hsla(var(--primary),0.6)] animate-pulse",
            state === 'listening' && "shadow-[0_0_20px_2px_white,0_0_40px_10px_red]"
          )} />
        </div>
      </div>

      {/* WAVE VISUALIZER */}
      <div className="mt-12 flex items-end gap-1.5 h-10">
        {[...Array(32)].map((_, i) => (
          <div 
            key={i}
            className="w-0.5 bg-primary/40 rounded-full"
            style={{
              height: `${Math.random() * 100}%`,
              animation: state !== 'idle' ? `wave 0.4s ease-in-out infinite alternate` : 'none',
              animationDelay: `${i * 0.03}s`
            }}
          />
        ))}
      </div>

      {/* STATE INDICATOR */}
      <div className="mt-6 font-code text-[10px] tracking-[1.2em] text-primary/60 uppercase">
        {state === 'idle' ? 'STANDBY' : state === 'listening' ? 'CAPTURA_NEURAL' : 'ANALIZANDO_VECTORES'}
      </div>

      <style jsx>{`
        @keyframes float-cw {
          from { transform: rotate(0deg) translate(20px) rotate(0deg); }
          to { transform: rotate(360deg) translate(20px) rotate(-360deg); }
        }
        @keyframes float-ccw {
          from { transform: rotate(360deg) translate(-20px) rotate(-360deg); }
          to { transform: rotate(0deg) translate(-20px) rotate(0deg); }
        }
        @keyframes wave {
          from { height: 15%; opacity: 0.3; }
          to { height: 100%; opacity: 1; }
        }
      `}</style>
    </div>
  );
}
