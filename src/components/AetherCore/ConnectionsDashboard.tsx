
"use client";

import React, { useState, useEffect } from "react";
import { 
  Mail, Calendar as CalendarIcon, Music, Send, Workflow, Youtube, 
  Play, SkipForward, SkipBack, 
  RefreshCcw, Link, ShieldCheck, Loader2,
  Trash2, Lock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * CONFIGURACIÓN DE CREDENCIALES REALES
 * Sustituir los valores de abajo con tus datos de Google Cloud Console y n8n.
 */
const AUTH_CONFIG = {
  // CLIENT_ID de Google real para evitar Error 400
  GOOGLE_CLIENT_ID: "869874805890-mnl0hh5a51sp2dbb6pq45kterk6vuqto.apps.googleusercontent.com",
  SPOTIFY_CLIENT_ID: "REEMPLAZAR_CON_TU_SPOTIFY_CLIENT_ID",
  // URI de redirección exacta que debe coincidir en la Consola de Google Cloud
  N8N_CALLBACK_URL: "https://kerri41.app.n8n.cloud/workflow/9CnSP5hDbiwsiTRP",
  SPOTIFY_CALLBACK_URL: "http://localhost:5678/rest/oauth2-auth/callback",
};

interface ConnectionCardProps {
  id: string;
  title: string;
  icon: any;
  color: string;
  isConnected: boolean;
  onConnect: () => void;
  onDisconnect: () => void;
  children: React.ReactNode;
}

const ConnectionCard = ({ id, title, icon: Icon, color, isConnected, onConnect, onDisconnect, children }: ConnectionCardProps) => {
  return (
    <div className={cn(
      "glass-panel flex flex-col border border-white/10 transition-all duration-700 group relative overflow-hidden rounded-[24px] bg-[#0A0618]/45 backdrop-blur-[14px] h-[280px]",
      isConnected ? "opacity-100" : "opacity-90"
    )}>
      {/* INDICADOR LED PERIMETRAL - SIN PARPADEO */}
      <div className={cn(
        "absolute inset-x-0 top-0 h-[2px] transition-all duration-500 z-20",
        isConnected ? "bg-secondary shadow-[0_0_15px_hsla(190,100%,50%,0.8)]" : "bg-red-500/20"
      )} />

      {/* HEADER */}
      <div className="flex justify-between items-center border-b border-white/5 p-4 shrink-0 bg-black/30 z-10">
        <div className="flex flex-col gap-0.5">
          <h3 className={cn("text-[9px] font-headline tracking-[0.4em] uppercase flex items-center gap-2", isConnected ? `text-${color}` : "text-muted-foreground/60")}>
            <Icon className="size-3.5 shrink-0" /> {title}
          </h3>
          <div className="flex items-center gap-1.5">
            <div className={cn("size-1 rounded-full", isConnected ? "bg-secondary" : "bg-red-500/40")} />
            <span className="text-[6px] uppercase tracking-widest text-muted-foreground/40 font-code">
              {isConnected ? "NODO_ACTIVO" : "REQUIERE_ACCESO"}
            </span>
          </div>
        </div>
        <Button 
          variant="ghost" 
          size="icon" 
          onClick={isConnected ? onDisconnect : onConnect}
          className={cn(
            "size-8 rounded-lg border transition-all duration-300",
            isConnected 
              ? "bg-red-500/10 border-red-500/30 text-red-500 hover:bg-red-500 hover:text-white" 
              : "bg-primary/20 border-primary/30 text-primary hover:bg-primary/40"
          )}
        >
          {isConnected ? <Trash2 className="size-3.5" /> : <Link className="size-3.5" />}
        </Button>
      </div>

      {/* CONTENIDO CON BLUR DE SEGURIDAD */}
      <div className="flex-1 overflow-hidden relative">
        <div className={cn(
          "h-full w-full transition-all duration-700",
          !isConnected && "blur-[10px] brightness-[0.4] pointer-events-none grayscale"
        )}>
          <ScrollArea className="h-full px-4 py-3 custom-scrollbar">
            {children}
          </ScrollArea>
        </div>
        
        {!isConnected && (
          <div className="absolute inset-0 flex items-center justify-center p-6 text-center bg-black/20 z-10">
            <div className="space-y-2">
              <Lock className="size-6 mx-auto text-primary/30" />
              <p className="text-[7px] uppercase tracking-[0.4em] text-primary/60 font-headline leading-relaxed">
                AUTENTICACIÓN_PENDIENTE<br/>ACCESO_RESTRINGIDO
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export function ConnectionsDashboard({ onLogAdd, onN8nStatusUpdate }: { onLogAdd: (m: string, t: string) => void, onN8nStatusUpdate?: (s: any) => void }) {
  const { toast } = useToast();
  const [authService, setAuthService] = useState<string | null>(null);
  const [isAuthProcessing, setIsAuthProcessing] = useState(false);
  const [telegramToken, setTelegramToken] = useState("");
  const [n8nConfig, setN8nConfig] = useState({ url: "", apiKey: "" });

  const [connectedServices, setConnectedServices] = useState<Record<string, boolean>>({
    gmail: false,
    spotify: false,
    calendar: false,
    telegram: false,
    n8n: false,
    youtube: false,
  });

  useEffect(() => {
    const saved = localStorage.getItem("altercore_connected_services");
    if (saved) {
      try {
        setConnectedServices(JSON.parse(saved));
      } catch (e) {
        console.error("Error al cargar persistencia de servicios");
      }
    }
  }, []);

  const saveConnection = (id: string, state: boolean) => {
    const newState = { ...connectedServices, [id]: state };
    setConnectedServices(newState);
    localStorage.setItem("altercore_connected_services", JSON.stringify(newState));
  };

  const handleConnectRequest = (id: string) => {
    if (id === 'gmail' || id === 'youtube') {
      // VALIDACIÓN DE SEGURIDAD PARA EVITAR ERROR 400
      if (AUTH_CONFIG.GOOGLE_CLIENT_ID.includes("REEMPLAZAR") || AUTH_CONFIG.N8N_CALLBACK_URL.includes("TU_DOMINIO")) {
        onLogAdd("ERROR_CONFIGURACIÓN: CREDENCIALES DE GOOGLE NO CONFIGURADAS", "error");
        toast({
          title: "ERROR_400_PREVENIDO",
          description: "Configura tu Client ID y Webhook real en AUTH_CONFIG para continuar.",
          variant: "destructive"
        });
        return;
      }

      // CONSTRUCCIÓN BLINDADA CON URLSearchParams (Anti-Error 400)
      const params = new URLSearchParams({
        client_id: AUTH_CONFIG.GOOGLE_CLIENT_ID,
        redirect_uri: AUTH_CONFIG.N8N_CALLBACK_URL,
        response_type: 'code',
        scope: 'https://www.googleapis.com/auth/gmail.readonly https://www.googleapis.com/auth/youtube.readonly',
        access_type: 'offline',
        prompt: 'consent'
      });
      
      const authUrl = `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`;
      
      onLogAdd(`PROTOCOLO OAUTH2 INICIADO: GOOGLE_${id.toUpperCase()}`, "info");
      window.open(authUrl, 'GoogleAuth', 'width=600,height=700,status=yes,scrollbars=yes');
      saveConnection(id, true);
    } 
    else if (id === 'spotify') {
      if (AUTH_CONFIG.SPOTIFY_CLIENT_ID.includes("REEMPLAZAR")) {
        toast({ title: "ERROR_CONFIGURACIÓN", description: "Configura tu Client ID de Spotify.", variant: "destructive" });
        return;
      }

      const params = new URLSearchParams({
        client_id: AUTH_CONFIG.SPOTIFY_CLIENT_ID,
        response_type: 'code',
        redirect_uri: AUTH_CONFIG.SPOTIFY_CALLBACK_URL,
        scope: 'user-modify-playback-state user-read-currently-playing'
      });

      const authUrl = `https://accounts.spotify.com/authorize?${params.toString()}`;
      
      onLogAdd(`PROTOCOLO OAUTH2 INICIADO: SPOTIFY`, "info");
      window.open(authUrl, 'SpotifyAuth', 'width=600,height=700');
      saveConnection(id, true);
    }
    else {
      setAuthService(id);
    }
  };

  const handleTelegramValidation = async () => {
    setIsAuthProcessing(true);
    try {
      const res = await fetch(`https://api.telegram.org/bot${telegramToken}/getMe`);
      const data = await res.json();
      if (data.ok) {
        saveConnection('telegram', true);
        onLogAdd(`BOT TELEGRAM ENLAZADO: @${data.result.username}`, "success");
        toast({ title: "VINCULACIÓN_EXITOSA", description: `Bot @${data.result.username} conectado.` });
        setAuthService(null);
      } else {
        toast({ title: "ERROR_HANDSHAKE", description: "Token rechazado por Telegram.", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "FALLO_RED", description: "Fallo al conectar con Telegram API.", variant: "destructive" });
    }
    setIsAuthProcessing(false);
  };

  const handleN8nHandshake = async () => {
    setIsAuthProcessing(true);
    try {
      const res = await fetch(`${n8nConfig.url}/api/v1/executions?limit=1`, {
        headers: { 'X-N8N-API-KEY': n8nConfig.apiKey }
      });
      if (res.ok) {
        saveConnection('n8n', true);
        onLogAdd(`INFRAESTRUCTURA n8n VALIDADA`, "success");
        onN8nStatusUpdate?.('connected');
        toast({ title: "HANDSHAKE_COMPLETO", description: "Conexión establecida con éxito." });
        setAuthService(null);
      } else {
        toast({ title: "FALLO_AUTORIZACIÓN", description: "API Key o URL incorrecta.", variant: "destructive" });
      }
    } catch (e) {
      toast({ title: "ERROR_RED", description: "No se pudo alcanzar la instancia de n8n.", variant: "destructive" });
    }
    setIsAuthProcessing(false);
  };

  return (
    <div className="w-full h-full overflow-hidden flex flex-col items-center">
      <div className="w-full max-w-7xl h-full pt-4 pb-8 px-6 flex flex-col justify-center">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-12 gap-y-6">
          
          <ConnectionCard 
            id="gmail" title="GMAIL" icon={Mail} color="primary"
            isConnected={connectedServices.gmail}
            onConnect={() => handleConnectRequest('gmail')}
            onDisconnect={() => saveConnection('gmail', false)}
          >
            <div className="space-y-2">
              {[
                { from: "AWS_SECURITY", sub: "Alerta: Uso CPU Crítico", time: "10:24", urgent: true },
                { from: "N8N_SYSTEM", sub: "Backup completado con éxito", time: "09:15", urgent: false },
                { from: "GITHUB", sub: "Merge Request #92 aprobado", time: "08:45", urgent: false },
              ].map((mail, i) => (
                <div key={i} className={cn("p-2 bg-white/5 border border-white/5 rounded-lg", mail.urgent && "border-l-2 border-l-red-500")}>
                  <div className="flex justify-between text-[6px] mb-0.5 font-bold">
                    <span className="text-secondary">{mail.from}</span>
                    <span className="text-muted-foreground">{mail.time}</span>
                  </div>
                  <div className="text-[8px] text-foreground/80 uppercase tracking-tighter truncate">{mail.sub}</div>
                </div>
              ))}
            </div>
          </ConnectionCard>

          <ConnectionCard 
            id="spotify" title="SPOTIFY" icon={Music} color="green-500"
            isConnected={connectedServices.spotify}
            onConnect={() => handleConnectRequest('spotify')}
            onDisconnect={() => saveConnection('spotify', false)}
          >
            <div className="flex flex-col gap-3 py-1 items-center text-center">
              <div className="size-14 bg-green-500/10 border border-green-500/20 rounded-xl flex items-center justify-center relative overflow-hidden">
                <Music className="text-green-500 size-6" />
              </div>
              <div className="space-y-0.5">
                <div className="text-[9px] font-bold uppercase tracking-[0.2em]">Cyber_Pulse_Waves</div>
                <div className="text-[7px] text-muted-foreground uppercase tracking-widest">AetherCore_Synth</div>
              </div>
              <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" className="size-6"><SkipBack className="size-3" /></Button>
                <Button variant="ghost" size="icon" className="size-9 bg-green-500/20 text-green-500 rounded-xl"><Play className="size-4" /></Button>
                <Button variant="ghost" size="icon" className="size-6"><SkipForward className="size-3" /></Button>
              </div>
            </div>
          </ConnectionCard>

          <ConnectionCard 
            id="youtube" title="YOUTUBE" icon={Youtube} color="red-500"
            isConnected={connectedServices.youtube}
            onConnect={() => handleConnectRequest('youtube')}
            onDisconnect={() => saveConnection('youtube', false)}
          >
            <div className="space-y-3">
              <div className="aspect-video w-full rounded-xl bg-black/60 border border-white/5 flex items-center justify-center overflow-hidden relative">
                <Youtube className="size-8 text-red-500 opacity-40" />
                <div className="absolute inset-0 bg-gradient-to-t from-red-500/10 to-transparent" />
              </div>
              <div className="text-[8px] font-bold uppercase tracking-[0.2em] text-center">CANAL_SINC_ACTIVO</div>
            </div>
          </ConnectionCard>

          <ConnectionCard 
            id="telegram" title="TELEGRAM" icon={Send} color="sky-400"
            isConnected={connectedServices.telegram}
            onConnect={() => handleConnectRequest('telegram')}
            onDisconnect={() => saveConnection('telegram', false)}
          >
            <div className="space-y-2 font-code">
              {[
                { user: "ADMIN", msg: "Acceso raíz concedido.", time: "2m" },
                { user: "IA", msg: "Sistemas nominales en sector 7.", time: "5m" },
              ].map((msg, i) => (
                <div key={i} className="flex flex-col gap-0.5">
                  <span className="text-[6px] text-sky-400 font-bold uppercase">{msg.user} // {msg.time}</span>
                  <p className="text-[8px] text-foreground/80 bg-white/5 p-1.5 rounded-lg border border-white/5">{msg.msg}</p>
                </div>
              ))}
            </div>
          </ConnectionCard>

          <ConnectionCard 
            id="n8n" title="N8N" icon={Workflow} color="orange-500"
            isConnected={connectedServices.n8n}
            onConnect={() => handleConnectRequest('n8n')}
            onDisconnect={() => saveConnection('n8n', false)}
          >
            <div className="space-y-1.5">
              {[
                { name: "Global_Orchestrator", status: true },
                { name: "Backup_Sync_Daemon", status: true },
                { name: "Log_Parser_Service", status: false },
              ].map((flow, i) => (
                <div key={i} className="p-2 bg-black/40 border border-white/5 rounded-lg flex items-center justify-between">
                  <span className="text-[7px] font-code text-foreground/80 uppercase truncate">{flow.name}</span>
                  <div className={cn("size-1.5 rounded-full", flow.status ? "bg-secondary" : "bg-muted")} />
                </div>
              ))}
            </div>
          </ConnectionCard>

          <ConnectionCard 
            id="calendar" title="CALENDAR" icon={CalendarIcon} color="blue-400"
            isConnected={connectedServices.calendar}
            onConnect={() => handleConnectRequest('calendar')}
            onDisconnect={() => saveConnection('calendar', false)}
          >
            <div className="space-y-3">
              <div className="p-2.5 bg-black/40 border border-white/5 rounded-xl">
                 <div className="text-[8px] font-bold text-blue-400 mb-2 uppercase tracking-widest">Hoy // {new Date().toLocaleDateString('es-ES')}</div>
                 <div className="space-y-2">
                   <div className="border-l-2 border-blue-400 pl-2">
                     <div className="text-[7px] text-muted-foreground uppercase">14:00 - 15:30</div>
                     <div className="text-[8px] uppercase font-bold tracking-tighter">AUDITORÍA_FIREWALL</div>
                   </div>
                   <div className="border-l-2 border-white/10 pl-2">
                     <div className="text-[7px] text-muted-foreground uppercase">17:00 - 18:00</div>
                     <div className="text-[8px] uppercase font-bold tracking-tighter">SYNC_NODOS</div>
                   </div>
                 </div>
              </div>
            </div>
          </ConnectionCard>

        </div>
      </div>

      {/* MODAL DE AUTENTICACIÓN REAL - SIN PARPADEOS */}
      <Dialog open={!!authService} onOpenChange={() => !isAuthProcessing && setAuthService(null)}>
        <DialogContent className="max-w-md glass-panel border-white/10 bg-[#0A0618]/98 text-foreground rounded-[32px] p-8 shadow-2xl overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary to-transparent" />
          
          <DialogHeader className="items-center text-center space-y-4">
            <div className="size-20 rounded-[24px] bg-primary/10 border border-primary/20 flex items-center justify-center shadow-[0_0_20px_hsla(var(--primary),0.2)]">
               <ShieldCheck className="size-8 text-primary" />
            </div>
            <DialogTitle className="text-xl tracking-[0.4em] font-headline uppercase text-primary">Protocolo_Enlace</DialogTitle>
          </DialogHeader>

          <div className="space-y-6 mt-8">
            {authService === 'telegram' ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-muted-foreground ml-2">Token_BotFather:</label>
                  <Input 
                    type="password" 
                    placeholder="123456:ABC-DEF..." 
                    className="bg-black/60 border-white/10 text-[11px] text-center font-code h-12 rounded-xl focus:border-primary/50"
                    value={telegramToken}
                    onChange={(e) => setTelegramToken(e.target.value)}
                  />
                </div>
                <Button 
                  onClick={handleTelegramValidation}
                  disabled={isAuthProcessing || !telegramToken}
                  className="w-full h-12 rounded-xl bg-primary text-primary-foreground uppercase font-bold text-[10px] tracking-[0.3em] hover:shadow-[0_0_20px_hsla(var(--primary),0.4)] transition-all"
                >
                  {isAuthProcessing ? <Loader2 className="size-5 animate-spin" /> : "VALIDAR_TOKEN"}
                </Button>
              </div>
            ) : authService === 'n8n' ? (
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-muted-foreground ml-2">URL_Instancia_n8n:</label>
                  <Input 
                    placeholder="https://n8n.ejemplo.com" 
                    className="bg-black/60 border-white/10 text-[10px] h-11 rounded-xl"
                    value={n8nConfig.url}
                    onChange={(e) => setN8nConfig({...n8nConfig, url: e.target.value})}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-[9px] uppercase tracking-widest text-muted-foreground ml-2">X-N8N-API-KEY:</label>
                  <Input 
                    type="password"
                    placeholder="n8n_api_..." 
                    className="bg-black/60 border-white/10 text-[10px] h-11 rounded-xl"
                    value={n8nConfig.apiKey}
                    onChange={(e) => setN8nConfig({...n8nConfig, apiKey: e.target.value})}
                  />
                </div>
                <Button 
                  onClick={handleN8nHandshake}
                  disabled={isAuthProcessing || !n8nConfig.url || !n8nConfig.apiKey}
                  className="w-full h-12 rounded-xl bg-primary text-primary-foreground uppercase font-bold text-[10px] tracking-[0.3em]"
                >
                  {isAuthProcessing ? <Loader2 className="size-5 animate-spin" /> : "ESTABLECER_HANDSHAKE"}
                </Button>
              </div>
            ) : null}
            
            <p className="text-[8px] text-muted-foreground/60 uppercase text-center tracking-widest leading-relaxed">
              Los datos se transmiten mediante canal cifrado.<br/>ALTERCORE no almacena credenciales en texto plano.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
