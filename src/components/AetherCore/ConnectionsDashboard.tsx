
"use client";

import React, { useState } from "react";
import { 
  Mail, Calendar, Music, Send, Workflow, Youtube, 
  ExternalLink, Play, Pause, SkipForward, SkipBack, 
  CheckCircle2, AlertCircle, RefreshCcw
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

export function ConnectionsDashboard() {
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);

  const openApp = (url: string, name: string) => {
    if (!url || url === "#") {
        toast({
            variant: "destructive",
            title: "Error de Nodo",
            description: `El endpoint para ${name} no ha sido configurado.`,
          });
        return;
    }
    window.open(url, '_blank');
    toast({
      title: "Protocolo de Enlace",
      description: `Sincronizando con terminal externa de ${name}...`,
    });
  };

  return (
    <div className="w-full h-full grid grid-cols-3 grid-rows-2 gap-4 p-2 animate-in fade-in duration-700">
      
      {/* GMAIL */}
      <div className="glass-panel p-4 flex flex-col gap-3 border border-white/5 hover:border-primary/20 transition-all group relative overflow-hidden">
        <div className="flex justify-between items-center border-b border-white/5 pb-2">
          <h3 className="text-[9px] font-headline tracking-[0.3em] text-primary uppercase flex items-center gap-2">
            <Mail className="size-3" /> GMAIL_TERMINAL
          </h3>
          <Button 
            variant="ghost" size="icon" 
            className="size-7 text-primary/40 hover:text-primary hover:bg-primary/20 hover:shadow-[0_0_15px_rgba(181,123,255,0.3)] transition-all duration-300"
            onClick={() => openApp("https://mail.google.com", "Gmail")}
          >
            <ExternalLink className="size-3.5" />
          </Button>
        </div>
        <ScrollArea className="flex-1 pr-2">
          <div className="space-y-2">
            {[
              { id: 1, from: "Alertas_AWS", sub: "Uso CPU 98%", time: "10:24" },
              { id: 2, from: "n8n_Orch", sub: "Flow Complete", time: "09:15" },
              { id: 3, from: "GitHub", sub: "Pull Request", time: "08:45" },
            ].map(mail => (
              <div key={mail.id} className="p-2 bg-white/5 border border-white/5 rounded-sm hover:bg-primary/5 transition-all cursor-default">
                <div className="flex justify-between text-[8px] mb-0.5">
                  <span className="text-secondary font-bold">{mail.from}</span>
                  <span className="text-muted-foreground">{mail.time}</span>
                </div>
                <div className="text-[9px] text-foreground/70 truncate">{mail.sub}</div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* SPOTIFY */}
      <div className="glass-panel p-4 flex flex-col gap-3 border border-white/5 hover:border-green-500/20 transition-all group relative overflow-hidden">
        <div className="flex justify-between items-center border-b border-white/5 pb-2">
          <h3 className="text-[9px] font-headline tracking-[0.3em] text-green-500 uppercase flex items-center gap-2">
            <Music className="size-3" /> SPOTIFY_NODE
          </h3>
          <Button 
            variant="ghost" size="icon" 
            className="size-7 text-green-500/40 hover:text-green-500 hover:bg-green-500/20 hover:shadow-[0_0_15px_rgba(34,197,94,0.3)] transition-all duration-300"
            onClick={() => openApp("https://open.spotify.com", "Spotify")}
          >
            <ExternalLink className="size-3.5" />
          </Button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <div className="size-24 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center relative group-hover:scale-105 transition-transform">
             <Music className="size-10 text-green-500/20" />
             <div className="absolute inset-0 bg-gradient-to-t from-green-500/10 to-transparent" />
          </div>
          <div className="text-center">
            <div className="text-[10px] font-bold text-foreground uppercase tracking-widest">Cyberpunk_Atmosphere</div>
            <div className="text-[8px] text-muted-foreground uppercase">Synth_Wave_Artist</div>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" className="size-8 text-white/40 hover:text-white"><SkipBack className="size-4" /></Button>
            <Button 
              onClick={() => setIsPlaying(!isPlaying)}
              variant="ghost" size="icon" className="size-10 bg-green-500/20 text-green-500 rounded-full hover:bg-green-500/30"
            >
              {isPlaying ? <Pause className="size-5" /> : <Play className="size-5" />}
            </Button>
            <Button variant="ghost" size="icon" className="size-8 text-white/40 hover:text-white"><SkipForward className="size-4" /></Button>
          </div>
        </div>
      </div>

      {/* CALENDAR */}
      <div className="glass-panel p-4 flex flex-col gap-3 border border-white/5 hover:border-blue-500/20 transition-all group relative overflow-hidden">
        <div className="flex justify-between items-center border-b border-white/5 pb-2">
          <h3 className="text-[9px] font-headline tracking-[0.3em] text-blue-400 uppercase flex items-center gap-2">
            <Calendar className="size-3" /> CALENDAR_SYNC
          </h3>
          <Button 
            variant="ghost" size="icon" 
            className="size-7 text-blue-500/40 hover:text-blue-500 hover:bg-blue-500/20 hover:shadow-[0_0_15px_rgba(59,130,246,0.3)] transition-all duration-300"
            onClick={() => openApp("https://calendar.google.com", "Calendar")}
          >
            <ExternalLink className="size-3.5" />
          </Button>
        </div>
        <ScrollArea className="flex-1">
          <div className="space-y-3 font-code text-[9px]">
            {[
              { time: "14:00", event: "FIREWALL_UPDATE", active: true },
              { time: "16:30", event: "AI_PROTOCOL_REVIEW", active: false },
              { time: "18:00", event: "REMOTE_NODE_SYNC", active: false },
            ].map((ev, i) => (
              <div key={i} className={cn("flex items-center gap-3", ev.active ? "text-primary" : "text-muted-foreground")}>
                <span className="w-10">{ev.time}</span>
                <span className="opacity-20">|</span>
                <span className="truncate">{ev.event}</span>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>

      {/* TELEGRAM */}
      <div className="glass-panel p-4 flex flex-col gap-3 border border-white/5 hover:border-sky-500/20 transition-all group relative overflow-hidden">
        <div className="flex justify-between items-center border-b border-white/5 pb-2">
          <h3 className="text-[9px] font-headline tracking-[0.3em] text-sky-400 uppercase flex items-center gap-2">
            <Send className="size-3" /> TELEGRAM_REMOTE
          </h3>
          <Button 
            variant="ghost" size="icon" 
            className="size-7 text-sky-500/40 hover:text-sky-500 hover:bg-sky-500/20 hover:shadow-[0_0_15px_rgba(14,165,233,0.3)] transition-all duration-300"
            onClick={() => openApp("https://web.telegram.org", "Telegram")}
          >
            <ExternalLink className="size-3.5" />
          </Button>
        </div>
        <div className="flex-1 flex flex-col items-center justify-center opacity-40 border border-dashed border-white/5 rounded-sm bg-black/40">
           <Send className="size-8 mb-2 text-sky-500 group-hover:animate-bounce" />
           <p className="text-[7px] uppercase tracking-widest text-center px-4">En espera de flujo de datos n8n...</p>
        </div>
      </div>

      {/* n8n */}
      <div className="glass-panel p-4 flex flex-col gap-3 border border-white/5 hover:border-orange-500/20 transition-all group relative overflow-hidden">
        <div className="flex justify-between items-center border-b border-white/5 pb-2">
          <h3 className="text-[9px] font-headline tracking-[0.3em] text-orange-500 uppercase flex items-center gap-2">
            <Workflow className="size-3" /> n8n_ORCHESTRATOR
          </h3>
          <Button 
            variant="ghost" size="icon" 
            className="size-7 text-orange-500/40 hover:text-orange-500 hover:bg-orange-500/20 hover:shadow-[0_0_15px_rgba(249,115,22,0.3)] transition-all duration-300"
            onClick={() => openApp("#", "n8n Instance")}
          >
            <ExternalLink className="size-3.5" />
          </Button>
        </div>
        <div className="flex-1 space-y-2">
           <div className="p-2 bg-black/40 border border-white/5 flex items-center justify-between">
              <span className="text-[8px] font-code text-muted-foreground uppercase">Flow_Backup_Daily</span>
              <CheckCircle2 className="size-3 text-secondary" />
           </div>
           <div className="p-2 bg-black/40 border border-white/5 flex items-center justify-between">
              <span className="text-[8px] font-code text-muted-foreground uppercase">Bot_Auto_Reply</span>
              <RefreshCcw className="size-3 text-yellow-500 animate-spin" />
           </div>
           <div className="p-2 bg-black/40 border border-white/5 flex items-center justify-between">
              <span className="text-[8px] font-code text-muted-foreground uppercase">Security_Audit</span>
              <AlertCircle className="size-3 text-destructive" />
           </div>
        </div>
      </div>

      {/* YOUTUBE */}
      <div className="glass-panel p-4 flex flex-col gap-3 border border-white/5 hover:border-red-500/20 transition-all group relative overflow-hidden">
        <div className="flex justify-between items-center border-b border-white/5 pb-2">
          <h3 className="text-[9px] font-headline tracking-[0.3em] text-red-500 uppercase flex items-center gap-2">
            <Youtube className="size-3" /> YOUTUBE_INTERFACE
          </h3>
          <Button 
            variant="ghost" size="icon" 
            className="size-7 text-red-500/40 hover:text-red-500 hover:bg-red-500/20 hover:shadow-[0_0_15px_rgba(239,68,68,0.3)] transition-all duration-300"
            onClick={() => openApp("https://youtube.com", "YouTube")}
          >
            <ExternalLink className="size-3.5" />
          </Button>
        </div>
        <div className="flex-1 rounded-sm bg-black/60 border border-white/5 flex items-center justify-center group-hover:border-red-500/20 transition-colors">
          <div className="size-10 bg-red-600 rounded-lg flex items-center justify-center shadow-lg shadow-red-900/40 group-hover:scale-110 transition-transform">
            <Play className="size-5 fill-white text-white" />
          </div>
        </div>
      </div>

    </div>
  );
}
