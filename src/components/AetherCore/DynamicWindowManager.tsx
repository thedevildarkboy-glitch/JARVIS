
"use client";

import React, { useState, useEffect } from "react";
import { X, Calendar, Cloud, Mail, Youtube, CheckCircle2, RefreshCcw, Wifi, Send, Music, Zap } from "lucide-react";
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
    "fixed top-20 h-[calc(100vh-160px)] w-[320px] glass-panel border-white/10 bg-black/40 backdrop-blur-[20px] p-4 flex flex-col gap-4 z-50 pointer-events-auto transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] animate-in fade-in zoom-in-95",
    className
  )}>
    <div className="flex justify-between items-center border-b border-white/10 pb-3">
      <div className="flex items-center gap-3 text-[10px] font-headline tracking-[0.3em] text-primary uppercase">
        <Icon className="size-4" /> {title}_NODE
      </div>
      <button 
        onClick={onClose}
        className="size-6 flex items-center justify-center rounded-full hover:bg-primary/10 text-muted-foreground/40 hover:text-primary transition-colors"
      >
        <X className="size-3.5" />
      </button>
    </div>
    {children}
  </div>
);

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
          className="right-4"
        >
          <ScrollArea className="flex-1">
            <div className="space-y-3 pr-4">
              {[
                { t: "Actualizar Firewall Cuántico", d: "Prioridad: ALTA", c: true },
                { t: "Revisar logs de n8n", d: "Pendiente de Handshake", c: false },
                { t: "Optimizar motor de voz", d: "Filtro Pasabanda", c: false },
                { t: "Configurar OAuth Spotify", d: "Enlace remoto", c: true },
                { t: "Copia de seguridad local", d: "Frecuencia diaria", c: false },
              ].map((task, i) => (
                <div key={i} className="p-3 bg-white/5 border border-white/5 rounded-sm flex items-start gap-3 group hover:border-primary/30 transition-all cursor-pointer">
                  <div className={cn("size-4 rounded-full border border-primary/40 mt-0.5 flex items-center justify-center transition-all", task.c && "bg-primary/20 border-primary")}>
                    {task.c && <CheckCircle2 className="size-2.5 text-primary" />}
                  </div>
                  <div className="flex-1">
                    <div className={cn("text-[9px] uppercase font-bold", task.c ? "text-primary line-through" : "text-foreground")}>{task.t}</div>
                    <div className="text-[7px] text-muted-foreground uppercase tracking-widest mt-1">{task.d}</div>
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
          <div className="flex-1 flex flex-col gap-6 py-2">
            <div className="flex items-end justify-between px-4 py-6 bg-primary/5 rounded-sm border border-primary/10 relative overflow-hidden group">
               <div className="absolute top-2 right-2 flex flex-col items-end">
                  <span className="text-[8px] text-primary/40 uppercase font-code">Lat: 40.41 N</span>
                  <span className="text-[8px] text-primary/40 uppercase font-code">Lon: 3.70 W</span>
               </div>
               <div className="relative z-10">
                 <div className="text-4xl font-headline font-bold text-primary group-hover:scale-110 transition-transform">24°C</div>
                 <div className="text-[9px] uppercase tracking-[0.4em] text-muted-foreground mt-2">Madrid // Despejado</div>
               </div>
               <Cloud className="size-16 text-primary/10 absolute -bottom-4 -right-4" />
            </div>

            <div className="grid grid-cols-2 gap-2">
               {[
                 { l: "HUMEDAD", v: "45%", i: Wifi },
                 { l: "VIENTO", v: "12 km/h", i: RefreshCcw },
                 { l: "UV_INDEX", v: "3.2", i: Zap },
                 { l: "VISIBILIDAD", v: "10 km", i: Wifi },
               ].map((m, i) => (
                 <div key={i} className="p-3 bg-black/40 border border-white/5 rounded-sm flex flex-col gap-1">
                    <div className="text-[7px] text-muted-foreground uppercase tracking-widest">{m.l}</div>
                    <div className="text-[10px] font-code text-primary">{m.v}</div>
                 </div>
               ))}
            </div>

            <div className="flex-1 border border-dashed border-white/10 rounded-sm flex items-center justify-center p-4 relative group">
                <div className="text-[8px] uppercase tracking-[0.5em] text-muted-foreground opacity-40">Radar_Vector_Active</div>
                <div className="absolute inset-0 bg-primary/5 opacity-0 group-hover:opacity-100 transition-opacity" />
                <div className="absolute h-[1px] w-full bg-primary/20 animate-laser-scan top-0" />
            </div>
          </div>
        </DynamicWindow>
      )}

      {/* MODAL PROCESOS - TOP */}
      {windows.process && (
        <div className="fixed top-20 left-1/2 -translate-x-1/2 w-[450px] glass-panel border-primary/30 bg-black/60 backdrop-blur-[20px] p-6 z-[250] pointer-events-auto animate-in slide-in-from-top-10 fade-in duration-500">
           <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-3 text-[10px] font-headline tracking-[0.5em] text-primary uppercase">
                <Send className="size-4" /> Mirror_Processing_Node
              </div>
              <button onClick={() => onClose('process')} className="text-muted-foreground/40 hover:text-primary"><X className="size-4" /></button>
           </div>
           <div className="space-y-3 font-code text-[9px] min-h-[120px]">
              {processLogs.map((log, i) => (
                <div key={i} className={cn(
                  "flex items-center gap-3 animate-in slide-in-from-left-2 duration-300",
                  log.includes('SUCCESS') ? "text-secondary" : "text-muted-foreground"
                )}>
                  <span className="opacity-40">{">"}</span>
                  <span className="uppercase tracking-widest">{log}</span>
                </div>
              ))}
           </div>
           <div className="mt-6 h-1 w-full bg-white/5 rounded-full overflow-hidden">
              <div className={cn(
                "h-full bg-primary transition-all duration-[6s] ease-linear",
                processLogs.length === 5 ? "w-full" : "w-0"
              )} />
           </div>
        </div>
      )}

      {/* MEDIA DOCK - BOTTOM RIGHT */}
      {windows.media && (
        <div className="fixed bottom-32 right-8 w-[280px] glass-panel border-white/10 bg-black/60 backdrop-blur-[20px] p-4 z-[200] pointer-events-auto animate-in slide-in-from-bottom-10 fade-in duration-500">
          <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-2">
             <div className="flex items-center gap-2 text-[8px] font-headline tracking-[0.3em] text-green-500 uppercase">
               <Music className="size-3" /> Media_Dock
             </div>
             <button onClick={() => onClose('media')} className="text-muted-foreground/40 hover:text-green-500"><X className="size-3" /></button>
          </div>
          <div className="aspect-video bg-black/40 rounded-sm mb-3 border border-white/5 flex items-center justify-center relative overflow-hidden group">
             <Youtube className="size-10 text-red-500/20 group-hover:text-red-500 transition-colors" />
             <div className="absolute inset-0 bg-gradient-to-t from-red-500/10 to-transparent" />
          </div>
          <div className="space-y-1">
             <div className="text-[10px] font-bold uppercase truncate">Ambient_Cyber_Synth_v4</div>
             <div className="text-[7px] text-muted-foreground uppercase tracking-widest">External_Feed // Live</div>
          </div>
        </div>
      )}
      
      <style jsx>{`
        @keyframes laser-scan {
          0% { top: 0; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-laser-scan {
          animation: laser-scan 2.8s linear infinite;
        }
      `}</style>
    </div>
  );
}
