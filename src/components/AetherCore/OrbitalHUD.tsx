"use client";

import React, { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { OrbState } from "@/app/page";

interface OrbitalHUDProps {
  state: OrbState;
  isParticlesDisabled?: boolean;
}

export function OrbitalHUD({ state, isParticlesDisabled }: OrbitalHUDProps) {
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const interval = setInterval(() => {
      setCoords({
        x: Math.random() * 1000,
        y: Math.random() * 1000
      });
    }, 100);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative flex items-center justify-center w-[600px] h-[600px]">
      {/* HUD Data Labels */}
      <div className="absolute inset-0 pointer-events-none">
        {[0, 120, 240].map((rot) => (
          <div 
            key={rot}
            className="absolute text-[8px] font-code text-primary/40 tracking-[0.3em] whitespace-nowrap"
            style={{ 
              transform: `rotate(${rot}deg) translateY(-280px)`,
              left: '50%',
              marginLeft: '-50px'
            }}
          >
            N_COORD_{coords.x.toFixed(0)}_{coords.y.toFixed(0)}
          </div>
        ))}
      </div>

      {/* Atomic Structure Rings */}
      <div className={cn(
        "absolute w-[450px] h-[180px] border border-primary/20 rounded-[100%] transition-transform duration-1000",
        state === "processing" ? "animate-[spin_2s_linear_infinite]" : "animate-[spin_10s_linear_infinite]"
      )} style={{ transform: 'rotateX(60deg) rotateY(20deg)' }} />
      
      <div className={cn(
        "absolute w-[450px] h-[180px] border border-secondary/20 rounded-[100%] animate-[spin_12s_linear_infinite_reverse]",
      )} style={{ transform: 'rotateX(60deg) rotateY(-20deg)' }} />

      {/* Central Atomic Core */}
      <div className={cn(
        "relative w-56 h-56 flex items-center justify-center transition-all duration-500",
        state === "listening" && "scale-110",
        state === "processing" && "scale-125"
      )}>
        {/* Particle Cloud - Defer render until mounted to avoid Math.random() hydration issues */}
        {!isParticlesDisabled && mounted && (
          <div className="absolute inset-0">
             {[...Array(12)].map((_, i) => (
               <div 
                 key={i}
                 className={cn(
                   "absolute size-1.5 rounded-full blur-[1px]",
                   state === 'listening' ? "bg-red-500" : "bg-primary"
                 )}
                 style={{
                   left: '50%',
                   top: '50%',
                   transform: `rotate(${i * 30}deg) translateY(-100px)`,
                   opacity: 0.6,
                   animation: `orbit-${i % 2 === 0 ? 'cw' : 'ccw'} ${3 + Math.random() * 2}s linear infinite`
                 }}
               />
             ))}
          </div>
        )}

        <div className={cn(
          "absolute inset-0 rounded-full blur-3xl transition-colors duration-500 opacity-40",
          state === "listening" ? "bg-red-500" : "bg-primary"
        )} />

        {/* Neural Core Entity */}
        <div className={cn(
          "relative w-32 h-32 rounded-full border-2 border-primary/40 flex items-center justify-center glass-panel overflow-hidden",
          state === "listening" && "border-red-500"
        )}>
          <div className={cn(
            "w-16 h-16 rounded-full bg-primary/80 shadow-[0_0_40px_hsl(var(--primary))] transition-all",
            state === "processing" && "animate-ping scale-150",
            state === "listening" && "bg-red-500"
          )} />
          
          {/* Dynamic Frequency Lines */}
          {state !== "idle" && (
            <div className="absolute bottom-4 left-0 right-0 h-10 flex items-end justify-center gap-1.5 px-6">
              {[...Array(8)].map((_, i) => (
                <div 
                  key={i}
                  className="w-1 bg-white/60 animate-pulse rounded-full"
                  style={{ 
                    height: `${30 + Math.random() * 70}%`,
                    animationDelay: `${i * 0.1}s` 
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      <style jsx>{`
        @keyframes orbit-cw {
          from { transform: rotate(0deg) translateY(-100px); }
          to { transform: rotate(360deg) translateY(-100px); }
        }
        @keyframes orbit-ccw {
          from { transform: rotate(0deg) translateY(-100px); }
          to { transform: rotate(-360deg) translateY(-100px); }
        }
      `}</style>

      <div className="absolute bottom-0 text-center font-code text-[10px] uppercase tracking-[0.5em] text-muted-foreground">
        NÚCLEO NEURAL: {state === 'idle' ? 'EN ESPERA' : state === 'listening' ? 'ESCUCHANDO' : 'PROCESANDO'} <br />
        <span className="text-secondary opacity-50 mt-2 block">PROTOCOLO: ALTERCORE_v6</span>
      </div>
    </div>
  );
}
