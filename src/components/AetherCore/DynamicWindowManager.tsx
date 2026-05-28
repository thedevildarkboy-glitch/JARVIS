
"use client";

import React, { useState, useEffect } from "react";
import { X, Calendar, Cloud, Mail, Youtube, CheckCircle2, RefreshCcw, Wifi, Zap, Globe, Map as MapIcon, Loader2, Maximize2, Minimize2, SlidersHorizontal, Trash2 } from "lucide-react";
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
  }, [src]);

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
      {/* ALA IZQUIERDA - CALENDARIO */}
      {windows.calendar.active && (
        <DynamicWindow 
          title="TEMPORAL_RADAR" 
          icon={Calendar} 
          onClose={() => onClose('calendar')}
          onMaximize={() => handleMaximize('calendar')}
          onOpacityChange={(v) => handleOpacityChange('calendar', v)}
          config={windows.calendar}
          className="left-[320px] w-[420px] h-[75vh]"
        >
          <div className="flex-1 flex flex-col gap-4">
             <div className="flex-1 glass-panel border-white/5 bg-black/40 rounded-[24px] p-6">
                <h4 className="text-[9px] uppercase tracking-[0.4em] text-primary mb-6 font-headline">Agenda_Cronológica // May_2026</h4>
                <ScrollArea className="h-full pr-2">
                   <div className="space-y-4">
                      {[
                        { time: "09:00", title: "Daily_Sync_Core", status: "Done" },
                        { time: "11:30", title: "Neural_Link_Audit", status: "In_Progress" },
                        { time: "14:00", title: "Quantum_Firewall_Refactor", status: "Pending" },
                        { time: "16:45", title: "n8n_Webhook_Handshake", status: "Pending" },
                      ].map((item, i) => (
                        <div key={i} className="p-4 border border-white/5 rounded-2xl hover:bg-primary/5 transition-all">
                           <div className="flex justify-between text-[8px] mb-2 font-code">
                              <span className="text-primary">{item.time}</span>
                              <span className="opacity-40 uppercase">{item.status}</span>
                           </div>
                           <div className="text-[10px] font-bold uppercase tracking-widest">{item.title}</div>
                        </div>
                      ))}
                   </div>
                </ScrollArea>
             </div>
          </div>
        </DynamicWindow>
      )}

      {/* ESCENARIO CENTRAL - GMAIL */}
      {windows.gmail.active && (
        <DynamicWindow 
          title="MAIL_SYNC_BOX" 
          icon={Mail} 
          onClose={() => onClose('gmail')}
          onMaximize={() => handleMaximize('gmail')}
          onOpacityChange={(v) => handleOpacityChange('gmail', v)}
          config={windows.gmail}
          className={cn(
            "left-[calc(50%+140px)] -translate-x-1/2",
            !windows.gmail.isMaximized && "w-[750px] aspect-[16/10] h-auto"
          )}
        >
          <div className="flex-1 flex flex-col gap-4">
             <div className="flex justify-between items-center px-4">
                <span className="text-[8px] uppercase tracking-widest text-muted-foreground">Bandeja de Entrada // Recientes</span>
                <button className="text-[8px] uppercase tracking-widest text-primary flex items-center gap-2"><RefreshCcw className="size-3" /> Purgar</button>
             </div>
             <ScrollArea className="flex-1 px-4">
                <div className="space-y-3">
                   {[
                     { from: "SYS_ADMIN", sub: "Actualización de Reglas Firebase", date: "Hace 5m" },
                     { from: "N8N_NODE", sub: "Fallo en Webhook: Slack_Integrator", date: "Hace 12m" },
                     { from: "GIT_HUB", sub: "Nuevo PR: Quantum_Router_v2", date: "Hace 45m" },
                   ].map((mail, i) => (
                     <div key={i} className="p-4 bg-white/5 border border-white/5 rounded-[24px] hover:border-primary/30 cursor-pointer">
                        <div className="flex justify-between text-[7px] mb-1">
                           <span className="text-secondary font-bold uppercase">{mail.from}</span>
                           <span className="opacity-40">{mail.date}</span>
                        </div>
                        <div className="text-[10px] font-bold uppercase tracking-wider">{mail.sub}</div>
                     </div>
                   ))}
                </div>
             </ScrollArea>
          </div>
        </DynamicWindow>
      )}

      {/* ESCENARIO CENTRAL - MAPA TÁCTICO */}
      {windows.map.active && (
        <DynamicWindow 
          title="TACTICAL_NAV_MAP" 
          icon={MapIcon} 
          onClose={() => onClose('map')}
          onMaximize={() => handleMaximize('map')}
          onOpacityChange={(v) => handleOpacityChange('map', v)}
          config={windows.map}
          className={cn(
            "left-[calc(50%+140px)] -translate-x-1/2",
            !windows.map.isMaximized && "w-[850px] h-[520px]"
          )}
        >
          <div className="flex-1 rounded-[24px] overflow-hidden relative border border-white/5">
             <DelayedIframe 
               src={`https://www.openstreetmap.org/export/embed.html?bbox=-3.75,40.4,-3.65,40.45&layer=mapnik&marker=40.41,-3.70`} 
               title="Tactical Map Radar"
               filter="invert(1) hue-rotate(190deg) brightness(0.8) contrast(1.2)"
             />
             <div className="absolute top-6 left-6 p-4 bg-black/80 rounded-[20px] border border-primary/30 text-[9px] uppercase tracking-[0.3em] font-code text-primary backdrop-blur-md">
                <div className="flex items-center gap-3">
                   <div className="size-2 rounded-full bg-red-500 animate-pulse shadow-[0_0_10px_red]" />
                   SECTOR: {windows.map.query?.toUpperCase() || "AUDITANDO..."}
                </div>
             </div>
          </div>
        </DynamicWindow>
      )}

      {/* ESCENARIO CENTRAL - YOUTUBE CINEMA */}
      {windows.youtube.active && (
        <DynamicWindow 
          title="YOUTUBE_CINEMA" 
          icon={Youtube} 
          onClose={() => onClose('youtube')}
          onMaximize={() => handleMaximize('youtube')}
          onOpacityChange={(v) => handleOpacityChange('youtube', v)}
          config={windows.youtube}
          className={cn(
            "left-[calc(50%+140px)] -translate-x-1/2",
            !windows.youtube.isMaximized && "w-[800px] aspect-video h-auto"
          )}
        >
           <DelayedIframe 
             src={windows.youtube.url || "https://www.youtube.com/embed/dQw4w9WgXcQ?autoplay=1"} 
             title="YouTube Cinema Player"
           />
        </DynamicWindow>
      )}

      {/* ALA DERECHA - NAVEGADOR / NOTION */}
      {windows.browser.active && (
        <DynamicWindow 
          title="WEB_MATRIX_MODULE" 
          icon={Globe} 
          onClose={() => onClose('browser')}
          onMaximize={() => handleMaximize('browser')}
          onOpacityChange={(v) => handleOpacityChange('browser', v)}
          config={windows.browser}
          className="right-8 w-[550px] h-[80vh]"
        >
           <DelayedIframe src={windows.browser.url || "https://duckduckgo.com"} title="Web Matrix Module" className="rounded-[24px]" />
        </DynamicWindow>
      )}

      {windows.notion.active && (
        <DynamicWindow 
          title="SYNAPSE_DATABASE" 
          icon={Calendar} 
          onClose={() => onClose('notion')}
          onMaximize={() => handleMaximize('notion')}
          onOpacityChange={(v) => handleOpacityChange('notion', v)}
          config={windows.notion}
          className="right-8 w-[500px] h-[80vh]"
        >
           <div className="flex-1 flex flex-col gap-4">
              <h4 className="text-[9px] uppercase tracking-[0.4em] text-primary px-4 font-headline">Tablero_Proyectos // Notion_Sync</h4>
              <ScrollArea className="flex-1 px-4">
                 <div className="space-y-4">
                    {[
                      { t: "Refactor_Auth_Module", p: "In_Progress", c: "bg-blue-500" },
                      { t: "Quantum_UI_Specs", p: "Review", c: "bg-yellow-500" },
                      { t: "Database_Migration", p: "Pending", c: "bg-muted" },
                    ].map((item, i) => (
                      <div key={i} className="p-4 bg-white/5 border border-white/5 rounded-[24px] group hover:border-primary/30 transition-all">
                         <div className="flex items-center gap-2 mb-2">
                            <div className={cn("size-2 rounded-full", item.c)} />
                            <span className="text-[7px] uppercase tracking-widest opacity-40">{item.p}</span>
                         </div>
                         <div className="text-[10px] font-bold uppercase tracking-wider">{item.t}</div>
                      </div>
                    ))}
                 </div>
              </ScrollArea>
           </div>
        </DynamicWindow>
      )}

      {/* SPOTIFY MEGA-CAPSULE - ALA IZQUIERDA (OFFSET SIDEBAR) */}
      {windows.spotify.active && (
        <DynamicWindow 
          title="SPOTIFY_MEGA_CAPSULE" 
          icon={Wifi} 
          onClose={() => onClose('spotify')}
          onMaximize={() => handleMaximize('spotify')}
          onOpacityChange={(v) => handleOpacityChange('spotify', v)}
          config={windows.spotify}
          className={cn(
            "left-[320px]",
            !windows.spotify.isMaximized && "w-[450px] h-[650px]"
          )}
        >
          <div className="flex-1 flex flex-col gap-4">
             <div className="h-[220px] shrink-0">
               <DelayedIframe 
                src={windows.spotify.url || "https://open.spotify.com/embed/playlist/37i9dQZF1DX4t9Ty0S1mR?utm_source=generator&theme=0"} 
                title="Spotify Main Player"
                className="rounded-[24px]"
               />
             </div>
             <div className="flex-1 glass-panel border-white/5 bg-black/40 rounded-[24px] p-6">
                <h4 className="text-[9px] uppercase tracking-[0.4em] text-primary mb-6 font-headline">Cola de Reproducción // Local_Sync</h4>
                <ScrollArea className="h-[280px] pr-2">
                   <div className="space-y-3">
                      {[1,2,3,4,5].map(i => (
                        <div key={i} className="flex items-center justify-between p-4 border border-white/5 rounded-2xl hover:bg-primary/5 transition-colors cursor-pointer group">
                           <div className="flex items-center gap-4">
                              <span className="text-[8px] text-muted-foreground font-code opacity-20">0{i}</span>
                              <div className="text-[9px] font-bold uppercase tracking-widest">Neural_Pulse_Track_{i}</div>
                           </div>
                           <Wifi className="size-3 text-primary/20 group-hover:text-primary transition-colors" />
                        </div>
                      ))}
                   </div>
                </ScrollArea>
             </div>
          </div>
        </DynamicWindow>
      )}

      {/* MODAL PROCESOS - TOP */}
      {windows.process.active && (
        <div className="fixed top-24 left-[calc(50%+140px)] -translate-x-1/2 w-[440px] glass-panel border-primary/30 bg-black/70 backdrop-blur-[32px] p-8 z-[250] pointer-events-auto rounded-[32px] animate-in slide-in-from-top-10 fade-in duration-500 shadow-[0_0_30px_hsla(var(--primary),0.2)]">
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
