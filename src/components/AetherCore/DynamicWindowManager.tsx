
"use client";

import React, { useState, useEffect } from "react";
import { X, Calendar, Cloud, Mail, Youtube, CheckCircle2, RefreshCcw, Wifi, Zap, Globe, Map as MapIcon, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { SpawnedWindows } from "@/app/page";

interface WindowProps {
  title: string;
  icon: any;
  onClose: () => void;
  children: React.ReactNode;
  className?: string;
}

const DynamicWindow = ({ title, icon: Icon, onClose, children, className }: WindowProps) => (
  <div className={cn(
    "fixed top-24 h-[calc(100vh-240px)] w-[320px] glass-panel border-white/10 bg-black/40 backdrop-blur-[24px] p-5 flex flex-col gap-5 z-50 pointer-events-auto rounded-[32px] transition-all duration-700 shadow-[0_0_20px_rgba(0,0,0,0.4),0_0_15px_rgba(181,123,255,0.05)] animate-in fade-in zoom-in-95 ease-[cubic-bezier(0.19,1,0.22,1)]",
    className
  )}>
    <div className="flex justify-between items-center border-b border-white/10 pb-4">
      <div className="flex items-center gap-3 text-[10px] font-headline tracking-[0.3em] text-primary uppercase">
        <Icon className="size-4" /> {title}_NODE
      </div>
      <button 
        onClick={onClose}
        className="size-7 flex items-center justify-center rounded-full hover:bg-primary/10 text-muted-foreground/40 hover:text-primary transition-colors"
      >
        <X className="size-4" />
      </button>
    </div>
    <div className="flex-1 overflow-hidden flex flex-col">
      {children}
    </div>
  </div>
);

// Módulo iFrame Diferido para evitar bloqueos durante la animación
const DelayedIframe = ({ src, title, className, filter }: { src: string, title: string, className?: string, filter?: string }) => {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => setLoaded(true), 800);
    return () => clearTimeout(timer);
  }, []);

  if (!loaded) return (
    <div className="flex-1 flex flex-col items-center justify-center gap-3 text-muted-foreground animate-pulse bg-white/5 rounded-2xl">
      <Loader2 className="size-8 animate-spin text-primary/40" />
      <span className="text-[8px] uppercase tracking-widest">Sincronizando flujo de datos...</span>
    </div>
  );

  return (
    <iframe 
      src={src}
      title={title}
      className={cn("w-full h-full border-none rounded-2xl bg-black/40", className)}
      style={filter ? { filter } : {}}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      allowFullScreen
    />
  );
};

export function DynamicWindowManager({ windows, onClose }: { windows: SpawnedWindows, onClose: (n: keyof SpawnedWindows) => void }) {
  const [processLogs, setProcessLogs] = useState<string[]>([]);

  useEffect(() => {
    if (windows.process) {
      setProcessLogs(["[INITIALIZING] Gateway Activo..."]);
      const logs = [
        "[CONNECTING] ➔ Enlace OAuth validado",
        "[PAYLOAD] ➔ Analizando destinatario...",
        "[TRANSMITTING] ➔ Despachando paquete de datos...",
        "[SUCCESS] ➔ Operación completada con éxito."
      ];
      let i = 0;
      const timer = setInterval(() => {
        if (i < logs.length) {
          setProcessLogs(prev => [...prev, logs[i]]);
          i++;
        } else {
          clearInterval(timer);
        }
      }, 1500);
      return () => clearInterval(timer);
    }
  }, [windows.process]);

  return (
    <div className="fixed inset-0 pointer-events-none z-[200]">
      {/* ALA DERECHA - TAREAS */}
      {windows.tasks && (
        <DynamicWindow 
          title="TASKS_V6" 
          icon={Calendar} 
          onClose={() => onClose('tasks')}
          className="right-8"
        >
          <ScrollArea className="flex-1 pr-2">
            <div className="space-y-3">
              {[
                { t: "Actualizar Firewall Cuántico", d: "Prioridad: ALTA", c: true },
                { t: "Revisar logs de n8n", d: "Pendiente de Handshake", c: false },
                { t: "Optimizar motor de voz", d: "Filtro Pasabanda", c: false },
                { t: "Configurar OAuth Spotify", d: "Enlace remoto", c: true },
                { t: "Copia de seguridad local", d: "Frecuencia diaria", c: false },
              ].map((task, i) => (
                <div key={i} className="p-4 bg-white/5 border border-white/5 rounded-[20px] flex items-start gap-4 group hover:border-primary/30 transition-all cursor-pointer">
                  <div className={cn("size-5 rounded-full border border-primary/40 mt-0.5 flex items-center justify-center", task.c && "bg-primary/20 border-primary")}>
                    {task.c && <CheckCircle2 className="size-3 text-primary" />}
                  </div>
                  <div className="flex-1">
                    <div className={cn("text-[10px] uppercase font-bold", task.c ? "text-primary line-through" : "text-foreground")}>{task.t}</div>
                    <div className="text-[8px] text-muted-foreground uppercase tracking-widest mt-1">{task.d}</div>
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </DynamicWindow>
      )}

      {/* ALA IZQUIERDA - CLIMA */}
      {windows.weather && (
        <DynamicWindow 
          title="METEO_RADAR" 
          icon={Cloud} 
          onClose={() => onClose('weather')}
          className="left-[300px]"
        >
          <div className="flex-1 flex flex-col gap-6">
            <div className="flex items-end justify-between px-5 py-8 bg-primary/5 rounded-[24px] border border-primary/10 relative overflow-hidden group">
               <div className="relative z-10">
                 <div className="text-4xl font-headline font-bold text-primary">24°C</div>
                 <div className="text-[9px] uppercase tracking-[0.4em] text-muted-foreground mt-2">Madrid // Despejado</div>
               </div>
               <Cloud className="size-16 text-primary/10 absolute -bottom-2 -right-2" />
            </div>

            <div className="grid grid-cols-2 gap-3">
               {[
                 { l: "HUMEDAD", v: "45%", i: Wifi },
                 { l: "VIENTO", v: "12 km/h", i: RefreshCcw },
                 { l: "UV_INDEX", v: "3.2", i: Zap },
                 { l: "VISIBILIDAD", v: "10 km", i: Wifi },
               ].map((m, i) => (
                 <div key={i} className="p-4 bg-black/40 border border-white/5 rounded-[20px] flex flex-col gap-1">
                    <div className="text-[7px] text-muted-foreground uppercase tracking-widest">{m.l}</div>
                    <div className="text-[10px] font-code text-primary">{m.v}</div>
                 </div>
               ))}
            </div>
          </div>
        </DynamicWindow>
      )}

      {/* MODAL PROCESOS - TOP */}
      {windows.process && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 w-[440px] glass-panel border-primary/30 bg-black/70 backdrop-blur-[32px] p-7 z-[250] pointer-events-auto rounded-[32px] animate-in slide-in-from-top-10 fade-in duration-500 shadow-[0_0_30px_hsla(var(--primary),0.2)]">
           <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3 text-[10px] font-headline tracking-[0.5em] text-primary uppercase">
                <Send className="size-4" /> Mirror_Processing_Node
              </div>
              <button onClick={() => onClose('process')} className="text-muted-foreground/40 hover:text-primary"><X className="size-4" /></button>
           </div>
           <div className="space-y-3 font-code text-[10px] min-h-[120px]">
              {processLogs.map((log, i) => (
                <div key={i} className={cn(
                  "flex items-center gap-4 animate-in slide-in-from-left-2 duration-300",
                  log.includes('SUCCESS') ? "text-secondary" : "text-muted-foreground"
                )}>
                  <span className="opacity-40">{">"}</span>
                  <span className="uppercase tracking-widest">{log}</span>
                </div>
              ))}
           </div>
        </div>
      )}

      {/* YOUTUBE CINEMA - CENTER RIGHT */}
      {windows.youtube && (
        <div className="fixed top-24 right-10 w-[640px] aspect-video glass-panel border-red-500/20 bg-black/60 backdrop-blur-[32px] p-2 z-[190] pointer-events-auto rounded-[32px] animate-in fade-in zoom-in-95 duration-500 shadow-[0_0_40px_rgba(239,68,68,0.15)]">
           <div className="absolute top-4 right-4 z-20">
              <button onClick={() => onClose('youtube')} className="size-9 bg-black/60 rounded-full flex items-center justify-center text-white hover:bg-red-500 transition-colors border border-white/10 backdrop-blur-md">
                 <X className="size-4" />
              </button>
           </div>
           <DelayedIframe 
             src="https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1&mute=0" 
             title="YouTube Video Player"
           />
        </div>
      )}

      {/* SPOTIFY PILL - BOTTOM LEFT (Elevada para evitar cortes) */}
      {windows.spotify && (
        <div className="fixed bottom-40 left-[300px] w-[360px] h-[90px] glass-panel border-green-500/30 bg-black/85 backdrop-blur-[24px] p-1.5 z-[210] pointer-events-auto rounded-full animate-in slide-in-from-left-10 fade-in duration-500 flex items-center shadow-[0_0_30px_rgba(34,197,94,0.2)]">
           <div className="flex-1 h-full overflow-hidden">
              <DelayedIframe 
                src="https://open.spotify.com/embed/playlist/37i9dQZF1DX4t9Ty0S1mR?utm_source=generator&theme=0" 
                title="Spotify Player"
                className="rounded-full"
              />
           </div>
           <button onClick={() => onClose('spotify')} className="mr-3 size-9 bg-green-500/20 rounded-full flex items-center justify-center text-green-500 hover:bg-green-500 hover:text-white transition-all border border-green-500/10">
              <X className="size-4" />
           </button>
        </div>
      )}

      {/* WEB BROWSER - MÁXIMA EXPANSIÓN ALA DERECHA */}
      {windows.browser.active && (
        <div className="fixed top-24 right-10 w-[720px] h-[calc(100vh-200px)] glass-panel border-white/10 bg-black/40 backdrop-blur-[32px] p-2 z-[180] pointer-events-auto rounded-[32px] animate-in slide-in-from-right-20 fade-in duration-700 shadow-[0_0_60px_rgba(0,0,0,0.6)]">
           <div className="h-14 flex items-center justify-between px-8 border-b border-white/5 mb-2">
              <div className="flex items-center gap-4 text-[9px] tracking-[0.3em] uppercase text-muted-foreground font-code">
                 <Globe className="size-4 text-primary" />
                 {windows.browser.url}
              </div>
              <button onClick={() => onClose('browser')} className="text-muted-foreground/40 hover:text-primary transition-colors">
                 <X className="size-4" />
              </button>
           </div>
           <DelayedIframe src={windows.browser.url} title="Web Browser" className="rounded-[24px]" />
        </div>
      )}

      {/* MAPA TÁCTICO - ALA IZQUIERDA */}
      {windows.map.active && (
        <DynamicWindow 
          title="TACTICAL_MAP" 
          icon={MapIcon} 
          onClose={() => onClose('map')}
          className="left-[300px]"
        >
          <div className="flex-1 rounded-[24px] overflow-hidden relative border border-white/5">
             <DelayedIframe 
               src={`https://www.openstreetmap.org/export/embed.html?bbox=-3.75,40.4,-3.65,40.45&layer=mapnik&marker=40.41,-3.70`} 
               title="Tactical Map"
               filter="invert(1) hue-rotate(180deg) brightness(0.8) contrast(1.2)"
             />
             <div className="absolute top-4 left-4 p-3 bg-black/80 rounded-2xl border border-primary/30 text-[8px] uppercase tracking-widest font-code text-primary backdrop-blur-md">
                <div className="flex items-center gap-2">
                   <div className="size-1.5 rounded-full bg-red-500 animate-pulse" />
                   SECTOR: {windows.map.query.toUpperCase()}
                </div>
             </div>
          </div>
        </DynamicWindow>
      )}
    </div>
  );
}
