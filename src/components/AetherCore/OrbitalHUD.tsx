"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { OrbState } from "@/app/page";

interface OrbitalHUDProps {
  state: OrbState;
}

export function OrbitalHUD({ state }: OrbitalHUDProps) {
  const [coords, setCoords] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const interval = setInterval(() => {
      setCoords({
        x: Math.random() * 1000,
        y: Math.random() * 1000
      });
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative flex items-center justify-center w-[500px] h-[500px]">
      {/* Dynamic Technical Coords */}
      <div className="absolute inset-0 pointer-events-none">
        {[0, 90, 180, 270].map((rot) => (
          <div 
            key={rot}
            className="absolute text-[8px] font-code text-primary/30 tracking-widest whitespace-nowrap"
            style={{ 
              transform: `rotate(${rot}deg) translateY(-240px)`,
              left: '50%',
              marginLeft: '-40px'
            }}
          >
            LOC_DATA_{coords.x.toFixed(0)}_{coords.y.toFixed(0)}
          </div>
        ))}
      </div>

      {/* Outer Rings */}
      <div className={cn(
        "absolute inset-0 border border-primary/10 rounded-full transition-transform duration-1000",
        state === "processing" ? "animate-spin" : "animate-[spin_20s_linear_infinite]"
      )} />
      
      <div className={cn(
        "absolute inset-10 border border-secondary/10 rounded-full",
        state === "processing" ? "animate-[spin_2s_linear_infinite]" : "animate-[spin_30s_linear_infinite_reverse]"
      )} />

      {/* THE ORB */}
      <div className={cn(
        "relative w-40 h-40 flex items-center justify-center transition-all duration-500",
        state === "idle" && "orb-breathing",
        state === "listening" && "orb-listening scale-110",
        state === "processing" && "scale-125"
      )}>
        {/* Glow Layers */}
        <div className={cn(
          "absolute inset-0 rounded-full blur-3xl transition-colors duration-500",
          state === "listening" ? "bg-red-500/40" : "bg-primary/30"
        )} />

        {/* Neural Core */}
        <div className={cn(
          "relative w-24 h-24 rounded-full border-2 border-primary/50 flex items-center justify-center glass-panel overflow-hidden",
          state === "listening" && "border-red-500"
        )}>
          {/* Inner Particles (CSS Simulation) */}
          <div className={cn(
            "w-12 h-12 rounded-full bg-primary shadow-[0_0_30px_hsl(var(--primary))] transition-all",
            state === "processing" && "animate-ping",
            state === "listening" && "bg-red-500"
          )} />
          
          {/* Waveform Lines */}
          {state !== "idle" && (
            <div className="absolute inset-0 flex items-center justify-center gap-1">
              {[...Array(6)].map((_, i) => (
                <div 
                  key={i}
                  className="w-1 bg-white/40 animate-pulse"
                  style={{ 
                    height: `${20 + Math.random() * 60}%`,
                    animationDelay: `${i * 0.1}s` 
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* HUD Info Labels */}
      <div className="absolute bottom-0 text-center font-code text-[9px] uppercase tracking-[0.5em] text-muted-foreground">
        NEURAL LINK: {state.toUpperCase()} <br />
        <span className="text-secondary opacity-50 mt-2 block">ENCRYPTION: AES-512-RSA</span>
      </div>
    </div>
  );
}
