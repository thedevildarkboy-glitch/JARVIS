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

  // Simulación de nube de partículas densa y esférica
  const particles = useMemo(() => {
    if (!mounted) return [];
    return [...Array(140)].map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * 180; // Distribución circular uniforme
      return {
        id: i,
        x: Math.cos(angle) * radius,
        y: Math.sin(angle) * radius,
        size: Math.random() * 2 + 1,
        delay: Math.random() * -20,
        duration: 15 + Math.random() * 15,
        opacity: 0.1 + Math.random() * 0.4,
      };
    });
  }, [mounted]);

  return (
    <div className="relative flex flex-col items-center justify-center w-[750px] h-[550px] animate-in fade-in zoom-in duration-1000">
      
      {/* HUD TECHNICAL TEXT LATERAL */}
      <div className="absolute left-4 flex flex-col gap-1 items-start font-code text-[8px] tracking-[0.3em] text-primary/30 uppercase vertical-text select-none">
        <span className="rotate-180" style={{ writingMode: 'vertical-rl' }}>SINGULARITY_CORE // V6.5</span>
        <span className="rotate-180" style={{ writingMode: 'vertical-rl' }}>ENERGY_FLUX // NOMINAL</span>
      </div>

      <div className="absolute right-4 flex flex-col gap-1 items-end font-code text-[8px] tracking-[0.3em] text-primary/30 uppercase vertical-text select-none">
        <span style={{ writingMode: 'vertical-rl' }}>NEURAL_MAP // SYNC</span>
        <span style={{ writingMode: 'vertical-rl' }}>VECTOR_ANALYSIS // ACTV</span>
      </div>

      {/* CONTENEDOR CENTRAL DEL ORBE */}
      <div className={cn(
        "relative w-[500px] h-[500px] flex items-center justify-center transition-all duration-1000 ease-in-out",
        state === 'listening' ? "scale-110" : "scale-100",
        state === 'processing' && "rotate-90"
      )}>
        {/* ATMÓSFERA EXTERIOR */}
        <div className="absolute w-[450px] h-[450px] rounded-full bg-primary/5 blur-[120px] animate-pulse" />
        
        {/* NUBE DE PARTÍCULAS CUÁNTICAS */}
        <div className={cn(
          "absolute w-full h-full flex items-center justify-center transition-all duration-1000",
          state === 'processing' ? "rotate-[180deg] scale-110" : "rotate-0"
        )}>
          {mounted && !isParticlesDisabled && particles.map((p) => (
            <div 
              key={p.id}
              className={cn(
                "absolute rounded-full transition-colors duration-500",
                state === 'listening' ? "bg-red-500 shadow-[0_0_5px_red]" : "bg-primary"
              )}
              style={{
                width: `${p.size}px`,
                height: `${p.size}px`,
                left: `calc(50% + ${p.x}px)`,
                top: `calc(50% + ${p.y}px)`,
                opacity: p.opacity,
                animation: `float-${p.id % 2 === 0 ? 'cw' : 'ccw'} ${state === 'processing' ? p.duration / 5 : p.duration}s linear infinite`,
                animationDelay: `${p.delay}s`,
              }}
            />
          ))}
        </div>

        {/* ESTRUCTURA DEL NÚCLEO (Multi-anillos y Transformación) */}
        <div className="relative flex items-center justify-center">
          
          {/* Anillo Orbital 1 (Más externo) */}
          <div className={cn(
            "absolute w-64 h-64 border border-primary/20 transition-all duration-1000 ease-in-out",
            state === 'processing' ? "rounded-[20%] border-primary/40 rotate-[135deg]" : "rounded-full rotate-0",
            "animate-[spin_20s_linear_infinite]"
          )} />

          {/* Anillo Orbital 2 (Intermedio) */}
          <div className={cn(
            "absolute w-56 h-56 border-2 border-primary/30 transition-all duration-1000 ease-in-out",
            state === 'processing' ? "rounded-[15%] border-primary/50 -rotate-[45deg]" : "rounded-full rotate-0",
            "animate-[spin_15s_linear_infinite_reverse]"
          )} />

          {/* Anillo de Neón Principal */}
          <div className={cn(
            "relative w-48 h-48 border-[3px] shadow-[0_0_30px_hsla(var(--primary),0.6),inset_0_0_20px_hsla(var(--primary),0.3)] transition-all duration-700 ease-in-out",
            state === 'processing' ? "rounded-2xl rotate-45 border-primary" : "rounded-full rotate-0 border-primary/60",
            state === 'listening' && "border-red-500 shadow-[0_0_50px_red,inset_0_0_30px_red]"
          )} />
          
          {/* Singularidad Central (La que cambia a Cuadrado/Rectángulo) */}
          <div className={cn(
            "absolute bg-[#050308] shadow-[inset_0_0_40px_black] transition-all duration-700 ease-in-out flex items-center justify-center overflow-hidden",
            state === 'processing' ? "w-44 h-44 rounded-xl border border-white/5" : "w-44 h-44 rounded-full"
          )}>
             {/* Micro-cuadrícula interna solo visible al procesar */}
             {state === 'processing' && (
               <div className="absolute inset-0 opacity-20 grid grid-cols-8 grid-rows-8">
                 {[...Array(64)].map((_, i) => (
                   <div key={i} className="border-[0.5px] border-primary/20 animate-pulse" style={{ animationDelay: `${i * 0.05}s` }} />
                 ))}
               </div>
             )}
          </div>
          
          {/* Estrella de Energía Interna */}
          <div className={cn(
            "absolute rounded-full bg-white transition-all duration-500",
            state === 'processing' ? "w-4 h-4 shadow-[0_0_30px_4px_white,0_0_60px_15px_hsla(var(--primary),0.8)]" : "w-2 h-2 shadow-[0_0_20px_2px_white,0_0_40px_10px_hsla(var(--primary),0.6)]",
            state === 'listening' && "shadow-[0_0_20px_2px_white,0_0_40px_10px_red] bg-red-100",
            "animate-pulse"
          )} />
        </div>
      </div>

      {/* VISUALIZADOR DE ONDAS */}
      <div className="mt-8 flex items-end gap-1.5 h-12">
        {[...Array(40)].map((_, i) => (
          <div 
            key={i}
            className={cn(
              "w-0.5 rounded-full transition-colors duration-300",
              state === 'listening' ? "bg-red-500" : "bg-primary/40"
            )}
            style={{
              height: `${10 + Math.random() * 90}%`,
              animation: state !== 'idle' ? `wave 0.3s ease-in-out infinite alternate` : 'none',
              animationDelay: `${i * 0.02}s`
            }}
          />
        ))}
      </div>

      {/* ETIQUETA DE ESTADO */}
      <div className={cn(
        "mt-8 font-code text-[10px] tracking-[1.5em] transition-all duration-500 select-none",
        state === 'listening' ? "text-red-500 animate-pulse" : "text-primary/60"
      )}>
        {state === 'idle' ? 'ESTADO_IDLE' : state === 'listening' ? 'CAPTURA_NEURAL' : 'NÚCLEO_ACTIVO'}
      </div>

      <style jsx>{`
        @keyframes float-cw {
          from { transform: rotate(0deg) translate(25px) rotate(0deg); }
          to { transform: rotate(360deg) translate(25px) rotate(-360deg); }
        }
        @keyframes float-ccw {
          from { transform: rotate(360deg) translate(-25px) rotate(-360deg); }
          to { transform: rotate(0deg) translate(-25px) rotate(0deg); }
        }
        @keyframes wave {
          from { height: 20%; opacity: 0.2; }
          to { height: 100%; opacity: 1; }
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}
