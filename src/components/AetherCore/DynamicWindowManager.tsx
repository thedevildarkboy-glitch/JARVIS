
"use client";

import React, { useState, useEffect } from "react";
import { X, Calendar, Cloud, Mail, Youtube, CheckCircle2, RefreshCcw, Wifi, Zap, Globe, Map as MapIcon, Loader2, Maximize2, Minimize2, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { SpawnedWindows, WindowState } from "@/app/page";

interface WindowProps {
  title: string;
  icon: any;
  onClose: () => void;
  onMaximize: () => void;
  onOpacityChange: (val: number) => void;
  config: WindowState;
  children: React.ReactNode;
  className?: string;
}

const DynamicWindow = ({ title, icon: Icon, onClose, onMaximize, onOpacityChange, config, children, className }: WindowProps) => (
  <div 
    className={cn(
      "fixed glass-panel border-white/10 backdrop-blur-[24px] p-5 flex flex-col gap-5 z-[200] pointer-events-auto rounded-[32px] transition-all duration-700 shadow-[0_0_40px_rgba(0,0,0,0.6)] animate-in fade-in zoom-in-95 ease-[cubic-bezier(0.19,1,0.22,1)]",
      config.isMaximized ? "inset-4 w-auto h-auto z-[300]" : "top-24 h-[calc(100vh-240px)] w-[320px]",
      className
    )}
    style={{ backgroundColor: `rgba(10, 6, 24, ${config.opacity / 100})` }}
  >
    <div className="flex justify-between items-center border-b border-white/10 pb-4 shrink-0">
      <div className="flex items-center gap-3 text-[10px] font-headline tracking-[0.3em] text-primary uppercase">
        <Icon className="size-4" /> {title}_NODE
      </div>
      <div className="flex items-center gap-3">
        {/* Control de Opacidad Rápido */}
        <div className="hidden group-hover:flex items-center gap-2 mr-4">
           <SlidersHorizontal className="size-3 text-muted-foreground/40" />
           <Slider 
             value={[config.opacity]} 
             max={95} min={10} 
             onValueChange={(v) => onOpacityChange(v[0])}
             className="w-16"
           />
        </div>
        <button 
          onClick={onMaximize}
          className="size-7 flex items-center justify-center rounded-full hover:bg-white/10 text-muted-foreground/40 hover:text-foreground transition-colors"
        >
          {config.isMaximized ? <Minimize2 className="size-4" /> : <Maximize2 className="size-4" />}
        </button>
        <button 
          onClick={onClose}
          className="size-7 flex items-center justify-center rounded-full hover:bg-destructive/10 text-muted-foreground/40 hover:text-destructive transition-colors"
        >
          <X className="size-4" />
        </button>
      </div>
    </div>
    <div className="flex-1 overflow-hidden flex flex-col">
      {children}
    </div>
  </div>
);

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

export function DynamicWindowManager({ windows, onClose, updateWindowState }: { windows: SpawnedWindows, onClose: (n: keyof SpawnedWindows) => void, updateWindowState: (n: keyof SpawnedWindows, u: Partial<WindowState>) => void }) {
  const [processLogs, setProcessLogs] = useState<string[]>([]);

  useEffect(() => {
    if (windows.process.active) {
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
  }, [windows.process.active]);

  const handleMaximize = (name: keyof SpawnedWindows) => {
    updateWindowState(name, { isMaximized: !windows[name].isMaximized });
  };

  const handleOpacityChange = (name: keyof SpawnedWindows, val: number) => {
    updateWindowState(name, { opacity: val });
  };

  return (
    <div className="fixed inset-0 pointer-events-none z-[200]">
      {/* ALA DERECHA - TAREAS */}
      {windows.tasks.active && (
        <DynamicWindow 
          title="TASKS_V6" 
          icon={Calendar} 
          onClose={() => onClose('tasks')}
          onMaximize={() => handleMaximize('tasks')}
          onOpacityChange={(v) => handleOpacityChange('tasks', v)}
          config={windows.tasks}
          className="right-8"
        >
          <ScrollArea className="flex-1 pr-2">
            <div className="space-y-3">
              {[
                { t: "Actualizar Firewall Cuántico", d: "Prioridad: ALTA", c: true },
                { t: "Revisar logs de n8n", d: "Pendiente de Handshake", c: false },
                { t: "Optimizar motor de voz", d: "Filtro Pasabanda", c: false },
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
      {windows.weather.active && (
        <DynamicWindow 
          title="METEO_RADAR" 
          icon={Cloud} 
          onClose={() => onClose('weather')}
          onMaximize={() => handleMaximize('weather')}
          onOpacityChange={(v) => handleOpacityChange('weather', v)}
          config={windows.weather}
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

      {/* YOUTUBE CINEMA - CENTER RIGHT (ASPECT 16:9) */}
      {windows.youtube.active && (
        <DynamicWindow 
          title="YOUTUBE_CINEMA" 
          icon={Youtube} 
          onClose={() => onClose('youtube')}
          onMaximize={() => handleMaximize('youtube')}
          onOpacityChange={(v) => handleOpacityChange('youtube', v)}
          config={windows.youtube}
          className={cn(
            "right-10",
            !windows.youtube.isMaximized && "w-[800px] aspect-video h-auto"
          )}
        >
           <DelayedIframe 
             src={windows.youtube.url || "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"} 
             title="YouTube Cinema Player"
           />
        </DynamicWindow>
      )}

      {/* SPOTIFY MEGA-CAPSULE - CENTER LEFT (EXTENDED) */}
      {windows.spotify.active && (
        <DynamicWindow 
          title="SPOTIFY_MEGA_CAPSULE" 
          icon={Wifi} 
          onClose={() => onClose('spotify')}
          onMaximize={() => handleMaximize('spotify')}
          onOpacityChange={(v) => handleOpacityChange('spotify', v)}
          config={windows.spotify}
          className={cn(
            "left-10",
            !windows.spotify.isMaximized && "w-[450px] h-[650px]"
          )}
        >
          <div className="flex-1 flex flex-col gap-4">
             <div className="h-[200px] shrink-0">
               <DelayedIframe 
                src={windows.spotify.url || "https://open.spotify.com/embed/playlist/37i9dQZF1DX4t9Ty0S1mR?utm_source=generator&theme=0"} 
                title="Spotify Main Player"
                className="rounded-[24px]"
               />
             </div>
             <div className="flex-1 glass-panel border-white/5 bg-black/40 rounded-[24px] p-4">
                <h4 className="text-[9px] uppercase tracking-[0.4em] text-primary mb-4 font-headline">Cola de Reproducción // Local_Sync</h4>
                <ScrollArea className="h-[280px] pr-2">
                   <div className="space-y-2">
                      {[1,2,3,4,5,6].map(i => (
                        <div key={i} className="flex items-center justify-between p-3 border border-white/5 rounded-xl hover:bg-white/5 transition-colors cursor-pointer group">
                           <div className="flex items-center gap-3">
                              <span className="text-[8px] text-muted-foreground font-code opacity-30">0{i}</span>
                              <div className="text-[9px] font-bold uppercase tracking-wider">Neural_Pulse_Track_{i}</div>
                           </div>
                           <Wifi className="size-3 text-primary/40 group-hover:text-primary transition-colors" />
                        </div>
                      ))}
                   </div>
                </ScrollArea>
             </div>
          </div>
        </DynamicWindow>
      )}

      {/* WEB BROWSER - MÁXIMA EXPANSIÓN */}
      {windows.browser.active && (
        <DynamicWindow 
          title="WEB_MATRIX_EXPANSION" 
          icon={Globe} 
          onClose={() => onClose('browser')}
          onMaximize={() => handleMaximize('browser')}
          onOpacityChange={(v) => handleOpacityChange('browser', v)}
          config={windows.browser}
          className={cn(
            "right-10",
            !windows.browser.isMaximized && "w-[850px] h-[calc(100vh-200px)]"
          )}
        >
           <DelayedIframe src={windows.browser.url || ""} title="Web Matrix Expansion" className="rounded-[24px]" />
        </DynamicWindow>
      )}

      {/* MAPA TÁCTICO - ALA IZQUIERDA */}
      {windows.map.active && (
        <DynamicWindow 
          title="TACTICAL_MAP_RADAR" 
          icon={MapIcon} 
          onClose={() => onClose('map')}
          onMaximize={() => handleMaximize('map')}
          onOpacityChange={(v) => handleOpacityChange('map', v)}
          config={windows.map}
          className="left-[300px]"
        >
          <div className="flex-1 rounded-[24px] overflow-hidden relative border border-white/5">
             <DelayedIframe 
               src={`https://www.openstreetmap.org/export/embed.html?bbox=-3.75,40.4,-3.65,40.45&layer=mapnik&marker=40.41,-3.70`} 
               title="Tactical Map Radar"
               filter="invert(1) hue-rotate(180deg) brightness(0.8) contrast(1.2)"
             />
             <div className="absolute top-4 left-4 p-3 bg-black/80 rounded-2xl border border-primary/30 text-[8px] uppercase tracking-widest font-code text-primary backdrop-blur-md">
                <div className="flex items-center gap-2">
                   <div className="size-1.5 rounded-full bg-red-500 animate-pulse" />
                   SECTOR: {windows.map.query?.toUpperCase() || "AUDITANDO..."}
                </div>
             </div>
          </div>
        </DynamicWindow>
      )}

      {/* MODAL PROCESOS - TOP */}
      {windows.process.active && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 w-[440px] glass-panel border-primary/30 bg-black/70 backdrop-blur-[32px] p-7 z-[250] pointer-events-auto rounded-[32px] animate-in slide-in-from-top-10 fade-in duration-500 shadow-[0_0_30px_hsla(var(--primary),0.2)]">
           <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3 text-[10px] font-headline tracking-[0.5em] text-primary uppercase">
                <Zap className="size-4" /> Espejo de Procesos_Node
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
    </div>
  );
}

