
"use client";

import React, { useState, useEffect } from "react";
import { 
  Mail, Calendar as CalendarIcon, Music, Send, Workflow, Youtube, 
  ExternalLink, Play, Pause, SkipForward, SkipBack, 
  RefreshCcw, Maximize2, Link, ShieldCheck, LogIn, Loader2, Key,
  Plus, Power, Volume2, VolumeX
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { N8nStatus } from "@/app/page";

interface ConnectionCardProps {
  id: string;
  title: string;
  icon: any;
  color: string;
  url: string;
  isConnected: boolean;
  onConnect: () => void;
  children: React.ReactNode;
  onExpand: () => void;
  footer?: React.ReactNode;
}

const ConnectionCard = ({ id, title, icon: Icon, color, url, isConnected, onConnect, children, onExpand, footer }: ConnectionCardProps) => {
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
      "glass-panel flex flex-col border border-white/10 transition-all duration-500 group relative overflow-hidden rounded-[24px] bg-[#0A0618]/45 backdrop-blur-[14px] h-full",
      isConnected ? "opacity-100 saturate-100" : "opacity-60 saturate-50",
      `hover:border-${color}/30`
    )}>
      {/* HEADER TÁCTICO */}
      <div className="flex justify-between items-center border-b border-white/5 p-4 shrink-0 bg-black/20">
        <div className="flex flex-col gap-0.5 overflow-hidden">
          <h3 className={cn("text-[9px] font-headline tracking-[0.3em] uppercase flex items-center gap-2 truncate", isConnected ? `text-${color}` : "text-muted-foreground")}>
            <Icon className="size-3.5 shrink-0" /> {title}
          </h3>
          <div className="flex items-center gap-1.5">
            <div className={cn("size-1 rounded-full", isConnected ? "bg-secondary shadow-[0_0_8px_hsla(190,100%,50%,0.8)] animate-pulse" : "bg-red-500/40")} />
            <span className="text-[6px] uppercase tracking-widest text-muted-foreground/40 font-code truncate">
              {isConnected ? "ENLAZADO" : "DESVINCULADO"}
            </span>
          </div>
        </div>
        <div className="flex gap-1.5 items-center shrink-0">
          {!isConnected ? (
            <Button 
              variant="ghost"
              size="icon" 
              onClick={onConnect}
              className="size-7 rounded-lg bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
              title="Vincular"
            >
              <Link className="size-3.5" />
            </Button>
          ) : (
            <div className="flex gap-1 border-l border-white/10 pl-1.5">
              <Button 
                variant="ghost" size="icon" 
                className="size-7 rounded-lg text-muted-foreground/40 hover:text-foreground hover:bg-white/5"
                onClick={onExpand}
              >
                <Maximize2 className="size-3" />
              </Button>
              <Button 
                variant="ghost" size="icon" 
                className="size-7 rounded-lg text-muted-foreground/40 hover:text-foreground hover:bg-white/5"
                onClick={openApp}
              >
                <ExternalLink className="size-3" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* CONTENIDO CON SCROLL INTERNO */}
      <div className="flex-1 overflow-hidden relative flex flex-col bg-black/10">
        {isConnected ? (
          <ScrollArea className="flex-1 px-4 py-3 custom-scrollbar">
             {children}
          </ScrollArea>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-6 text-center space-y-4">
            <div className="relative opacity-20">
              <Icon className="size-10" />
            </div>
            <div className="space-y-1">
              <p className="text-[7px] uppercase tracking-[0.3em] font-headline text-primary/60">AUTORIZACIÓN_PENDIENTE</p>
            </div>
          </div>
        )}
        
        {footer && isConnected && (
          <div className="p-3 bg-gradient-to-t from-[#0A0618] via-[#0A0618]/95 to-transparent backdrop-blur-md border-t border-white/5 z-10 shrink-0">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
};

export function ConnectionsDashboard({ onLogAdd, onN8nStatusUpdate }: { onLogAdd: (m: string, t: string) => void, onN8nStatusUpdate: (s: N8nStatus) => void }) {
  const { toast } = useToast();
  const [isPlaying, setIsPlaying] = useState(false);
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const [isYoutubeMuted, setIsYoutubeMuted] = useState(false);
  
  const [authService, setAuthService] = useState<string | null>(null);
  const [isAuthProcessing, setIsAuthProcessing] = useState(false);
  const [telegramToken, setTelegramToken] = useState("");

  const [connectedServices, setConnectedServices] = useState<Record<string, boolean>>({
    gmail: false,
    spotify: false,
    calendar: false,
    telegram: false,
    n8n: false,
    youtube: false,
  });

  const [flows, setFlows] = useState([
    { id: 'f1', name: "Orchestrator_v2", status: true },
    { id: 'f2', name: "Flow_Backup_Daily", status: true },
    { id: 'f3', name: "Security_Audit", status: false },
    { id: 'f4', name: "Webhook_Ingress", status: true },
  ]);

  const toggleFlow = (id: string) => {
    setFlows(prev => prev.map(f => f.id === id ? { ...f, status: !f.status } : f));
  };

  const handleConnectRequest = (id: string) => {
    setAuthService(id);
  };

  const handleAuthSubmit = async () => {
    setIsAuthProcessing(true);
    
    if (authService === 'telegram') {
      if (!telegramToken.includes(':')) {
        toast({ title: "ERROR_SINTAXIS", description: "Formato de token Telegram no válido.", variant: "destructive" });
        setIsAuthProcessing(false);
        return;
      }
      try {
        const res = await fetch(`https://api.telegram.org/bot${telegramToken}/getMe`);
        const data = await res.json();
        if (data.ok) {
          setConnectedServices(prev => ({ ...prev, telegram: true }));
          onLogAdd(`BOT TELEGRAM ENLAZADO: @${data.result.username}`, "success");
          toast({ title: "VINCULACIÓN_EXITOSA", description: `Bot @${data.result.username} conectado.` });
        } else {
          toast({ title: "ERROR_HANDSHAKE", description: "Token rechazado por servidores Telegram.", variant: "destructive" });
        }
      } catch (e) {
        toast({ title: "FALLO_RED", description: "No se pudo conectar con el gateway de Telegram.", variant: "destructive" });
      }
    } else {
      await new Promise(r => setTimeout(r, 2000));
      setConnectedServices(prev => ({ ...prev, [authService!]: true }));
      onLogAdd(`${authService!.toUpperCase()} VINCULADO CORRECTAMENTE`, "success");
      toast({ title: "VINCULACIÓN_INICIADA", description: "Sincronizando nodo..." });
    }

    setIsAuthProcessing(false);
    setAuthService(null);
    setTelegramToken("");
  };

  const modules = [
    { id: 'gmail', title: 'GMAIL', icon: Mail, color: 'primary', url: 'https://mail.google.com' },
    { id: 'spotify', title: 'SPOTIFY', icon: Music, color: 'green-500', url: 'https://open.spotify.com' },
    { id: 'calendar', title: 'CALENDAR', icon: CalendarIcon, color: 'blue-400', url: 'https://calendar.google.com' },
    { id: 'telegram', title: 'TELEGRAM', icon: Send, color: 'sky-400', url: 'https://web.telegram.org' },
    { id: 'n8n', title: 'N8N', icon: Workflow, color: 'orange-500', url: '#' },
    { id: 'youtube', title: 'YOUTUBE', icon: Youtube, color: 'red-500', url: 'https://youtube.com' },
  ];

  const renderContent = (id: string) => {
    switch (id) {
      case 'gmail':
        return (
          <div className="space-y-2">
            {[
              { id: 1, from: "Alertas_AWS", sub: "Uso CPU 98% Crítico", time: "10:24", urgent: true },
              { id: 2, from: "n8n_Orch", sub: "Flow: Backup_Daily Complete", time: "09:15", urgent: false },
              { id: 3, from: "GitHub", sub: "New Pull Request #442", time: "08:45", urgent: false },
            ].map(mail => (
              <div key={mail.id} className={cn(
                "p-2 bg-white/5 border border-white/5 rounded-lg hover:bg-primary/5 transition-all cursor-default",
                mail.urgent && "border-l-2 border-l-red-500"
              )}>
                <div className="flex justify-between text-[7px] mb-0.5">
                  <span className="text-secondary font-bold uppercase truncate pr-1">{mail.from}</span>
                  <span className="text-muted-foreground font-code shrink-0">{mail.time}</span>
                </div>
                <div className="text-[8px] text-foreground/70 truncate uppercase tracking-tighter">{mail.sub}</div>
              </div>
            ))}
          </div>
        );
      case 'spotify':
        return (
          <div className="flex flex-col gap-4 py-1">
            <div className="flex items-center gap-3">
              <div className="size-14 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center relative overflow-hidden shrink-0">
                 <Music className="text-green-500/20 size-6" />
                 {isPlaying && <div className="absolute bottom-1 left-0 w-full flex justify-center gap-0.5 h-4 px-1">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="w-0.5 bg-green-500/60 animate-pulse h-full" />
                    ))}
                 </div>}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[8px] font-bold text-foreground uppercase tracking-widest truncate">Cyberpunk_Atmosphere</div>
                <div className="text-[7px] text-muted-foreground uppercase tracking-widest truncate">Synth_Wave_Engine</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-4">
                <Button variant="ghost" size="icon" className="size-8 text-white/40"><SkipBack className="size-4" /></Button>
                <Button onClick={() => setIsPlaying(!isPlaying)} variant="ghost" size="icon" className="size-10 bg-green-500/20 text-green-500 rounded-xl">
                  {isPlaying ? <Pause className="size-5" /> : <Play className="size-5" />}
                </Button>
                <Button variant="ghost" size="icon" className="size-8 text-white/40"><SkipForward className="size-4" /></Button>
            </div>
          </div>
        );
      case 'calendar':
        return (
          <div className="flex flex-col gap-3">
            <div className="bg-black/40 border border-white/10 rounded-xl p-2 font-code text-[6px]">
              <div className="grid grid-cols-7 gap-0.5 text-center text-[5px] text-muted-foreground mb-1 uppercase font-bold">
                {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => <div key={d}>{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-0.5">
                {[...Array(31)].map((_, i) => (
                  <div key={i} className={cn("size-4 flex items-center justify-center rounded-sm border", i + 1 === 28 ? "bg-blue-400/20 border-blue-400 text-blue-400" : "border-transparent text-foreground/30")}>
                    {i + 1}
                  </div>
                ))}
              </div>
            </div>
          </div>
        );
      case 'telegram':
        return (
          <div className="space-y-2 font-code">
            {[
              { user: "SYS", msg: "Acceso autorizado", type: "system" },
              { user: "IA", msg: "Sistemas nominales", type: "ai" },
            ].map((msg, i) => (
              <div key={i} className="flex flex-col gap-0.5">
                <span className={cn("text-[6px] font-bold uppercase", msg.type === 'system' ? 'text-sky-400' : 'text-muted-foreground')}>{msg.user}</span>
                <p className="text-[8px] text-foreground/80 bg-white/5 p-1.5 rounded-lg border-l-2 border-white/10 leading-relaxed">{msg.msg}</p>
              </div>
            ))}
          </div>
        );
      case 'n8n':
        return (
          <div className="space-y-1.5">
               {flows.map((flow) => (
                 <div key={flow.id} className="p-2 bg-black/40 border border-white/5 rounded-lg flex items-center justify-between">
                    <span className="text-[8px] font-code text-foreground/80 uppercase truncate pr-1">{flow.name}</span>
                    <Switch checked={flow.status} onCheckedChange={() => toggleFlow(flow.id)} className="scale-50 shrink-0" />
                 </div>
               ))}
          </div>
        );
      case 'youtube':
        return (
          <div className="space-y-3 py-1">
             <div className="aspect-video w-full rounded-xl bg-black/60 border border-white/10 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-red-600/5" />
                <Play className="size-6 text-red-600" />
             </div>
             <div className="text-[8px] font-bold uppercase truncate text-center tracking-widest">Ambient_Cyberpunk</div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="w-full h-full overflow-hidden flex flex-col items-center">
      <div className="w-full max-w-[1400px] h-full pt-2 pb-6 px-8 flex flex-col gap-4 animate-in fade-in duration-1000">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 grid-rows-2 gap-4 flex-1 overflow-hidden pb-4">
          {modules.map(mod => (
            <div key={mod.id} className="h-full">
              <ConnectionCard 
                id={mod.id}
                title={mod.title}
                icon={mod.icon}
                color={mod.color}
                url={mod.url}
                isConnected={connectedServices[mod.id]}
                onConnect={() => handleConnectRequest(mod.id)}
                onExpand={() => setExpandedModule(mod.id)}
              >
                {renderContent(mod.id)}
              </ConnectionCard>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={!!authService} onOpenChange={() => !isAuthProcessing && setAuthService(null)}>
        <DialogContent className="max-w-md glass-panel border-white/10 bg-[#0A0618]/95 text-foreground rounded-[32px] p-6 shadow-2xl">
          <DialogHeader className="items-center text-center space-y-4">
            <div className="size-16 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center">
               {authService && (authService === 'gmail' || authService === 'youtube' || authService === 'calendar' ? <LogIn className="size-6 text-primary" /> : <ShieldCheck className="size-6 text-primary" />)}
            </div>
            <DialogTitle className="text-lg tracking-[0.2em] font-headline uppercase text-primary">Protocolo_Enlace</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 mt-6">
            {authService === 'telegram' ? (
              <Input 
                type="password" 
                placeholder="TOKEN_BOTFATHER" 
                className="bg-black/40 border-white/10 text-[10px] text-center"
                value={telegramToken}
                onChange={(e) => setTelegramToken(e.target.value)}
              />
            ) : (
              <p className="text-[9px] text-muted-foreground uppercase text-center">Iniciando intercambio de tokens para {authService?.toUpperCase()}...</p>
            )}
            
            <Button 
              onClick={handleAuthSubmit}
              disabled={isAuthProcessing}
              className="w-full h-10 rounded-xl bg-primary text-primary-foreground uppercase font-bold text-[9px] tracking-widest"
            >
              {isAuthProcessing ? <Loader2 className="size-4 animate-spin" /> : "CONCEDER_ACCESO"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
