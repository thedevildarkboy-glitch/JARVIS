
"use client";

import React, { useState } from "react";
import { 
  Mail, Calendar as CalendarIcon, Music, Send, Workflow, Youtube, 
  ExternalLink, Play, Pause, SkipForward, SkipBack, 
  CheckCircle2, AlertCircle, RefreshCcw, Maximize2, X,
  UserCheck, Bell
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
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
}

const ConnectionCard = ({ title, icon: Icon, color, url, children, onExpand }: ConnectionCardProps) => {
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
      "glass-panel p-4 flex flex-col gap-3 border border-white/5 transition-all group relative overflow-hidden",
      `hover:border-${color}/30`
    )}>
      <div className="flex justify-between items-center border-b border-white/5 pb-2">
        <h3 className={cn("text-[9px] font-headline tracking-[0.3em] uppercase flex items-center gap-2", `text-${color}`)}>
          <Icon className="size-3" /> {title}_TERMINAL
        </h3>
        <div className="flex gap-1">
          <Button 
            variant="ghost" size="icon" 
            className={cn("size-7 transition-all duration-300", `text-${color}/40 hover:text-${color} hover:bg-${color}/10`)}
            onClick={onExpand}
          >
            <Maximize2 className="size-3.5" />
          </Button>
          <Button 
            variant="ghost" size="icon" 
            className={cn("size-7 transition-all duration-300", `text-${color}/40 hover:text-${color} hover:bg-${color}/10`)}
            onClick={openApp}
          >
            <ExternalLink className="size-3.5" />
          </Button>
        </div>
      </div>
      {children}
    </div>
  );
};

export function ConnectionsDashboard() {
  const [isPlaying, setIsPlaying] = useState(false);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [date, setDate] = useState<Date | undefined>(new Date());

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
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex items-center justify-between px-2 py-1 bg-primary/5 border border-primary/10 rounded-sm">
               <span className="text-[7px] text-primary/60 uppercase tracking-widest font-bold">User: alter_core_node</span>
               <UserCheck className="size-2.5 text-primary" />
            </div>
            <ScrollArea className={isExpanded ? "h-[400px]" : "h-[120px]"}>
              <div className="space-y-2 pr-2">
                {[
                  { id: 1, from: "Alertas_AWS", sub: "Uso CPU 98% Crítico", time: "10:24", urgent: true },
                  { id: 2, from: "n8n_Orch", sub: "Flow: Backup_Daily Complete", time: "09:15", urgent: false },
                  { id: 3, from: "GitHub", sub: "New Pull Request #442", time: "08:45", urgent: false },
                  { id: 4, from: "Soporte_Firebase", sub: "Actualización de Reglas", time: "昨天", urgent: false },
                ].map(mail => (
                  <div key={mail.id} className={cn(
                    "p-2 bg-white/5 border border-white/5 rounded-sm hover:bg-primary/5 transition-all cursor-default relative overflow-hidden",
                    mail.urgent && "border-l-2 border-l-red-500"
                  )}>
                    <div className="flex justify-between text-[8px] mb-0.5">
                      <span className="text-secondary font-bold uppercase">{mail.from}</span>
                      <span className="text-muted-foreground font-code">{mail.time}</span>
                    </div>
                    <div className="text-[9px] text-foreground/70 truncate uppercase tracking-tighter">{mail.sub}</div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        );
      case 'spotify':
        return (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-2">
            <div className={cn(
              "bg-white/5 border border-white/10 rounded-lg flex items-center justify-center relative group-hover:scale-105 transition-transform overflow-hidden",
              isExpanded ? "size-48" : "size-24"
            )}>
               <Music className={cn("text-green-500/20", isExpanded ? "size-20" : "size-10")} />
               <div className="absolute inset-0 bg-gradient-to-t from-green-500/10 to-transparent" />
               {isPlaying && <div className="absolute bottom-2 left-0 w-full flex justify-center gap-0.5 px-2">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="w-1 bg-green-500/60 animate-pulse" style={{ height: `${20+Math.random()*60}%`, animationDelay: `${i*0.1}s` }} />
                  ))}
               </div>}
            </div>
            <div className="text-center">
              <div className="text-[10px] font-bold text-foreground uppercase tracking-[0.2em]">Cyberpunk_Atmosphere_v4</div>
              <div className="text-[8px] text-muted-foreground uppercase tracking-widest">Synth_Wave_Engine</div>
            </div>
            <div className="flex items-center gap-4">
              <Button variant="ghost" size="icon" className="size-8 text-white/40 hover:text-white"><SkipBack className="size-4" /></Button>
              <Button 
                onClick={() => setIsPlaying(!isPlaying)}
                variant="ghost" size="icon" className="size-10 bg-green-500/20 text-green-500 rounded-full hover:bg-green-500/30 shadow-[0_0_15px_rgba(34,197,94,0.2)]"
              >
                {isPlaying ? <Pause className="size-5" /> : <Play className="size-5" />}
              </Button>
              <Button variant="ghost" size="icon" className="size-8 text-white/40 hover:text-white"><SkipForward className="size-4" /></Button>
            </div>
          </div>
        );
      case 'calendar':
        return (
          <div className="flex-1 flex flex-col gap-4">
             <div className="bg-black/40 border border-white/5 rounded-sm p-1">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border-none scale-90 origin-top"
                />
             </div>
             {isExpanded && (
               <div className="space-y-2 mt-4">
                  <div className="text-[8px] text-primary uppercase tracking-widest font-headline">Próximos Eventos:</div>
                  {[
                    { time: "14:00", event: "FIREWALL_UPDATE" },
                    { time: "16:30", event: "AI_PROTOCOL_REVIEW" },
                  ].map((ev, i) => (
                    <div key={i} className="p-2 bg-white/5 border border-white/5 rounded-sm text-[9px] flex justify-between">
                      <span className="text-blue-400 font-bold">{ev.time}</span>
                      <span className="text-muted-foreground">{ev.event}</span>
                    </div>
                  ))}
               </div>
             )}
          </div>
        );
      case 'telegram':
        return (
          <div className="flex-1 flex flex-col gap-3">
            <div className="flex items-center gap-2 px-2 py-1 bg-sky-500/5 border border-sky-500/10 rounded-sm">
               <div className="size-2 rounded-full bg-sky-500 animate-pulse" />
               <span className="text-[7px] text-sky-400 uppercase tracking-widest font-bold">Node: telegram_remote_bridge</span>
            </div>
            <ScrollArea className={isExpanded ? "h-[400px]" : "h-[120px]"}>
              <div className="space-y-3 font-code">
                {[
                  { user: "BOT_ADMIN", msg: "Acceso autorizado en sector 7", type: "system" },
                  { user: "DEV_01", msg: "¿Estado del núcleo?", type: "user" },
                  { user: "ALTER_IA", msg: "Sistemas nominales", type: "ai" },
                ].map((msg, i) => (
                  <div key={i} className="flex flex-col gap-0.5">
                    <span className={cn(
                      "text-[7px] font-bold uppercase",
                      msg.type === 'system' ? 'text-sky-400' : msg.type === 'ai' ? 'text-primary' : 'text-muted-foreground'
                    )}>{msg.user}</span>
                    <p className="text-[9px] text-foreground/80 lowercase bg-white/5 p-1.5 rounded-sm border-l border-white/10">
                      {msg.msg}
                    </p>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </div>
        );
      case 'n8n':
        return (
          <div className="flex-1 flex flex-col gap-2">
            <div className="flex justify-between items-center text-[8px] px-2 uppercase tracking-widest text-orange-500 font-bold mb-1">
              <span>Orchestrator_v2</span>
              <Bell className="size-2.5" />
            </div>
            <div className="space-y-2">
               {[
                 { name: "Flow_Backup_Daily", status: "success", icon: CheckCircle2 },
                 { name: "Bot_Auto_Reply", status: "process", icon: RefreshCcw },
                 { name: "Security_Audit", status: "error", icon: AlertCircle },
                 { name: "Webhook_Ingress", status: "success", icon: CheckCircle2 },
               ].map((flow, i) => (
                 <div key={i} className="p-2 bg-black/40 border border-white/5 flex items-center justify-between hover:bg-orange-500/5 transition-colors">
                    <span className="text-[8px] font-code text-muted-foreground uppercase">{flow.name}</span>
                    <flow.icon className={cn(
                      "size-3",
                      flow.status === 'success' ? 'text-secondary' : 
                      flow.status === 'process' ? 'text-yellow-500 animate-spin' : 'text-destructive'
                    )} />
                 </div>
               ))}
            </div>
          </div>
        );
      case 'youtube':
        return (
          <div className="flex-1 flex flex-col gap-3 py-1">
             <div className="aspect-video w-full rounded-sm bg-black/60 border border-white/5 flex items-center justify-center group-hover:border-red-500/20 transition-colors relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/yt/400/225')] bg-cover opacity-20 grayscale hover:grayscale-0 transition-all duration-500" />
                <div className="size-10 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/40 group-hover:scale-110 transition-transform relative z-10">
                  <Play className="size-5 fill-white text-white" />
                </div>
             </div>
             <div className="space-y-1 px-1">
                <div className="text-[9px] font-bold uppercase truncate text-foreground/80">Ambient_Cyberpunk_Music_24/7</div>
                <div className="flex items-center justify-between text-[7px] text-muted-foreground font-code">
                   <span>LIVE // 2.4K WATCHING</span>
                   <span className="text-red-500 animate-pulse font-bold">● REC</span>
                </div>
             </div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-full grid grid-cols-3 grid-rows-2 gap-4 p-2 animate-in fade-in duration-700">
      {modules.map(mod => (
        <ConnectionCard 
          key={mod.id}
          title={mod.title}
          icon={mod.icon}
          color={mod.color}
          url={mod.url}
          onExpand={() => setExpandedModule(mod.id)}
        >
          {renderContent(mod.id)}
        </ConnectionCard>
      ))}

      <Dialog open={!!expandedModule} onOpenChange={() => setExpandedModule(null)}>
        <DialogContent className="max-w-4xl glass-panel border-white/10 bg-black/90 text-foreground overflow-hidden">
          <DialogHeader className="border-b border-white/10 pb-4">
            <DialogTitle className="flex items-center gap-3 text-xl tracking-[0.3em] font-headline">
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
