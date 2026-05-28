"use client";

import React, { useEffect, useState, useMemo, useRef } from "react";
import { cn } from "@/lib/utils";
import { OrbState } from "@/app/page";

interface OrbitalHUDProps {
  state: OrbState;
  isParticlesDisabled?: boolean;
  audioElement: HTMLAudioElement | null;
  themeColor?: string;
}

export function OrbitalHUD({ state, isParticlesDisabled, audioElement, themeColor = 'rgba(168, 85, 247, 0.85)' }: OrbitalHUDProps) {
  const [mounted, setMounted] = useState(false);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Lógica del Visualizador de Audio Integrado
  useEffect(() => {
    if (!audioElement || !canvasRef.current || !mounted) return;

    if (!audioContextRef.current) {
      const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256;
      
      try {
        sourceRef.current = audioContextRef.current.createMediaElementSource(audioElement);
        sourceRef.current.connect(analyserRef.current);
        analyserRef.current.connect(audioContextRef.current.destination);
      } catch (e) {
        console.warn("Audio source connection handling...");
      }
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current!;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const dibujarOndaNeural = () => {
      animationRef.current = requestAnimationFrame(dibujarOndaNeural);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      let sumaFrecuencias = 0;
      for (let i = 0; i < bufferLength; i++) {
        sumaFrecuencias += dataArray[i];
      }
      const volumenPromedio = sumaFrecuencias / bufferLength;
      
      const isSpeaking = state === 'processing' || volumenPromedio > 5;
      const radioBase = isSpeaking ? 30 + (volumenPromedio * 0.25) : 25;

      // Resplandor central
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radioBase * 1.5);
      gradient.addColorStop(0, themeColor.replace('0.85', '0.15'));
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radioBase * 1.5, 0, Math.PI * 2);
      ctx.fill();

      // Ondas de frecuencia reales
      ctx.beginPath();
      for (let i = 0; i < bufferLength; i++) {
        const valorFrecuencia = dataArray[i];
        const angulo = (i / bufferLength) * Math.PI * 2;
        
        const desplazamiento = isSpeaking ? (valorFrecuencia / 255) * 40 : 2;
        const x = centerX + Math.cos(angulo) * (radioBase + desplazamiento);
        const y = centerY + Math.sin(angulo) * (radioBase + desplazamiento);

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      ctx.strokeStyle = themeColor;
      ctx.lineWidth = 2.5;
      ctx.shadowBlur = isSpeaking ? 15 : 5;
      ctx.shadowColor = themeColor;
      ctx.stroke();

      // Núcleo táctico
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radioBase * 0.7, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.fill();
    };

    dibujarOndaNeural();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [audioElement, state, themeColor, mounted]);

  const particles = useMemo(() => {
    if (!mounted) return [];
    return [...Array(140)].map((_, i) => {
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.sqrt(Math.random()) * 180;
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

  if (!mounted) return null;

  return (
    <div className="relative flex flex-col items-center justify-center w-[750px] h-[550px] animate-in fade-in zoom-in duration-1000">
      
      {/* TEXTOS TÉCNICOS LATERALES */}
      <div className="absolute left-4 flex flex-col gap-1 items-start font-code text-[8px] tracking-[0.3em] text-primary/30 uppercase vertical-text select-none">
        <span className="rotate-180" style={{ writingMode: 'vertical-rl' }}>SINGULARITY_CORE // V6.5</span>
        <span className="rotate-180" style={{ writingMode: 'vertical-rl' }}>ENERGY_FLUX // NOMINAL</span>
      </div>

      <div className="absolute right-4 flex flex-col gap-1 items-end font-code text-[8px] tracking-[0.3em] text-primary/30 uppercase vertical-text select-none">
        <span style={{ writingMode: 'vertical-rl' }}>NEURAL_MAP // SYNC</span>
        <span style={{ writingMode: 'vertical-rl' }}>VECTOR_ANALYSIS // ACTV</span>
      </div>

      {/* CONTENEDOR DEL ORBE */}
      <div className={cn(
        "relative w-[500px] h-[500px] flex items-center justify-center transition-all duration-1000 ease-in-out",
        state === 'listening' ? "scale-110" : "scale-100",
        state === 'processing' && "rotate-90",
        state === 'listening' && "animate-listening-vibration"
      )}>
        {/* AURA EXTERIOR */}
        <div className={cn(
          "absolute w-[450px] h-[450px] rounded-full blur-[120px] transition-all duration-700",
          state === 'listening' ? "bg-red-500/20 scale-125" : "bg-primary/5 scale-100",
          "animate-pulse"
        )} />
        
        {/* NUBE DE PARTÍCULAS */}
        <div className={cn(
          "absolute w-full h-full flex items-center justify-center transition-all duration-1000",
          state === 'processing' ? "rotate-[180deg] scale-110" : "rotate-0"
        )}>
          {!isParticlesDisabled && particles.map((p) => (
            <div 
              key={p.id}
              className={cn(
                "absolute rounded-full transition-colors duration-500",
                state === 'listening' ? "bg-red-500 shadow-[0_0_8px_red]" : "bg-primary"
              )}
              style={{
                width: `${p.size}px`,
                height: `${p.size}px`,
                left: `calc(50% + ${p.x}px)`,
                top: `calc(50% + ${p.y}px)`,
                opacity: p.opacity,
                animationName: `float-${p.id % 2 === 0 ? 'cw' : 'ccw'}`,
                animationDuration: `${state === 'processing' ? p.duration / 5 : state === 'listening' ? p.duration / 2 : p.duration}s`,
                animationTimingFunction: 'linear',
                animationIterationCount: 'infinite',
                animationDelay: `${p.delay}s`,
              }}
            />
          ))}
        </div>

        {/* ESTRUCTURA GEOMÉTRICA CENTRAL */}
        <div className="relative flex items-center justify-center">
          {/* ANILLO EXTERIOR */}
          <div className={cn(
            "absolute w-64 h-64 border border-primary/20 transition-all duration-1000 ease-in-out",
            state === 'processing' ? "rounded-[20%] border-primary/40 rotate-[135deg]" : "rounded-full rotate-0",
            state === 'listening' ? "border-red-500/40 animate-listening-pulse" : "animate-[spin_20s_linear_infinite]"
          )} />

          {/* ANILLO INTERMEDIO */}
          <div className={cn(
            "absolute w-56 h-56 border-2 border-primary/30 transition-all duration-1000 ease-in-out",
            state === 'processing' ? "rounded-[15%] border-primary/50 -rotate-[45deg]" : "rounded-full rotate-0",
            state === 'listening' ? "border-red-500/60 animate-listening-pulse-reverse" : "animate-[spin_15s_linear_infinite_reverse]"
          )} />

          {/* ANILLO DE SINGULARIDAD */}
          <div className={cn(
            "relative w-48 h-48 border-[3px] shadow-[0_0_30px_hsla(var(--primary),0.6),inset_0_0_20px_hsla(var(--primary),0.3)] transition-all duration-700 ease-in-out",
            state === 'processing' ? "rounded-2xl rotate-45 border-primary" : "rounded-full rotate-0 border-primary/60",
            state === 'listening' && "border-red-500 shadow-[0_0_50px_red,inset_0_0_30px_red] animate-listening-ring-pulse"
          )} />
          
          {/* CORAZÓN DEL NÚCLEO CON VISUALIZADOR DE VOZ REAL */}
          <div className={cn(
            "absolute bg-[#050308] shadow-[inset_0_0_40px_black] transition-all duration-700 ease-in-out flex items-center justify-center overflow-hidden",
            state === 'processing' ? "w-44 h-44 rounded-xl border border-white/5" : "w-44 h-44 rounded-full",
            state === 'listening' && "border-red-500/20"
          )}>
             {/* CANVAS DE ONDAS NEURALES REALES */}
             <canvas 
                ref={canvasRef} 
                width={160} 
                height={160} 
                className="w-full h-full opacity-80"
             />

             {/* EFECTO DE MATRIZ EN PROCESAMIENTO */}
             {state === 'processing' && !audioElement && (
               <div className="absolute inset-0 opacity-20 grid grid-cols-8 grid-rows-8">
                 {[...Array(64)].map((_, i) => (
                   <div key={i} className="border-[0.5px] border-primary/20 animate-pulse" style={{ animationDelay: `${i * 0.05}s` }} />
                 ))}
               </div>
             )}
          </div>
          
          {/* PUNTO DE SINGULARIDAD CENTRAL */}
          <div className={cn(
            "absolute rounded-full bg-white transition-all duration-500",
            state === 'processing' ? "w-4 h-4 shadow-[0_0_30px_4px_white,0_0_60px_15px_hsla(var(--primary),0.8)]" : "w-2 h-2 shadow-[0_0_20px_2px_white,0_0_40px_10px_hsla(var(--primary),0.6)]",
            state === 'listening' && "shadow-[0_0_20px_2px_white,0_0_40px_10px_red] bg-red-100",
            "animate-pulse"
          )} />
        </div>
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
        @keyframes listening-vibration {
          0% { transform: scale(1.1) translate(0, 0); }
          25% { transform: scale(1.11) translate(1px, -1px); }
          50% { transform: scale(1.1) translate(-1px, 1px); }
          75% { transform: scale(1.11) translate(1px, 1px); }
          100% { transform: scale(1.1) translate(0, 0); }
        }
        @keyframes listening-pulse {
          0% { transform: scale(1) rotate(0deg); opacity: 0.2; }
          50% { transform: scale(1.1) rotate(180deg); opacity: 0.6; }
          100% { transform: scale(1) rotate(360deg); opacity: 0.2; }
        }
        @keyframes listening-pulse-reverse {
          0% { transform: scale(1) rotate(360deg); opacity: 0.3; }
          50% { transform: scale(1.15) rotate(180deg); opacity: 0.7; }
          100% { transform: scale(1) rotate(0deg); opacity: 0.3; }
        }
        @keyframes listening-ring-pulse {
          0% { box-shadow: 0 0 30px red, inset 0 0 20px red; }
          50% { box-shadow: 0 0 60px red, inset 0 0 40px red; border-width: 5px; }
          100% { box-shadow: 0 0 30px red, inset 0 0 20px red; }
        }
        .animate-listening-vibration {
          animation: listening-vibration 0.1s infinite;
        }
        .animate-listening-pulse {
          animation: listening-pulse 2s infinite linear;
        }
        .animate-listening-pulse-reverse {
          animation: listening-pulse-reverse 1.5s infinite linear;
        }
        .animate-listening-ring-pulse {
          animation: listening-ring-pulse 0.5s infinite ease-in-out;
        }
      `}</style>
    </div>
  );
}
