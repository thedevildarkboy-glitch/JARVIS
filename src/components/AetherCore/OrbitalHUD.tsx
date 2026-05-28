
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

  // Chaotic Particle Cloud Generation
  const particles = useMemo(() => {
    if (isParticlesDisabled) return [];
    return [...Array(150)].map((_, i) => ({
      id: i,
      size: Math.random() * 2 + 1,
      x: (Math.random() - 0.5) * 300,
      y: (Math.random() - 0.5) * 300,
      opacity: Math.random() * 0.7 + 0.3,
      duration: Math.random() * 10 + 5,
      delay: Math.random() * -20,
    }));
  }, [isParticlesDisabled]);

  return (
    <div className="relative flex flex-col items-center justify-center w-[700px] h-[700px]">
      
      {/* 1. CAMPO DE FUERZA EXTERIOR (AURA) */}
      <div className="absolute w-[600px] h-[600px] rounded-full blur-[100px] bg-primary/10 transition-opacity duration-1000 opacity-60" 
           style={{ background: 'radial-gradient(circle, hsla(var(--primary), 0.2) 0%, transparent 70%)' }} />

      {/* 2. NUBE DE PARTÍCULAS (CUERPO CENTRAL) */}
      <div className={cn(
        "relative w-[400px] h-[400px] flex items-center justify-center transition-transform duration-700",
        state === 'listening' ? "scale-110" : "scale-100",
        state === 'processing' && "animate-pulse"
      )}>
        {mounted && !isParticlesDisabled && (
          <div className="absolute inset-0">
            {particles.map((p) => (
              <div 
                key={p.id}
                className="absolute rounded-full bg-primary/80 blur-[0.5px]"
                style={{
                  width: p.size,
                  height: p.size,
                  left: `calc(50% + ${p.x}px)`,
                  top: `calc(50% + ${p.y}px)`,
                  opacity: p.opacity,
                  animation: `float-chaos ${state === 'processing' ? p.duration / 3 : p.duration}s linear infinite`,
                  animationDelay: `${p.delay}s`
                }}
              />
            ))}
          </div>
        )}

        {/* 3. NÚCLEO DE SINGULARIDAD (CENTRO) */}
        <div className={cn(
          "relative w-24 h-24 rounded-full flex items-center justify-center",
          "bg-white shadow-[0_0_80px_hsla(var(--primary),0.8),_0_0_120px_white]",
          state === 'listening' && "bg-red-500 shadow-[0_0_80px_red]",
          state === 'processing' && "animate-ping"
        )}>
          <div className="w-full h-full rounded-full animate-pulse opacity-50 bg-white blur-xl" />
        </div>
      </div>

      {/* TEXTO TÉCNICO CERCANO */}
      <div className="absolute top-0 flex flex-col items-center gap-1 w-full">
        <div className="flex items-center gap-2 text-primary font-headline font-bold text-xs tracking-[0.5em] uppercase">
          <div className="size-2 rounded-full bg-primary animate-pulse shadow-[0_0_10px_hsl(var(--primary))]" />
          • A.A.A.A.E.E. – ABST & AUTHOR VOST SCROLLERENT SYSTEM
        </div>
        <div className="text-[8px] text-muted-foreground/40 font-code tracking-[0.3em] uppercase">
          REEPTIVE · WHILE GMG OBF BOMOHED IN 2 DOVIIS
        </div>
      </div>

      <div className="mt-20 flex flex-col items-center gap-2">
         <div className="text-secondary font-code text-[10px] tracking-[0.8em] uppercase opacity-60">
           NÚCLEO NEURAL: {state === 'idle' ? 'STANDBY' : state === 'listening' ? 'CAPTURA_VOZ' : 'PROCESANDO_DATA'}
         </div>
         <div className="w-32 h-px bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      </div>

      <style jsx>{`
        @keyframes float-chaos {
          0% { transform: translate(0, 0); }
          25% { transform: translate(15px, -15px); }
          50% { transform: translate(-10px, 25px); }
          75% { transform: translate(-20px, -10px); }
          100% { transform: translate(0, 0); }
        }
      `}</style>
    </div>
  );
}
