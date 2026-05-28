"use client";

import React from "react";
import { Shield, Zap, Network, Cpu, Battery, Activity } from "lucide-react";
import { MetricBar } from "./MetricBar";
import { cn } from "@/lib/utils";

interface StatusDashboardProps {
  telemetry: {
    battery: number | null;
    ping: number;
    fps: number;
  };
}

export function StatusDashboard({ telemetry }: StatusDashboardProps) {
  const getConnectivityStatus = () => {
    if (telemetry.ping === 0) return { label: "SIN ENLACE", color: "text-destructive" };
    if (telemetry.ping < 50) return { label: "ENLACE ESTABLE", color: "text-secondary" };
    return { label: "CONEXIÓN INESTABLE", color: "text-yellow-500" };
  };

  const status = getConnectivityStatus();

  return (
    <div className="grid grid-cols-2 gap-8 w-full h-full p-4">
      <div className="space-y-8">
        <div className="space-y-6">
          <h3 className="text-xs font-headline tracking-[0.3em] text-primary uppercase flex items-center gap-3">
            <Activity className="size-4" /> Telemetría de Dispositivo
          </h3>
          
          <div className="p-6 glass-panel border-primary/20 space-y-6">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-headline text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Battery className="size-3" /> Nivel de Energía Real
              </span>
              <span className="text-sm font-code text-secondary">
                {telemetry.battery !== null ? `${(telemetry.battery * 100).toFixed(0)}%` : "---"}
              </span>
            </div>
            <MetricBar label="Eficiencia de Celdas" value={telemetry.battery ? telemetry.battery * 100 : 0} />
          </div>

          <div className="p-6 glass-panel border-secondary/20 space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-headline text-muted-foreground uppercase tracking-widest flex items-center gap-2">
                <Network className="size-3" /> Estado de Red Cuántica
              </span>
              <span className={cn("text-[10px] font-bold font-code", status.color)}>{status.label}</span>
            </div>
            <div className="text-2xl font-code text-secondary">{telemetry.ping} MS</div>
          </div>
        </div>
      </div>

      <div className="grid grid-rows-2 gap-6">
        <div className="glass-panel p-6 space-y-6 border-white/10">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground flex items-center gap-2 font-headline">
            <Cpu className="size-4 text-primary" /> Rendimiento de Renderizado
          </h4>
          <div className="flex items-center gap-8">
            <div className="text-5xl font-code text-primary">{telemetry.fps}</div>
            <div className="space-y-1">
              <div className="text-[10px] text-muted-foreground font-code uppercase tracking-widest">Frames Per Second</div>
              <div className={cn(
                "text-[9px] font-bold uppercase",
                telemetry.fps > 55 ? "text-secondary" : "text-destructive animate-pulse"
              )}>
                {telemetry.fps > 55 ? "NÚCLEO ÓPTIMO" : "SOBRECARGA DETECTADA"}
              </div>
            </div>
          </div>
        </div>

        <div className="glass-panel p-6 border-destructive/20 relative overflow-hidden flex flex-col justify-between">
          <h4 className="text-[10px] uppercase tracking-widest text-destructive flex items-center gap-2 font-headline">
            <Shield className="size-4" /> Protocolos de Seguridad
          </h4>
          <div className="space-y-3">
             <div className="flex justify-between text-[10px] font-code border-b border-white/5 pb-2">
               <span className="text-muted-foreground">SSL_ENCRYPTION:</span>
               <span className="text-secondary">ACTIVE</span>
             </div>
             <div className="flex justify-between text-[10px] font-code border-b border-white/5 pb-2">
               <span className="text-muted-foreground">NEURAL_FIREWALL:</span>
               <span className="text-secondary">VERIFIED</span>
             </div>
          </div>
          <p className="text-[8px] text-muted-foreground uppercase tracking-[0.2em] animate-pulse">
            SISTEMA DE MONITOREO ACTIVO // SIN AMENAZAS EXTERNAS
          </p>
        </div>
      </div>
    </div>
  );
}
