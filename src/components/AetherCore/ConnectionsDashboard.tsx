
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
      "glass-panel flex flex-col border border-white/10 transition-all duration-500 group relative overflow-hidden rounded-[24px] bg-[#0A0618]/45 backdrop-blur-[14px] h-full min-h-[350px]",
      isConnected ? "opacity-100 saturate-100" : "opacity-60 saturate-50",
      `hover:border-${color}/30`
    )}>
      {/* HEADER TÁCTICO */}
      <div className="flex justify-between items-center border-b border-white/5 p-5 shrink-0 bg-black/20">
        <div className="flex flex-col gap-1 overflow-hidden">
          <h3 className={cn("text-[10px] font-headline tracking-[0.4em] uppercase flex items-center gap-2 truncate", isConnected ? `text-${color}` : "text-muted-foreground")}>
            <Icon className="size-3.5 shrink-0" /> {title}
          </h3>
          <div className="flex items-center gap-1.5">
            <div className={cn("size-1.5 rounded-full transition-all duration-500", isConnected ? "bg-secondary shadow-[0_0_8px_hsla(190,100%,50%,0.8)] animate-pulse" : "bg-red-500/40")} />
            <span className="text-[7px] uppercase tracking-widest text-muted-foreground font-code truncate">
              {isConnected ? "ESTADO: ENLAZADO" : "ESTADO: DESVINCULADO"}
            </span>
          </div>
        </div>
        <div className="flex gap-2 items-center shrink-0">
          {!isConnected ? (
            <Button 
              variant="ghost"
              size="icon" 
              onClick={onConnect}
              className="size-8 rounded-lg bg-primary/20 text-primary border border-primary/30 hover:bg-primary/30"
              title="Vincular Nodo"
            >
              <Link className="size-4" />
            </Button>
          ) : (
            <div className="flex gap-1 border-l border-white/10 pl-2">
              <Button 
                variant="ghost" size="icon" 
                className="size-8 rounded-lg text-muted-foreground/40 hover:text-foreground hover:bg-white/5"
                onClick={onExpand}
              >
                <Maximize2 className="size-3.5" />
              </Button>
              <Button 
                variant="ghost" size="icon" 
                className="size-8 rounded-lg text-muted-foreground/40 hover:text-foreground hover:bg-white/5"
                onClick={openApp}
              >
                <ExternalLink className="size-3.5" />
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* CONTENIDO CON SCROLL INTERNO */}
      <div className="flex-1 overflow-hidden relative flex flex-col bg-black/10">
        {isConnected ? (
          <ScrollArea className="flex-1 px-5 py-4 custom-scrollbar">
             {children}
          </ScrollArea>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-6">
            <div className="relative">
              <div className="absolute inset-0 bg-primary/20 blur-2xl rounded-full scale-150 animate-pulse" />
              <div className="relative p-6 rounded-full bg-black/40 border border-dashed border-white/10 opacity-30">
                <Icon className="size-12" />
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-[10px] uppercase tracking-[0.3em] font-headline text-primary/80">Requiere Autorización_OAuth2</p>
              <p className="text-[8px] uppercase tracking-widest text-muted-foreground/40 font-code max-w-[200px] mx-auto leading-relaxed">
                El canal de datos está cerrado. Inicie el protocolo de enlace para recibir telemetría.
              </p>
            </div>
          </div>
        )}
        
        {footer && isConnected && (
          <div className="p-4 bg-gradient-to-t from-[#0A0618] via-[#0A0618]/95 to-transparent backdrop-blur-md border-t border-white/5 z-10 shrink-0">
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
    { id: 'f5', name: "Data_Sync_Node", status: true },
    { id: 'f6', name: "AI_Processing_Link", status: false },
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
    } else if (authService === 'gmail' || authService === 'youtube' || authService === 'calendar') {
      const clientId = "PLACEHOLDER_CLIENT_ID"; 
      const redirectUri = window.location.origin;
      const scope = "https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/youtube.readonly";
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&response_type=token&scope=${scope}`;
      
      window.open(authUrl, 'google_auth', 'width=500,height=600');
      
      await new Promise(r => setTimeout(r, 2000));
      setConnectedServices(prev => ({ ...prev, [authService]: true }));
      onLogAdd(`${authService.toUpperCase()} VINCULADO VIA GOOGLE_OAUTH2`, "success");
      toast({ title: "VINCULACIÓN_INICIADA", description: "Sincronizando con Google Cloud..." });
    } else if (authService === 'n8n') {
       onN8nStatusUpdate('linking');
       await new Promise(r => setTimeout(r, 1500));
       setConnectedServices(prev => ({ ...prev, n8n: true }));
       onN8nStatusUpdate('connected');
       onLogAdd("CANAL DE ORQUESTACIÓN n8n ACTIVO", "success");
       toast({ title: "WEBHOOK_OK", description: "Enlace n8n establecido." });
    } else if (authService === 'spotify') {
       window.open('https://accounts.spotify.com/authorize?client_id=PLACEHOLDER&response_type=code&redirect_uri=' + window.location.origin, 'spotify_auth', 'width=500,height=600');
       await new Promise(r => setTimeout(r, 2000));
       setConnectedServices(prev => ({ ...prev, spotify: true }));
       onLogAdd("SPOTIFY AUDIO NODE ACTIVADO", "success");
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
          <div className="space-y-3">
            <div className="flex items-center justify-between px-3 py-1.5 bg-primary/5 border border-primary/10 rounded-lg">
               <span className="text-[8px] text-primary/60 uppercase tracking-widest font-bold truncate">Gateway: NODE_AUTH_OK</span>
               <ShieldCheck className="size-3 text-primary shrink-0" />
            </div>
            <div className="space-y-2">
              {[
                { id: 1, from: "Alertas_AWS", sub: "Uso CPU 98% Crítico", time: "10:24", urgent: true },
                { id: 2, from: "n8n_Orch", sub: "Flow: Backup_Daily Complete", time: "09:15", urgent: false },
                { id: 3, from: "GitHub", sub: "New Pull Request #442", time: "08:45", urgent: false },
                { id: 4, from: "Vercel", sub: "Deployment Successful", time: "07:30", urgent: false },
                { id: 5, from: "Stripe", sub: "New Subscription active", time: "06:12", urgent: false },
              ].map(mail => (
                <div key={mail.id} className={cn(
                  "p-3 bg-white/5 border border-white/5 rounded-xl hover:bg-primary/5 transition-all cursor-default relative overflow-hidden",
                  mail.urgent && "border-l-2 border-l-red-500"
                )}>
                  <div className="flex justify-between text-[8px] mb-1">
                    <span className="text-secondary font-bold uppercase truncate pr-2">{mail.from}</span>
                    <span className="text-muted-foreground font-code shrink-0">{mail.time}</span>
                  </div>
                  <div className="text-[9px] text-foreground/70 truncate uppercase tracking-tighter">{mail.sub}</div>
                </div>
              ))}
            </div>
          </div>
        );
      case 'spotify':
        return (
          <div className="flex flex-col gap-6 py-2">
            <div className="flex items-center gap-4">
              <div className="size-20 bg-white/5 border border-white/10 rounded-2xl flex items-center justify-center relative overflow-hidden shrink-0">
                 <Music className="text-green-500/20 size-8" />
                 {isPlaying && <div className="absolute bottom-1 left-0 w-full flex justify-center gap-0.5 px-2">
                    {[...Array(4)].map((_, i) => (
                      <div key={i} className="w-0.5 bg-green-500/60 animate-pulse h-full" />
                    ))}
                 </div>}
              </div>
              <div className="flex-1 min-w-0 space-y-1">
                <div className="text-[10px] font-bold text-foreground uppercase tracking-[0.2em] truncate">Cyberpunk_Atmosphere</div>
                <div className="text-[8px] text-muted-foreground uppercase tracking-widest truncate">Synth_Wave_Engine</div>
              </div>
            </div>
            <div className="flex items-center justify-center gap-6">
                <Button variant="ghost" size="icon" className="size-10 text-white/40 hover:text-white rounded-xl"><SkipBack className="size-5" /></Button>
                <Button 
                  onClick={() => setIsPlaying(!isPlaying)}
                  variant="ghost" size="icon" 
                  className="size-12 bg-green-500/20 text-green-500 rounded-2xl hover:bg-green-500/30"
                >
                  {isPlaying ? <Pause className="size-6" /> : <Play className="size-6" />}
                </Button>
                <Button variant="ghost" size="icon" className="size-10 text-white/40 hover:text-white rounded-xl"><SkipForward className="size-5" /></Button>
            </div>
            <div className="space-y-2 mt-4">
               <span className="text-[7px] text-muted-foreground uppercase tracking-[0.2em]">Siguiente en la cola</span>
               {[1, 2, 3].map(i => (
                 <div key={i} className="flex items-center gap-3 p-2 bg-white/5 rounded-lg border border-white/5">
                    <div className="size-6 bg-white/10 rounded flex items-center justify-center text-[8px] text-muted-foreground">0{i}</div>
                    <div className="text-[8px] uppercase tracking-widest text-foreground/60 truncate">Neural_Track_Pulse_0{i}</div>
                 </div>
               ))}
            </div>
          </div>
        );
      case 'calendar':
        return (
          <div className="flex flex-col gap-4">
            <div className="bg-black/40 border border-white/10 rounded-2xl p-4 font-code text-[8px]">
              <div className="grid grid-cols-7 gap-1 text-center text-[7px] text-muted-foreground mb-3 uppercase font-bold">
                {['L', 'M', 'X', 'J', 'V', 'S', 'D'].map(d => <div key={d}>{d}</div>)}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {[...Array(31)].map((_, i) => (
                  <div key={i} className={cn("size-6 flex items-center justify-center rounded-lg border", i + 1 === 28 ? "bg-blue-400/20 border-blue-400 text-blue-400 font-bold" : "border-transparent text-foreground/30")}>
                    {i + 1}
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-2 mt-2">
               <span className="text-[7px] text-muted-foreground uppercase tracking-[0.2em]">Eventos Hoy</span>
               {[
                 { time: "14:00", text: "Daily_Sync" },
                 { time: "16:30", text: "Security_Audit" },
                 { time: "18:00", text: "Node_Refactor" },
               ].map((ev, i) => (
                 <div key={i} className="flex items-center gap-3 p-2 bg-blue-400/5 rounded-lg border border-blue-400/10">
                    <span className="text-[8px] text-blue-400 font-bold">{ev.time}</span>
                    <span className="text-[8px] uppercase tracking-widest text-foreground/60">{ev.text}</span>
                 </div>
               ))}
            </div>
          </div>
        );
      case 'telegram':
        return (
          <div className="space-y-4">
            <div className="space-y-3 font-code">
              {[
                { user: "SYS_ADMIN", msg: "Acceso autorizado en sector 7", type: "system" },
                { user: "NODE_01", msg: "¿Estado del núcleo?", type: "user" },
                { user: "ALTER_IA", msg: "Sistemas nominales", type: "ai" },
                { user: "SYS_ADMIN", msg: "Iniciando protocolo de purga", type: "system" },
                { user: "ALTER_IA", msg: "Confirmado. Purga en 5s.", type: "ai" },
              ].map((msg, i) => (
                <div key={i} className="flex flex-col gap-1">
                  <span className={cn("text-[7px] font-bold uppercase", msg.type === 'system' ? 'text-sky-400' : 'text-muted-foreground')}>{msg.user}</span>
                  <p className="text-[9px] text-foreground/80 bg-white/5 p-2 rounded-xl border-l-2 border-white/10 leading-relaxed">{msg.msg}</p>
                </div>
              ))}
            </div>
          </div>
        );
      case 'n8n':
        return (
          <div className="space-y-2">
               {flows.map((flow) => (
                 <div key={flow.id} className="p-3 bg-black/40 border border-white/5 rounded-xl flex items-center justify-between">
                    <div className="flex flex-col gap-0.5 min-w-0">
                       <span className="text-[9px] font-code text-foreground/80 uppercase truncate pr-2">{flow.name}</span>
                       <span className="text-[6px] text-muted-foreground uppercase tracking-widest">{flow.status ? 'ACTIVE' : 'PAUSED'}</span>
                    </div>
                    <Switch checked={flow.status} onCheckedChange={() => toggleFlow(flow.id)} className="scale-75 shrink-0" />
                 </div>
               ))}
          </div>
        );
      case 'youtube':
        return (
          <div className="space-y-4 py-1">
             <div className="aspect-video w-full rounded-2xl bg-black/60 border border-white/10 flex items-center justify-center relative overflow-hidden">
                <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/yt/400/225')] bg-cover opacity-20 grayscale" />
                <div className="size-12 bg-red-600 rounded-2xl flex items-center justify-center shadow-lg relative z-10">
                  <Play className="size-6 fill-white text-white" />
                </div>
             </div>
             <div className="space-y-1">
               <div className="text-[10px] font-bold uppercase truncate text-foreground/80 tracking-widest text-center">Ambient_Cyberpunk_Music</div>
               <div className="flex items-center justify-center gap-2">
                 <div className="size-1.5 rounded-full bg-red-600 animate-pulse" />
                 <span className="text-[7px] text-red-600 font-bold uppercase tracking-widest">● LIVE</span>
                 <span className="text-[7px] text-muted-foreground uppercase tracking-widest">2.4K WATCHING</span>
               </div>
             </div>
             <div className="grid grid-cols-2 gap-2 mt-4">
                {[1, 2].map(i => (
                  <div key={i} className="aspect-video bg-white/5 rounded-lg border border-white/5 overflow-hidden relative">
                    <div className="absolute inset-0 bg-[url('https://picsum.photos/seed/yt2/200/120')] bg-cover opacity-20" />
                    <div className="absolute bottom-1 right-1 text-[6px] bg-black/60 px-1 rounded text-white font-code">12:45</div>
                  </div>
                ))}
             </div>
          </div>
        );
      default:
        return null;
    }
  };

  const getFooter = (id: string) => {
    switch (id) {
      case 'gmail':
        return (
          <Button className="w-full h-8 bg-primary/10 border border-primary/30 text-primary rounded-xl uppercase font-bold text-[8px]">
            <RefreshCcw className="size-3 mr-2" /> Purgar_Historial
          </Button>
        );
      case 'youtube':
        return (
          <div className="flex gap-2">
            <Button className="flex-1 h-8 text-[8px] bg-red-500/10 border border-red-500/30 text-red-500 rounded-xl uppercase font-bold">Proyectar</Button>
            <Button variant="ghost" size="icon" className={cn("size-8 border border-white/5 rounded-xl", isYoutubeMuted && "text-red-500")} onClick={() => setIsYoutubeMuted(!isYoutubeMuted)}>
              {isYoutubeMuted ? <VolumeX className="size-4" /> : <Volume2 className="size-4" />}
            </Button>
          </div>
        );
      case 'n8n':
        return (
          <Button className="w-full h-8 bg-red-500/10 border border-red-500/40 text-red-500 rounded-xl uppercase font-bold text-[8px]">
            <Power className="size-3 mr-2" /> Abortar_Flujos
          </Button>
        );
      case 'calendar':
        return (
          <Button className="w-full h-8 bg-blue-400/10 border border-blue-400/30 text-blue-400 rounded-xl uppercase font-bold text-[8px]">
            <Plus className="size-3 mr-2" /> Agregar Log
          </Button>
        );
      case 'telegram':
        return (
          <div className="grid grid-cols-2 gap-2">
            <Button className="h-8 text-[7px] bg-sky-400/10 border border-sky-400/30 text-sky-400 rounded-xl uppercase font-bold">Reiniciar Puente</Button>
            <Button className="h-8 text-[7px] bg-red-500/10 border border-red-500/30 text-red-500 rounded-xl uppercase font-bold">Desvincular</Button>
          </div>
        );
      default:
        return null;
    }
  }

  const getAuthIcon = (id: string) => {
    switch (id) {
      case 'gmail': case 'calendar': case 'youtube': return <LogIn className="size-8 text-primary" />;
      case 'spotify': return <Music className="size-8 text-green-500" />;
      case 'telegram': return <Send className="size-8 text-sky-400" />;
      default: return <Workflow className="size-8 text-orange-500" />;
    }
  };

  const isGoogleService = authService === 'gmail' || authService === 'calendar' || authService === 'youtube';

  return (
    <div className="w-full h-full overflow-hidden flex flex-col items-center">
      <div className="w-full max-w-[1400px] h-full p-8 flex flex-col gap-6 animate-in fade-in duration-1000">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 flex-1 overflow-hidden pb-8">
          {modules.map(mod => (
            <div key={mod.id} className="h-full min-h-0">
              <ConnectionCard 
                id={mod.id}
                title={mod.title}
                icon={mod.icon}
                color={mod.color}
                url={mod.url}
                isConnected={connectedServices[mod.id]}
                onConnect={() => handleConnectRequest(mod.id)}
                onExpand={() => setExpandedModule(mod.id)}
                footer={getFooter(mod.id)}
              >
                {renderContent(mod.id)}
              </ConnectionCard>
            </div>
          ))}
        </div>
      </div>

      <Dialog open={!!authService} onOpenChange={() => !isAuthProcessing && setAuthService(null)}>
        <DialogContent className="max-w-md glass-panel border-white/10 bg-[#0A0618]/95 text-foreground rounded-[32px] p-0 shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden">
          <div className="p-8 space-y-8">
            <DialogHeader className="items-center text-center space-y-4">
              <div className="size-20 rounded-3xl bg-white/5 border border-white/10 flex items-center justify-center shadow-inner">
                 {authService && getAuthIcon(authService)}
              </div>
              <div className="space-y-1">
                <DialogTitle className="text-xl tracking-[0.3em] font-headline uppercase text-primary">
                  Protocolo_Enlace
                </DialogTitle>
                <p className="text-[8px] text-muted-foreground uppercase tracking-widest font-code">
                  Gateway: {isGoogleService ? "Google_OAuth_v2" : authService === 'telegram' ? "Telegram_BotAPI" : "Secure_Handshake"}
                </p>
              </div>
            </DialogHeader>

            <div className="space-y-6">
              <div className="p-5 bg-white/5 border border-white/10 rounded-2xl">
                 <p className="text-[10px] text-muted-foreground uppercase tracking-widest leading-relaxed text-center">
                  {authService === 'telegram' 
                    ? "Introduzca el token de @BotFather para habilitar el puente de comunicación." 
                    : `Iniciando intercambio de tokens seguro para el nodo ${authService?.toUpperCase()}. Se requiere autorización delegada.`}
                 </p>
                 
                 {authService === 'telegram' && (
                   <div className="mt-4 relative group">
                      <Key className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-primary/40 group-focus-within:text-primary transition-colors" />
                      <Input 
                        type="password" 
                        placeholder="XXXXXX:XXXXXXXXXX" 
                        className="w-full bg-black/40 border border-white/10 rounded-xl pl-10 pr-4 py-3 text-[10px] font-code text-primary uppercase text-center focus:border-primary/40 outline-none"
                        value={telegramToken}
                        onChange={(e) => setTelegramToken(e.target.value)}
                      />
                   </div>
                 )}
              </div>

              {isGoogleService && (
                <button 
                  onClick={handleAuthSubmit}
                  disabled={isAuthProcessing}
                  className="h-12 w-full bg-white text-black flex items-center justify-center gap-4 rounded-xl cursor-pointer hover:bg-white/90 transition-all font-bold text-[10px] tracking-widest"
                >
                  <svg className="size-5" viewBox="0 0 24 24"><path fill="currentColor" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/><path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/><path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"/><path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/><path fill="none" d="M1 1L23 23"/></svg>
                  CONTINUAR CON GOOGLE
                </button>
              )}
            </div>

            <div className="flex flex-col gap-3">
               <Button 
                onClick={handleAuthSubmit}
                disabled={isAuthProcessing || (authService === 'telegram' && !telegramToken)}
                className={cn("w-full h-12 rounded-2xl uppercase font-bold tracking-[0.2em] text-[9px]", isGoogleService ? "bg-primary/10 text-primary border border-primary/30" : "bg-primary text-primary-foreground")}
               >
                 {isAuthProcessing ? <Loader2 className="size-4 animate-spin mr-2" /> : <ShieldCheck className="size-4 mr-2" />}
                 {isAuthProcessing ? "AUTENTICANDO..." : "CONCEDER_ACCESO_SISTEMA"}
               </Button>
               <Button 
                variant="ghost" 
                onClick={() => setAuthService(null)}
                disabled={isAuthProcessing}
                className="w-full text-[8px] uppercase tracking-widest text-muted-foreground/40 hover:text-muted-foreground transition-colors"
              >
                Abortar_Operación
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
