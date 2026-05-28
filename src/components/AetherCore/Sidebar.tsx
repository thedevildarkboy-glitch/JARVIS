
"use client";

import React from "react";
import { Mic, Share2, Clock, Wrench, Settings, Shield, ShieldCheck, Wifi, Zap, AlertCircle } from "lucide-react";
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
  errorCount: number;
  onIssuesClick?: () => void;
  isVpnActive: boolean;
  onVpnToggle: () => void;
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
  errorCount,
  onIssuesClick,
  isVpnActive,
  onVpnToggle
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
          <div className="size-6 relative flex items-center justify-center">
            <div className={cn(
              "absolute inset-0 rounded-full blur-[4px] transition-colors duration-500",
              state === 'listening' ? "bg-red-500/20" : "bg-primary/10"
            )} />
            
            <div className={cn(
              "absolute inset-0 border border-primary/30 transition-all duration-700 ease-in-out animate-[spin_4s_linear_infinite]",
              state === 'listening' && "border-red-500",
              state === 'processing' ? "rounded-sm rotate-45" : "rounded-full"
            )} />

            <div className={cn(
              "absolute inset-1 border border-primary/50 transition-all duration-700 ease-in-out animate-[spin_3s_linear_infinite_reverse]",
              state === 'listening' && "border-red-500",
              state === 'processing' ? "rounded-sm -rotate-45 scale-90" : "rounded-full"
            )} />

            <div className={cn(
              "size-1.5 rounded-full transition-all duration-300 animate-pulse",
              state === 'listening' ? "bg-red-100 shadow-[0_0_10px_red]" : "bg-white shadow-[0_0_8px_hsla(var(--primary),0.8)]",
              state === 'processing' && "scale-125"
            )} />
          </div>

          <h1 className="font-headline font-bold text-2xl tracking-tighter group-hover:text-primary transition-colors flex items-center gap-2">
            ALTERCORE
          </h1>
        </div>
        <div className="text-[8px] text-muted-foreground/40 tracking-[0.3em] uppercase ml-9 flex items-center gap-2">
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
        <NavItem id="connections" icon={Share2} label="Conexiones" />
        <NavItem id="logs" icon={Clock} label="Historial" />
        <NavItem id="tools" icon={Wrench} label="Diagnóstico" />
        <NavItem id="settings" icon={Settings} label="Configuración" />
      </nav>

      <div className="p-6 space-y-3">
        <div className="px-10 mb-2 text-[8px] uppercase tracking-[0.5em] text-muted-foreground/20 font-headline">Biometría_Activa</div>
        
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
              {n8nStatus === 'connected' ? 'CONECTADO' : n8nStatus === 'linking' ? 'ENLAZANDO...' : 'DESCONECTADO'}
            </div>
          </div>
          <div className={cn(
            "size-2 rounded-full transition-all duration-300",
            n8nStatus === 'connected' ? "bg-secondary shadow-[0_0_8px_hsl(var(--secondary))]" : 
            n8nStatus === 'linking' ? "bg-yellow-500 animate-pulse shadow-[0_0_8px_yellow]" : 
            "bg-red-500 shadow-[0_0_8px_red]"
          )} />
        </div>

        <div className="pt-4 flex flex-col gap-2">
          {/* NOTIFICADOR DE INCIDENCIAS: POSICIONADO SOBRE EL BOTÓN VPN */}
          <button 
            onClick={onIssuesClick}
            className={cn(
              "h-10 flex items-center justify-center rounded-sm border transition-all duration-500 w-full",
              errorCount > 0 
                ? "bg-red-500/10 border-red-500 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)] animate-pulse" 
                : "bg-white/5 border-white/10 text-muted-foreground/40 hover:bg-white/10"
            )}
            title="NOTIFICADOR_DE_INCIDENCIAS"
          >
            <AlertCircle className="size-4 mr-2" />
            <span className="text-[8px] uppercase tracking-widest font-bold">
              {errorCount} INCIDENCIAS
            </span>
          </button>

          {/* BOTÓN VPN DINÁMICO */}
          <button
            onClick={onVpnToggle}
            className={cn(
              "h-10 flex items-center justify-center rounded-sm border transition-all duration-500 w-full",
              isVpnActive 
                ? "bg-primary/10 border-primary text-primary shadow-[0_0_15px_hsla(var(--primary),0.4)]" 
                : "bg-white/5 border-white/10 text-muted-foreground/40 hover:bg-white/10"
            )}
            title={isVpnActive ? "VPN_ACTIVA" : "VPN_INACTIVA"}
          >
            {isVpnActive ? <ShieldCheck className="size-4 mr-2" /> : <Shield className="size-4 mr-2" />}
            <span className="text-[8px] uppercase tracking-widest font-bold">{isVpnActive ? 'VPN_ON' : 'VPN_OFF'}</span>
          </button>
        </div>
      </div>
    </aside>
  );
}

