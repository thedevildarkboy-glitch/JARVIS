"use client";

import React from "react";
import { Mic, Activity, Clock, Wrench, Settings, ShieldCheck, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { PanelType } from "@/app/page";

interface SidebarProps {
  activePanel: PanelType;
  setActivePanel: (p: PanelType) => void;
  fatigueLevel: number;
  battery: number | null;
  isEncrypted: boolean;
}

export function Sidebar({ activePanel, setActivePanel, fatigueLevel, battery, isEncrypted }: SidebarProps) {
  const NavItem = ({ id, icon: Icon, label }: { id: PanelType, icon: any, label: string }) => (
    <button
      onClick={() => setActivePanel(id)}
      className={cn(
        "w-full group flex items-center gap-4 p-4 text-[10px] uppercase tracking-[0.3em] font-headline transition-all border-l-2 relative",
        activePanel === id 
          ? "border-primary bg-primary/10 text-primary" 
          : "border-transparent text-muted-foreground hover:bg-white/5 hover:text-foreground"
      )}
    >
      <Icon className={cn("size-4", activePanel === id ? "text-primary" : "text-muted-foreground")} />
      <span>{label}</span>
      {activePanel === id && <div className="ml-auto w-1 h-3 bg-primary" />}
    </button>
  );

  return (
    <aside className="w-[280px] h-full glass-panel border-r border-white/5 flex flex-col shrink-0">
      <div className="p-8 border-b border-white/5">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-4 h-4 bg-primary animate-pulse shadow-[0_0_15px_hsl(var(--primary))]" />
          <h1 className="font-headline font-bold text-2xl tracking-tighter">ALTERCORE</h1>
        </div>
        <div className="text-[9px] text-muted-foreground tracking-[0.4em] uppercase opacity-50">
          Interfaz Neural v6.0.4
        </div>
      </div>

      <nav className="flex-1 py-6 space-y-1">
        <div className="px-8 mb-4 text-[9px] uppercase tracking-widest text-muted-foreground/30 font-headline">Sistemas Centrales</div>
        <NavItem id="voice" icon={Mic} label="Núcleo Neural" />
        <NavItem id="status" icon={Activity} label="Estado Global" />
        <NavItem id="logs" icon={Clock} label="Historial" />
        <NavItem id="tools" icon={Wrench} label="Diagnóstico" />
        <NavItem id="settings" icon={Settings} label="Configuración" />
      </nav>

      <div className="p-8 border-t border-white/5 bg-black/20">
        <div className="text-[9px] uppercase tracking-widest text-muted-foreground/40 font-headline mb-4">Biometría en Vivo</div>
        <div className={cn(
          "p-4 border rounded-sm transition-colors glass-panel",
          fatigueLevel > 60 ? "border-orange-500/50 bg-orange-500/5" : "border-primary/20"
        )}>
          <div className="flex justify-between items-center text-[10px] font-code mb-2">
            <span>SESIÓN:</span>
            <span className={fatigueLevel > 60 ? "text-orange-500" : "text-primary"}>{fatigueLevel}M</span>
          </div>
          <div className="text-[8px] uppercase tracking-tighter leading-tight">
            {fatigueLevel > 60 ? "FATIGA DETECTADA: DESCONEXIÓN RECOMENDADA" : "ESTADO NEURAL: ESTABLE"}
          </div>
        </div>
        
        <div className="mt-4 flex items-center justify-between text-[9px] text-muted-foreground font-code">
          <div className="flex items-center gap-2">
            <Zap className="size-3 text-secondary" />
            <span>ENERGÍA: {battery !== null ? `${(battery * 100).toFixed(0)}%` : "---"}</span>
          </div>
          {isEncrypted && <ShieldCheck className="size-3 text-secondary" title="Cifrado Cuántico Activo" />}
        </div>
      </div>
    </aside>
  );
}