"use client";

import React from "react";
import { Mic, Activity, Clock, Wrench, Settings, ShieldCheck, Zap, Wifi } from "lucide-react";
import { cn } from "@/lib/utils";
import { PanelType, N8nStatus } from "@/app/page";

interface SidebarProps {
  activePanel: PanelType;
  setActivePanel: (p: PanelType) => void;
  sessionTime: string;
  battery: number | null;
  ping: number;
  isEncrypted: boolean;
  n8nStatus: N8nStatus;
}

export function Sidebar({ activePanel, setActivePanel, sessionTime, battery, ping, isEncrypted, n8nStatus }: SidebarProps) {
  const NavItem = ({ id, icon: Icon, label }: { id: PanelType, icon: any, label: string }) => (
    <button
      onClick={() => setActivePanel(id)}
      className={cn(
        "w-full group flex items-center gap-4 p-4 text-[9px] uppercase tracking-[0.4em] font-headline transition-all border-l-2 relative",
        activePanel === id 
          ? "border-primary bg-primary/10 text-primary" 
          : "border-transparent text-muted-foreground hover:bg-white/5 hover:text-foreground"
      )}
    >
      <Icon className={cn("size-3.5", activePanel === id ? "text-primary" : "text-muted-foreground")} />
      <span>{label}</span>
      {activePanel === id && <div className="ml-auto w-1 h-3 bg-primary" />}
    </button>
  );

  return (
    <aside className="w-[280px] h-full glass-panel border-r border-white/5 flex flex-col shrink-0 z-20">
      <div className="p-8 border-b border-white/5 bg-black/20">
        <div className="flex items-center gap-3 mb-2">
          <div className="w-4 h-4 bg-primary animate-pulse shadow-[0_0_15px_hsl(var(--primary))]" />
          <h1 className="font-headline font-bold text-2xl tracking-tighter">ALTERCORE</h1>
        </div>
        <div className="text-[9px] text-muted-foreground tracking-[0.4em] uppercase opacity-30">
          Interfaz Neural v6.2.0
        </div>
      </div>

      <nav className="flex-1 py-6 space-y-1">
        <div className="px-8 mb-4 text-[8px] uppercase tracking-[0.5em] text-muted-foreground/30 font-headline">Sistemas_Base</div>
        <NavItem id="voice" icon={Mic} label="Núcleo Neural" />
        <NavItem id="status" icon={Activity} label="Estado Global" />
        <NavItem id="logs" icon={Clock} label="Historial" />
        <NavItem id="tools" icon={Wrench} label="Diagnóstico" />
        <NavItem id="settings" icon={Settings} label="Configuración" />
      </nav>

      <div className="p-8 border-t border-white/5 bg-black/60">
        <div className="text-[8px] uppercase tracking-[0.5em] text-muted-foreground/30 font-headline mb-6">Biometría_Activa</div>
        
        <div className="space-y-4">
          {/* CRONOMETRO DE SESION */}
          <div className="glass-panel p-4 border border-white/5 bg-white/5">
            <div className="text-[8px] text-muted-foreground/60 mb-1 uppercase font-headline tracking-widest">Tiempo_Sesión</div>
            <div className="text-sm font-code text-primary tracking-widest">{sessionTime}</div>
          </div>

          {/* LATENCIA Y RED */}
          <div className="glass-panel p-4 border border-white/5 bg-white/5">
             <div className="flex justify-between items-center mb-1">
               <div className="text-[8px] text-muted-foreground/60 uppercase font-headline tracking-widest">Latencia_Enlace</div>
               <Wifi className={cn("size-3", ping > 150 ? "text-destructive" : "text-secondary")} />
             </div>
             <div className={cn(
               "text-sm font-code tracking-widest",
               ping > 150 ? "text-destructive" : "text-secondary"
             )}>
               [ {ping}MS ]
             </div>
          </div>

          {/* LED N8N */}
          <div className="glass-panel p-4 border border-white/5 flex items-center justify-between bg-white/5">
            <div className="space-y-1">
              <div className="text-[7px] text-muted-foreground/60 uppercase font-headline tracking-widest">n8n_LINK:</div>
              <div className="text-[8px] font-code uppercase tracking-widest">
                {n8nStatus === 'connected' ? 'CONECTADO' : n8nStatus === 'linking' ? 'ENLAZANDO...' : 'DESCONECTADO'}
              </div>
            </div>
            <div className={cn(
              "size-2.5 rounded-full",
              n8nStatus === 'connected' ? "bg-secondary shadow-[0_0_10px_hsl(var(--secondary))] animate-pulse" :
              n8nStatus === 'linking' ? "bg-yellow-500 shadow-[0_0_10px_orange] animate-pulse" :
              "bg-destructive shadow-[0_0_10px_red]"
            )} />
          </div>
        </div>
        
        <div className="mt-8 flex items-center justify-between text-[8px] text-muted-foreground/40 font-code">
          <div className="flex items-center gap-2">
            <Zap className="size-3 text-secondary" />
            <span>BAT: {battery !== null ? `${(battery * 100).toFixed(0)}%` : "---"}</span>
          </div>
          {isEncrypted && <ShieldCheck className="size-3 text-secondary" title="Cifrado Cuántico Activo" />}
        </div>
      </div>
    </aside>
  );
}