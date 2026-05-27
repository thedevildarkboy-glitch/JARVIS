"use client";

import React from "react";
import { cn } from "@/lib/utils";

export function OrbitalHUD({ className }: { className?: string }) {
  return (
    <div className={cn("relative w-full h-full flex items-center justify-center overflow-hidden", className)}>
      {/* Outer Glow */}
      <div className="absolute w-[600px] h-[600px] rounded-full bg-primary/5 blur-[120px]" />

      {/* Ring 1 - Large, Slow */}
      <div className="absolute w-[450px] h-[450px] border border-primary/10 rounded-full animate-orbit">
        <div className="absolute top-1/2 left-0 w-2 h-2 bg-primary rounded-full shadow-[0_0_15px_hsl(var(--primary))]" />
      </div>

      {/* Ring 2 - Medium, Dashed, Reverse */}
      <div className="absolute w-[350px] h-[350px] border-2 border-dashed border-secondary/20 rounded-full animate-orbit-reverse" />

      {/* Ring 3 - Technical Markings */}
      <div className="absolute w-[280px] h-[280px] border border-primary/30 rounded-full flex items-center justify-center">
        <div className="w-full h-[1px] bg-primary/10 absolute rotate-45" />
        <div className="w-full h-[1px] bg-primary/10 absolute -rotate-45" />
      </div>

      {/* Ring 4 - Rotating Segments */}
      <div className="absolute w-[200px] h-[200px] border-4 border-transparent border-t-primary/40 border-b-primary/40 rounded-full animate-orbit" />

      {/* Core Center Piece */}
      <div className="relative w-32 h-32 flex items-center justify-center">
        <div className="absolute inset-0 bg-primary/10 rounded-full blur-xl animate-pulse-glow" />
        <div className="w-24 h-24 rounded-full border border-primary/50 flex items-center justify-center bg-background/40 backdrop-blur-sm z-10 shadow-[0_0_30px_rgba(181,123,255,0.2)]">
          <div className="w-16 h-16 rounded-full bg-primary/20 flex items-center justify-center animate-pulse">
            <div className="w-4 h-4 rounded-full bg-primary shadow-[0_0_10px_hsl(var(--primary))]" />
          </div>
        </div>
      </div>

      {/* Equalizer Bars Effect */}
      <div className="absolute bottom-1/4 left-1/2 -translate-x-1/2 flex items-end gap-1 h-12">
        {Array.from({ length: 15 }).map((_, i) => (
          <div
            key={i}
            className="w-1 bg-primary/40 animate-pulse"
            style={{
              height: `${Math.random() * 100}%`,
              animationDelay: `${i * 0.1}s`,
              animationDuration: `${0.5 + Math.random()}s`
            }}
          />
        ))}
      </div>
    </div>
  );
}