"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface OrbitalHUDProps {
  isProcessing?: boolean;
  className?: string;
}

export function OrbitalHUD({ isProcessing, className }: OrbitalHUDProps) {
  return (
    <div className={cn("relative w-full h-full flex items-center justify-center overflow-hidden", className)}>
      {/* Outer Glow Background */}
      <div className={cn(
        "absolute w-[600px] h-[600px] rounded-full transition-colors duration-1000",
        isProcessing ? "bg-primary/10 blur-[150px]" : "bg-primary/5 blur-[120px]"
      )} />

      {/* Outer Rings */}
      <div className="absolute w-[500px] h-[500px] border border-primary/5 rounded-full animate-[spin_30s_linear_infinite]" />
      <div className="absolute w-[450px] h-[450px] border border-primary/10 rounded-full animate-orbit">
        <div className="absolute top-1/2 left-0 w-2 h-2 bg-primary rounded-full shadow-[0_0_15px_hsl(var(--primary))]" />
      </div>

      {/* Dashed Ring */}
      <div className="absolute w-[350px] h-[350px] border-2 border-dashed border-secondary/10 rounded-full animate-orbit-reverse" />

      {/* Technical Markings */}
      <div className="absolute w-[280px] h-[280px] border border-primary/20 rounded-full flex items-center justify-center">
        <div className="w-full h-[1px] bg-primary/5 absolute rotate-45" />
        <div className="w-full h-[1px] bg-primary/5 absolute -rotate-45" />
      </div>

      {/* THE NEURAL PARTICLE ORB */}
      <div className="relative w-48 h-48 flex items-center justify-center">
        {/* Particle Cloud Effects */}
        <div className={cn(
          "absolute inset-0 bg-primary/20 rounded-full blur-2xl transition-all duration-500",
          isProcessing ? "scale-150 opacity-60" : "scale-100 opacity-30"
        )} />
        
        {/* Nested Particle Circles */}
        {[...Array(5)].map((_, i) => (
          <div
            key={i}
            className={cn(
              "absolute rounded-full border border-primary/30",
              isProcessing ? "animate-pulse" : ""
            )}
            style={{
              width: `${100 - i * 15}%`,
              height: `${100 - i * 15}%`,
              animationDelay: `${i * 0.2}s`,
              opacity: (5 - i) / 10,
              transform: `rotate(${i * 45}deg) scale(${isProcessing ? 1.1 + (i * 0.05) : 1})`,
              transition: 'transform 0.5s ease-out'
            }}
          />
        ))}

        {/* Core Inner Orb */}
        <div className={cn(
          "relative w-24 h-24 rounded-full border border-primary/50 flex items-center justify-center bg-background/40 backdrop-blur-md z-10 shadow-[0_0_40px_rgba(181,123,255,0.3)] transition-all duration-300",
          isProcessing ? "scale-110 border-primary" : "scale-100 border-primary/50"
        )}>
          {/* Pulsing Core */}
          <div className={cn(
            "w-16 h-16 rounded-full flex items-center justify-center",
            isProcessing ? "bg-primary/40 animate-ping" : "bg-primary/20 animate-pulse"
          )}>
            <div className="w-6 h-6 rounded-full bg-primary shadow-[0_0_20px_hsl(var(--primary))]" />
          </div>
          
          {/* Dynamic Frequency Lines (only when processing) */}
          {isProcessing && (
            <div className="absolute inset-0 flex items-center justify-center">
              {[...Array(12)].map((_, i) => (
                <div
                  key={i}
                  className="absolute w-full h-[1px] bg-primary/30"
                  style={{ transform: `rotate(${i * 15}deg)` }}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Visualizer Bars */}
      <div className="absolute bottom-[20%] left-1/2 -translate-x-1/2 flex items-end gap-1.5 h-16">
        {Array.from({ length: 20 }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "w-1 bg-primary/50 transition-all duration-150",
              isProcessing ? "opacity-100" : "opacity-30"
            )}
            style={{
              height: isProcessing 
                ? `${20 + Math.random() * 80}%` 
                : `${10 + Math.random() * 20}%`,
              animationDelay: `${i * 0.05}s`
            }}
          />
        ))}
      </div>
    </div>
  );
}
