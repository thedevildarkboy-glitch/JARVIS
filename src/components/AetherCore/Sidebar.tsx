"use client";

import React from "react";
import { Mic, Activity, Clock, Wrench, Settings, Shield, Zap, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";
import { PanelType, N8nStatus, OrbState } from "@/app/page";

interface SidebarProps {
  activePanel: PanelType;
  setActivePanel: (p: PanelType) => void;
  sessionTime: string;
  battery: number | null;
  ping: number;
  isEncrypted: boolean;
  n8nStatus: N8nStatus;
  state: OrbState;
  onIssuesClick?: () => void;
}

export function Sidebar({ 
  activePanel, 
  setActivePanel, 
  sessionTime, 
  battery, 
  ping, 
  isEncrypted, 
  n8nStatus, 
  state,
  onIssuesClick 
}: SidebarProps) {
  const NavItem = ({ id, icon: Icon, label }: { id: PanelType, icon: any, label: string }) => (
    <button
      onClick={() => setActivePanel(id)}
      className={cn(
        "w-full flex items-center gap-4 px-8 py-3.5 text-[9px] uppercase tracking-[0.4em] font-headline transition-all relative",
        activePanel === id 
          ? "text-primary bg-primary/10" 
          : "text-muted-foreground/60 hover:text-foreground"
      )}
    >
      <Icon className={cn("size-3.5", activePanel === id ? "text-primary" : "text-muted-foreground/40")} />
      <span>{label}</span>
      {activePanel === id && <div className="absolute right-0 w-1 h-6 bg-primary shadow-[0_0_10px_hsla(var(--primary),0.8)]" />}
    </button>
  );

  return (
    <aside className="w-[280px] h-full flex flex-col shrink-0 z-20 bg-black/20 border-r border-white/5">
      <div className="p-10 pb-6">
        <div className="flex items-center gap-3 mb-1 group cursor-pointer">
          <div className={cn(
            "size-5 rounded-sm transition-all duration-500 relative flex items-center justify-center",
            state === 'idle' ? "bg-primary" : state === 'listening' ? "bg-red-500 scale-110" : "bg-primary scale-105 animate-pulse",
            "shadow-[0_0_15px_hsla(var(--primary),0.5)]"
          )}>
            <div className={cn(
              "absolute inset-0 bg-white/20 animate-ping rounded-sm",
              state === 'idle' && "hidden"
            )} />
            <Zap className="size-3 text-black fill-black" />
          </div>
          <h1 className="font-headline font-bold text-2xl tracking-tighter group-hover:text-primary transition-colors">ALTERCORE</h1>
        </div>
        <div className="text-[8px] text-muted-foreground/40 tracking-[0.3em] uppercase ml-8 flex items-center gap-2">
          <span>V6.5.0</span>
          <span className="size-1 rounded-full bg-primary/30" />
          <span className={cn(
            "transition-colors",
            state === 'listening' ? "text-red-500" : "text-muted-foreground/40"
          )}>{state === 'listening' ? 'ESCUCHANDO...' : 'SISTEMA_OK'}</span>
        </div>
      </div>

      <nav className="flex-1 py-4">
        <div className="px-10 mb-4 text-[8px] uppercase tracking-[0.5em] text-muted-foreground/20 font-headline">Sistemas_Base</div>
        <NavItem id="voice" icon={Mic} label="Núcleo Neural" />
        <NavItem id="status" icon={Activity} label="Estado Global" />
        <NavItem id="logs" icon={Clock} label="Historial" />
        <NavItem id="tools" icon={Wrench} label="Diagnóstico" />
        <NavItem id="settings" icon={Settings} label="Configuración" />
      </nav>

      <div className="p-6 space-y-3">
        <div className="px-4 mb-2 text-[8px] uppercase tracking-[0.5em] text-muted-foreground/20 font-headline">Biometría_Activa</div>
        
        <div className="glass-panel p-4 border border-white/5 space-y-1">
          <div className="text-[7px] text-muted-foreground/60 uppercase tracking-widest">Tiempo_Sesión</div>
          <div className="text-[11px] font-code text-primary tracking-widest">{sessionTime}</div>
        </div>

        <div className="glass-panel p-4 border border-white/5 flex justify-between items-center">
          <div className="space-y-1">
            <div className="text-[7px] text-muted-foreground/60 uppercase tracking-widest">Latencia_Enlace</div>
            <div className="text-[11px] font-code tracking-widest">[ {ping}MS ]</div>
          </div>
          <Wifi className={cn(
            "size-3 transition-colors",
            ping < 50 ? "text-secondary" : ping < 150 ? "text-yellow-500" : "text-destructive"
          )} />
        </div>

        <div className="glass-panel p-4 border border-white/5 flex items-center justify-between">
          <div className="space-y-1">
            <div className="text-[7px] text-muted-foreground/60 uppercase tracking-widest">n8n_LINK:</div>
            <div className="text-[8px] font-code text-muted-foreground/80 uppercase">
              {n8nStatus === 'connected' ? 'ESTABLE' : n8nStatus === 'linking' ? 'ENLAZANDO...' : 'SIN_CONEXIÓN'}
            </div>
          </div>
          <div className={cn(
            "size-2 rounded-full transition-all duration-300",
            n8nStatus === 'connected' ? "bg-secondary shadow-[0_0_8px_hsl(var(--secondary))]" : 
            n8nStatus === 'linking' ? "bg-yellow-500 animate-pulse shadow-[0_0_8px_yellow]" : 
            "bg-red-500 shadow-[0_0_8px_red]"
          )} />
        </div>

        <div className="pt-4 flex items-center justify-between">
          <button 
            onClick={onIssuesClick}
            className="flex items-center gap-2 bg-red-500/20 text-red-500 px-3 py-1 rounded-full text-[8px] font-bold uppercase tracking-widest border border-red-500/30 transition-all hover:bg-red-500/30"
          >
            <span className="size-2 bg-red-500 rounded-full animate-pulse" />
            2 Issues
            <span className="text-[10px] ml-1">×</span>
          </button>
          <Shield className="size-4 text-secondary/40" />
        </div>
      </div>
    </aside>
  );
}
