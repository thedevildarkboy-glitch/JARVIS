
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

  // Generación de nube de partículas circular orgánica
  const particles = useMemo(() => {
    if (typeof window === 'undefined' || isParticlesDisabled) return [];
    
    return [...Array(180)].map((_, i) => {
      // Usamos coordenadas polares para asegurar una distribución circular
      const angle = Math.random() * Math.PI * 2;
      const maxRadius = 180;
      // Distribución cuadrática para concentrar más partículas en el centro
      const radius = Math.sqrt(Math.random()) * maxRadius;
      
      return {
        id: i,
        size: Math.random() * 2 + 0.5,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        opacity: Math.random() * 0.6 + 0.2,
        duration: Math.random() * 8 + 4,
        delay: Math.random() * -20,
      };
    });
  }, [isParticlesDisabled]);

  return (
    <div className="relative flex flex-col items-center justify-center w-[600px] h-[600px]">
      
      {/* 1. CAMPO DE FUERZA EXTERIOR (AURA RADIAL) */}
      <div className={cn(
        "absolute w-[500px] h-[500px] rounded-full blur-[120px] transition-all duration-1000",
        state === 'listening' ? "bg-red-500/20" : "bg-primary/15"
      )} 
      style={{ background: 'radial-gradient(circle, hsla(var(--primary), 0.25) 0%, transparent 75%)' }} />

      {/* 2. NUBE DE PARTÍCULAS (CUERPO ESFÉRICO) */}
      <div className={cn(
        "relative w-[400px] h-[400px] flex items-center justify-center transition-transform duration-700",
        state === 'listening' ? "scale-110" : "scale-100",
        state === 'processing' && "animate-pulse"
      )}>
        {mounted && !isParticlesDisabled && (
          <div className="absolute inset-0 rounded-full overflow-hidden">
            {particles.map((p) => (
              <div 
                key={p.id}
                className={cn(
                  "absolute rounded-full blur-[0.5px] transition-colors duration-500",
                  state === 'listening' ? "bg-red-400" : "bg-primary"
                )}
                style={{
                  width: p.size,
                  height: p.size,
                  left: `calc(50% + ${p.x}px)`,
                  top: `calc(50% + ${p.y}px)`,
                  opacity: p.opacity,
                  animation: `float-organic ${state === 'processing' ? p.duration / 3 : p.duration}s ease-in-out infinite`,
                  animationDelay: `${p.delay}s`
                }}
              />
            ))}
          </div>
        )}

        {/* 3. NÚCLEO DE SINGULARIDAD (CENTRO) */}
        <div className={cn(
          "relative w-20 h-20 rounded-full flex items-center justify-center transition-all duration-500",
          "bg-white shadow-[0_0_60px_hsla(var(--primary),0.8),_0_0_100px_white]",
          state === 'listening' && "bg-red-500 shadow-[0_0_80px_red,0_0_120px_red]",
          state === 'processing' && "animate-ping opacity-80"
        )}>
          <div className="w-full h-full rounded-full animate-pulse opacity-40 bg-white blur-xl" />
        </div>
      </div>

      {/* INDICADOR DE ESTADO INFERIOR */}
      <div className="mt-24 flex flex-col items-center gap-3">
         <div className={cn(
           "font-code text-[10px] tracking-[0.8em] uppercase transition-colors duration-500",
           state === 'listening' ? "text-red-500" : "text-secondary/60"
         )}>
           {state === 'idle' ? 'STANDBY' : state === 'listening' ? 'CAPTURA_ACTIVA' : 'PROCESANDO_NÚCLEO'}
         </div>
         <div className={cn(
           "w-48 h-px bg-gradient-to-r from-transparent to-transparent transition-all duration-500",
           state === 'listening' ? "via-red-500/50" : "via-primary/30"
         )} />
      </div>

      <style jsx>{`
        @keyframes float-organic {
          0%, 100% { transform: translate(0, 0) scale(1); }
          33% { transform: translate(12px, -8px) scale(1.2); }
          66% { transform: translate(-8px, 12px) scale(0.8); }
        }
      `}</style>
    </div>
  );
}
