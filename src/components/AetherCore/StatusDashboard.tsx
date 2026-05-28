"use client";

import React, { useState } from "react";
import { Mail, Calendar, Music, ExternalLink, Database } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

export function StatusDashboard() {
  const { toast } = useToast();
  // Estos estados se conectarían a n8n mediante hooks en una fase real
  const [emails] = useState([
    { id: 1, from: "Alertas_AWS", subject: "Uso excesivo de CPU detectado", time: "10:24" },
    { id: 2, from: "n8n_Orchestrator", subject: "Flow: Backup_Diario completado", time: "09:15" },
    { id: 3, from: "Soporte_Firebase", subject: "Nueva actualización de reglas", time: "08:45" },
  ]);

  const handleAction = (label: string) => {
    toast({
      title: "Acción de Nodo",
      description: `Iniciando protocolo para: ${label}`,
    });
  };

  return (
    <div className="w-full h-full grid grid-cols-2 grid-rows-2 gap-6 p-4 animate-in fade-in duration-1000">
      
      {/* 1. TERMINAL DE TELECOMUNICACIONES (GMAIL) */}
      <div 
        onClick={() => handleAction("GMAIL_SYNC")}
        className="glass-panel p-6 flex flex-col gap-4 border border-white/5 hover:border-primary/20 transition-all cursor-pointer group bg-black/20"
      >
        <div className="flex justify-between items-center border-b border-white/5 pb-4">
          <h3 className="text-[10px] font-headline tracking-[0.4em] text-primary uppercase flex items-center gap-3">
            <Mail className="size-4" /> Terminal de Telecomunicaciones
          </h3>
          <span className="text-[8px] text-muted-foreground/40 font-code group-hover:text-primary transition-colors">GMAIL_SYNC_ACTIVE</span>
        </div>
        <div className="space-y-3">
          {emails.map(mail => (
            <div key={mail.id} className="p-3 bg-white/5 border border-white/5 rounded-sm group hover:bg-primary/5 transition-all">
              <div className="flex justify-between text-[9px] mb-1">
                <span className="text-secondary font-bold">{mail.from.toUpperCase()}</span>
                <span className="text-muted-foreground">{mail.time}</span>
              </div>
              <div className="text-[10px] text-foreground/80 truncate">{mail.subject}</div>
            </div>
          ))}
        </div>
      </div>

      {/* 2. ENLACE DE COMUNICACIÓN EXTERNA (TELEGRAM) */}
      <div 
        onClick={() => handleAction("TELEGRAM_NODE")}
        className="glass-panel p-6 flex flex-col gap-4 border border-white/5 hover:border-secondary/20 transition-all cursor-pointer group bg-black/20"
      >
        <div className="flex justify-between items-center border-b border-white/5 pb-4">
          <h3 className="text-[10px] font-headline tracking-[0.4em] text-secondary uppercase flex items-center gap-3">
            <ExternalLink className="size-4" /> Enlace de Comunicación Externa
          </h3>
          <span className="text-[8px] text-muted-foreground/40 font-code group-hover:text-secondary">TELEGRAM_REMOTE_NODE</span>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center opacity-40 border border-dashed border-white/10 rounded-sm">
          <Database className="size-10 mb-4 text-secondary group-hover:scale-110 transition-transform" />
          <p className="text-[9px] uppercase tracking-widest">Esperando flujo de datos de n8n...</p>
        </div>
      </div>

      {/* 3. MATRIZ DE OPERACIONES (NOTION/CALENDAR) */}
      <div 
        onClick={() => handleAction("CALENDAR_SYNC")}
        className="glass-panel p-6 flex flex-col gap-4 border border-white/5 hover:border-white/20 transition-all cursor-pointer group bg-black/20"
      >
        <div className="flex justify-between items-center border-b border-white/5 pb-4">
          <h3 className="text-[10px] font-headline tracking-[0.4em] text-foreground uppercase flex items-center gap-3">
            <Calendar className="size-4" /> Matriz de Operaciones
          </h3>
          <span className="text-[8px] text-muted-foreground/40 font-code group-hover:text-white">NOTION_CALENDAR_NODE</span>
        </div>
        <div className="space-y-2 font-code text-[10px]">
           <div className="flex items-center gap-4 text-primary">
             <span>14:00</span>
             <span className="opacity-40">|</span>
             <span>ACTUALIZAR_FIREWALL_CUANTICO</span>
           </div>
           <div className="flex items-center gap-4 text-muted-foreground">
             <span>16:30</span>
             <span className="opacity-40">|</span>
             <span>REVISIÓN_PROTOCOLOS_IA</span>
           </div>
           <div className="flex items-center gap-4 text-muted-foreground">
             <span>18:00</span>
             <span className="opacity-40">|</span>
             <span>SINCRONIZACIÓN_NODOS_REMOTO</span>
           </div>
        </div>
      </div>

      {/* 4. CONTROL DE FRECUENCIAS (SPOTIFY) */}
      <div 
        onClick={() => handleAction("SPOTIFY_SYNC")}
        className="glass-panel p-6 flex flex-col gap-4 border border-white/5 hover:border-green-500/20 transition-all cursor-pointer group bg-black/20"
      >
        <div className="flex justify-between items-center border-b border-white/5 pb-4">
          <h3 className="text-[10px] font-headline tracking-[0.4em] text-green-500 uppercase flex items-center gap-3">
            <Music className="size-4" /> Control de Frecuencias
          </h3>
          <span className="text-[8px] text-muted-foreground/40 font-code group-hover:text-green-500">SPOTIFY_INTEGRATION</span>
        </div>
        <div className="flex items-center gap-6 mt-4">
           <div className="size-20 bg-white/5 border border-white/10 rounded-sm animate-pulse flex items-center justify-center">
             <Music className="size-8 opacity-20 group-hover:opacity-60 transition-opacity" />
           </div>
           <div className="flex-1 space-y-2">
             <div className="text-[11px] font-bold uppercase tracking-widest group-hover:text-green-500 transition-colors">Cyberpunk_Atmosphere_v3</div>
             <div className="text-[9px] text-muted-foreground uppercase">Unknown_Artist_Node</div>
             <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden mt-4">
               <div className="h-full w-1/3 bg-green-500 group-hover:w-full transition-all duration-1000" />
             </div>
           </div>
        </div>
      </div>
    </div>
  );
}