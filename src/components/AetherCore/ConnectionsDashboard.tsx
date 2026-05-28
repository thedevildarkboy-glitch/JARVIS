
"use client";

import React, { useState } from "react";
import { 
  Mail, Calendar as CalendarIcon, Music, Send, Workflow, Youtube, 
  ExternalLink, Play, Pause, SkipForward, SkipBack, 
  CheckCircle2, AlertCircle, RefreshCcw, Maximize2, X,
  UserCheck, Bell, Plus, Power, VolumeX, Volume2
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface ConnectionCardProps {
  title: string;
  icon: any;
  color: string;
  url: string;
  children: React.ReactNode;
  onExpand: () => void;
  headerAction?: React.ReactNode;
}

const ConnectionCard = ({ title, icon: Icon, color, url, children, onExpand, headerAction }: ConnectionCardProps) => {
  const { toast } = useToast();
  
  const openApp = () => {
    if (!url || url === "#") {
      toast({
        variant: "destructive",
        title: "Error de Nodo",
        description: `El endpoint para ${title} no ha sido configurado.`,
      });
      return;
    }
    window.open(url, '_blank');
  };

  return (
    <div className={cn(
      "glass-panel p-5 flex flex-col gap-4 border border-white/10 transition-all duration-300 group relative overflow-hidden rounded-[20px] bg-[#0A0618]/45 backdrop-blur-[14px]",
      `hover:border-${color}/30 hover:shadow-[0_0_20px_rgba(255,255,255,0.05)]`
    )}>
      <div className="flex justify-between items-center border-b border-white/5 pb-3">
        <h3 className={cn("text-[10px] font-headline tracking-[0.4em] uppercase flex items-center gap-2", `text-${color}`)}>
          <Icon className="size-3.5" /> {title}_TERMINAL
        </h3>
        <div className="flex gap-2 items-center">
          {headerAction}
          <div className="flex gap-1 border-l border-white/10 pl-2 ml-1">
            <Button 
              variant="ghost" size="icon" 
              className={cn("size-8 rounded-lg transition-all duration-300", `text-${color}/40 hover:text-${color} hover:bg-${color}/10`)}
              onClick={onExpand}
            >
              <Maximize2 className="size-3.5" />
            </Button>
            <Button 
              variant="ghost" size="icon" 
              className={cn("size-8 rounded-lg transition-all duration-300", `text-${color}/40 hover:text-${color} hover:bg-${color}/10`)}
              onClick={openApp}
            >
              <ExternalLink className="size-3.5" />
            </Button>
          </div>
        </div>
      </div>
      <div className="flex-1 flex flex-col">
        {children}
      </div>
    </div>
  );
};

export function ConnectionsDashboard() {
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [isYoutubeMuted, setIsYoutubeMuted] = useState(false);
  
  // n8n flow states
  const [flows, setFlows] = useState([
    { id: 'f1', name: "Orchestrator_v2", status: true },
    { id: 'f2', name: "Flow_Backup_Daily", status: true },
    { id: 'f3', name: "Security_Audit", status: false },
    { id: 'f4', name: "Webhook_Ingress", status: true },
  ]);

  const toggleFlow = (id: string) => {
    setFlows(prev => prev.map(f => f.id === id ? { ...f, status: !f.status } : f));
  };

  const modules = [
    { id: 'gmail', title: 'GMAIL', icon: Mail, color: 'primary', url: 'https://mail.google.com' },
    { id: 'spotify', title: 'SPOTIFY', icon: Music, color: 'green-500', url: 'https://open.spotify.com' },
    { id: 'calendar', title: 'CALENDAR', icon: CalendarIcon, color: 'blue-400', url: 'https://calendar.google.com' },
    { id: 'telegram', title: 'TELEGRAM', icon: Send, color: 'sky-400', url: 'https://web.telegram.org' },
    { id: 'n8n', title: 'N8N', icon: Workflow, color: 'orange-500', url: '#' },
    { id: 'youtube', title: 'YOUTUBE', icon: Youtube, color: 'red-500', url: 'https://youtube.com' },
  ];

  const renderContent = (id: string, isExpanded = false) => {
    switch (id) {
      case 'gmail':
        return (
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center justify-between px-3 py-1.5 bg-primary/5 border border-primary/10 rounded-lg">
               <span className="text-[8px] text-primary/60 uppercase tracking-widest font-bold">Node: admin_alter_core</span>
               <UserCheck className="size-3 text-primary" />
            </div>
            <ScrollArea className={isExpanded ? "h-[450px]" : "h-[140px]"}>
              <div className="space-y-2 pr-2">
                {[
                  { id: 1, from: "Alertas_AWS", sub: "Uso CPU 98% Crítico", time: "10:24", urgent: true },
                  { id: 2, from: "n8n_Orch", sub: "Flow: Backup_Daily Complete", time: "09:15", urgent: false },
                  { id: 3, from: "GitHub", sub: "New Pull Request #442", time: "08:45", urgent: false },
                  { id: 4, from: "Soporte_Firebase", sub: "Actualización de Reglas", time: "Ayer", urgent: false },
                ].map(mail => (
                  <div key={mail.id} className={cn(
                    "p-3 bg-white/5 border border-white/5 rounded-lg hover:bg-primary/5 transition-all cursor-default relative overflow-hidden group/item",
                    mail.urgent && "border-l-2 border-l-red-500"
                  )}>
                    <div className="flex justify-between text-[8px] mb-1">
                      <span className="text-secondary font-bold uppercase">{mail.from}</span>
                      <span className="text-muted-foreground font-code">{mail.time}</span>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="text-[9px] text-foreground/70 truncate uppercase tracking-tighter flex-1">{mail.sub}</div>
                      {mail.urgent && (
                        <Button 
                          size="sm" 
                          className="h-5 px-2 text-[7px] bg-red-500/80 hover:bg-red-500 rounded-md uppercase font-bold"
                          onClick={() => toast({ title: "DIAGNÓSTICO_AWS", description: "Iniciando análisis de infraestructura sector 7..." })}
                        >
                          REVISAR
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        );
      case 'spotify':
        return (
          <div className="flex-1 flex flex-col gap-4 py-2">
            <div className="flex items-center gap-4">
              <div className={cn(
                "bg-white/5 border border-white/10 rounded-xl flex items-center justify-center relative group-hover:scale-105 transition-transform overflow-hidden shrink-0",
                isExpanded ? "size-32" : "size-20"
              )}>
                 <Music className={cn("text-green-500/20", isExpanded ? "size-12" : "size-8")} />
                 <div className="absolute inset-0 bg-gradient-to-t from-green-500/10 to-transparent" />
                 {isPlaying && <div className="absolute bottom-2 left-0 w-full flex justify-center gap-0.5 px-2">
                    {[...Array(6)].map((_, i) => (
                      <div key={i} className="w-0.5 bg-green-500/60 animate-pulse" style={{ height: `${20+Math.random()*60}%`, animationDelay: `${i*0.1}s` }} />
                    ))}
                 </div>}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="text-[10px] font-bold text-foreground uppercase tracking-[0.2em] truncate">Cyberpunk_Atmosphere_v4</div>
                <div className="text-[8px] text-muted-foreground uppercase tracking-widest">Synth_Wave_Engine</div>
                <div className="pt-2">
                  <Select defaultValue="synthwave">
                    <SelectTrigger className="h-7 text-[8px] bg-black/40 border-white/10 rounded-lg uppercase tracking-widest">
                      <SelectValue placeholder="Playlist" />
                    </SelectTrigger>
                    <SelectContent className="glass-panel border-white/10 bg-black/90 text-[8px] uppercase tracking-widest">
                      <SelectItem value="synthwave">Synth_Wave_Engine</SelectItem>
                      <SelectItem value="focus">Focus_Mono</SelectItem>
                      <SelectItem value="ambient">Cyberpunk_Ambient</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className={cn("h-full bg-green-500 transition-all duration-1000", isPlaying ? "w-1/3" : "w-0")} />
              </div>
              <div className="flex items-center justify-center gap-4">
                <Button variant="ghost" size="icon" className="size-8 text-white/40 hover:text-white rounded-lg"><SkipBack className="size-4" /></Button>
                <Button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  variant="ghost" size="icon" 
                  className="size-10 bg-green-500/20 text-green-500 rounded-xl hover:bg-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.2)]"
                >
                  {isPlaying ? <Pause className="size-5" /> : <Play className="size-5" />}
                </Button>
                <Button variant="ghost" size="icon" className="size-8 text-white/40 hover:text-white rounded-lg"><SkipForward className="size-4" /></Button>
              </div>
            </div>
          </div>
        );
      case 'calendar':
        return (
          <div className="flex-1 flex flex-col gap-4">
            <div className="bg-black/40 border border-white/10 rounded-xl p-2 font-code">
              <div className="flex justify-between text-[8px] text-blue-400 uppercase tracking-widest font-bold mb-3 px-2">
                <span>Mayo // 2026</span>
                <span className="opacity-40">UTC+2</span>
              </div>
              <div className="grid grid-cols-7 gap-1 text-center text-[7px] text-muted-foreground mb-2">
                {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => <div key={d}>{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1 text-[8px]">
                {[...Array(31)].map((_, i) => (
                  <div 
                    key={i} 
                    className={cn(
                      "size-7 flex items-center justify-center rounded-lg border transition-all",
                      i + 1 === 28 
                        ? "bg-blue-400/20 border-blue-400 text-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.4)] font-bold" 
                        : "border-transparent text-foreground/40 hover:bg-white/5"
                    )}
                  >
                    {i + 1}
                  </div>
                ))}
              </div>
            </div>
            <Button 
              className="w-full h-8 text-[8px] bg-blue-400/10 border border-blue-400/30 text-blue-400 hover:bg-blue-400/20 rounded-lg uppercase tracking-widest font-bold"
              onClick={() => toast({ title: "TEMPORAL_GRID_SYNC", description: "Abriendo modal de inyección de logs..." })}
            >
              <Plus className="size-3 mr-2" /> Agregar Log
            </Button>
          </div>
        );
      case 'telegram':
        return (
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center gap-2 px-3 py-1.5 bg-sky-500/5 border border-sky-500/10 rounded-lg">
               <div className="size-2 rounded-full bg-sky-500 animate-pulse" />
               <span className="text-[8px] text-sky-400 uppercase tracking-widest font-bold">Bridge: remote_comm_v9</span>
            </div>
            <ScrollArea className={isExpanded ? "h-[450px]" : "h-[120px]"}>
              <div className="space-y-3 font-code pr-2">
                {[
                  { user: "SYS_ADMIN", msg: "Acceso autorizado en sector 7", type: "system" },
                  { user: "NODE_01", msg: "¿Estado del núcleo?", type: "user" },
                  { user: "ALTER_IA", msg: "Sistemas nominales", type: "ai" },
                ].map((msg, i) => (
                  <div key={i} className="flex flex-col gap-0.5">
                    <span className={cn(
                      "text-[7px] font-bold uppercase",
                      msg.type === 'system' ? 'text-sky-400' : msg.type === 'ai' ? 'text-primary' : 'text-muted-foreground'
                    )}>{msg.user}</span>
                    <p className="text-[9px] text-foreground/80 lowercase bg-white/5 p-2 rounded-lg border-l-2 border-white/10">
                      {msg.msg}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
            <div className="flex gap-2 mt-1">
              <Button 
                variant="outline" size="sm" 
                className="flex-1 h-7 text-[7px] border-white/10 hover:bg-sky-500/10 hover:text-sky-400 rounded-lg uppercase tracking-widest"
                onClick={() => toast({ title: "BRIDGE_REFRESH", description: "Reiniciando puente de comunicaciones..." })}
              >
                Reiniciar Puente
              </Button>
              <Button 
                variant="outline" size="sm" 
                className="flex-1 h-7 text-[7px] border-white/10 hover:bg-destructive/10 hover:text-destructive rounded-lg uppercase tracking-widest"
                onClick={() => toast({ variant: "destructive", title: "NODE_DETACH", description: "Desvinculando nodo Telegram por seguridad..." })}
              >
                Desvincular Nodo
              </Button>
            </div>
          </div>
        );
      case 'n8n':
        return (
          <div className="flex-1 flex flex-col gap-4">
            <div className="flex justify-between items-center text-[9px] px-2 uppercase tracking-widest text-orange-500 font-bold">
              <span>Orchestration_v2</span>
              <Bell className="size-3" />
            </div>
            <div className="space-y-2">
               {flows.map((flow) => (
                 <div key={flow.id} className="p-2.5 bg-black/40 border border-white/5 rounded-lg flex items-center justify-between hover:bg-orange-500/5 transition-colors">
                    <span className="text-[8px] font-code text-muted-foreground uppercase">{flow.name}</span>
                    <div className="flex items-center gap-3">
                      <span className={cn("text-[7px] font-bold", flow.status ? "text-secondary" : "text-muted-foreground")}>
                        {flow.status ? "ACTIVO" : "INACTIVO"}
                      </span>
                      <Switch 
                        checked={flow.status} 
                        onCheckedChange={() => toggleFlow(flow.id)}
                        className="scale-75"
                      />
                    </div>
                 </div>
               ))}
            </div>
            <Button 
              className="w-full h-9 bg-red-500/10 border border-red-500/40 text-red-500 hover:bg-red-500 hover:text-white rounded-lg uppercase tracking-[0.2em] font-bold text-[9px] transition-all duration-300"
              onClick={() => toast({ variant: "destructive", title: "EMERGENCY_SHUTDOWN", description: "Congelando todos los webhooks activos..." })}
            >
              <Power className="size-3.5 mr-2" /> Abortar_Flujos_N8N
            </Button>
          </div>
        );
      case 'youtube':
        return (
          <div className="flex-1 flex flex-col gap-4 py-1">
             <div className="aspect-video w-full rounded-xl bg-black/60 border border-white/10 flex items-center justify-center group-hover:border-red-500/20 transition-colors relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/yt/400/225')] bg-cover opacity-20 grayscale hover:grayscale-0 transition-all duration-500" />
                <div className="absolute top-3 left-3 z-20 flex items-center gap-2 bg-black/60 px-2 py-1 rounded-lg backdrop-blur-md border border-red-500/20">
                   <div className="size-1.5 rounded-full bg-red-500 animate-pulse" />
                   <span className="text-[8px] text-red-500 font-bold uppercase tracking-widest">● LIVE</span>
                </div>
                <div className="size-12 bg-red-600 rounded-xl flex items-center justify-center shadow-lg shadow-red-900/40 group-hover:scale-110 transition-transform relative z-10">
                  <Play className="size-6 fill-white text-white" />
                </div>
             </div>
             <div className="space-y-3 px-1">
                <div>
                  <div className="text-[10px] font-bold uppercase truncate text-foreground/80 tracking-widest">Ambient_Cyberpunk_Music_24/7</div>
                  <div className="flex items-center justify-between text-[7px] text-muted-foreground font-code mt-1">
                     <span>STREAM // 2.4K WATCHING</span>
                     <span>CH_ID: BROADCAST_09</span>
                  </div>
                </div>
                <div className="flex gap-2">
                   <Button 
                    className="flex-1 h-8 text-[8px] bg-red-500/10 border border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white rounded-lg uppercase font-bold"
                    onClick={() => toast({ title: "SPAWNING_CINEMA", description: "Proyectando iFrame en ala centro-derecha..." })}
                   >
                     Proyectar Transmisión
                   </Button>
                   <Button 
                    variant="ghost" size="icon" 
                    className={cn("size-8 border border-white/5 rounded-lg transition-all", isYoutubeMuted ? "text-red-500 bg-red-500/10" : "text-muted-foreground")}
                    onClick={() => setIsYoutubeMuted(!isYoutubeMuted)}
                   >
                     {isYoutubeMuted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
                   </Button>
                </div>
             </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-full grid grid-cols-1 md:grid-cols-3 gap-6 p-2 animate-in fade-in duration-700">
      {modules.map(mod => (
        <ConnectionCard 
          key={mod.id}
          title={mod.title}
          icon={mod.icon}
          color={mod.color}
          url={mod.url}
          onExpand={() => setExpandedModule(mod.id)}
          headerAction={mod.id === 'gmail' ? (
            <Button 
              variant="ghost" size="sm" 
              className="h-6 px-2 text-[7px] border border-white/10 hover:bg-white/5 rounded-md uppercase tracking-widest text-muted-foreground"
              onClick={(e) => { e.stopPropagation(); toast({ title: "HISTORY_PURGE", description: "Limpiando visualmente notificaciones locales..." }); }}
            >
              Purgar Historial
            </Button>
          ) : null}
        >
          {renderContent(mod.id)}
        </ConnectionCard>
      ))}

      <Dialog open={!!expandedModule} onOpenChange={() => setExpandedModule(null)}>
        <DialogContent className="max-w-4xl glass-panel border-white/10 bg-[#0A0618]/95 text-foreground overflow-hidden rounded-[24px]">
          <DialogHeader className="border-b border-white/10 pb-4">
            <DialogTitle className="flex items-center gap-3 text-xl tracking-[0.4em] font-headline">
              {modules.find(m => m.id === expandedModule)?.icon && (
                React.createElement(modules.find(m => m.id === expandedModule)!.icon, { className: cn("size-6", `text-${modules.find(m => m.id === expandedModule)?.color}`) })
              )}
              {modules.find(m => m.id === expandedModule)?.title}_EXPANDED_TERMINAL
            </DialogTitle>
          </DialogHeader>
          <div className="py-6">
            {expandedModule && renderContent(expandedModule, true)}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

