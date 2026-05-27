"use client";

import React from "react";
import { cn } from "@/lib/utils";

interface MetricBarProps {
  label: string;
  value: number;
  colorClass?: string;
  className?: string;
}

export function MetricBar({ label, value, colorClass = "bg-primary", className }: MetricBarProps) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <div className="flex justify-between items-end text-[10px] uppercase tracking-widest font-headline">
        <span className="text-muted-foreground">{label}</span>
        <span className={cn("font-bold", value > 80 ? "text-destructive" : "text-foreground")}>
          {value.toFixed(1)}%
        </span>
      </div>
      <div className="h-1.5 w-full bg-muted/20 overflow-hidden relative border border-white/5 rounded-full">
        <div
          className={cn("h-full transition-all duration-1000 ease-out relative", colorClass)}
          style={{ width: `${value}%` }}
        >
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-white/20" />
        </div>
      </div>
    </div>
  );
}