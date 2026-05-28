
"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Zap } from "lucide-react";
import { OrbitalHUD } from "@/components/AetherCore/OrbitalHUD";
import { Sidebar } from "@/components/AetherCore/Sidebar";
import { CoreConfig } from "@/components/AetherCore/CoreConfig";
import { ConnectionsDashboard } from "@/components/AetherCore/ConnectionsDashboard";
import { ThreatMatrix } from "@/components/AetherCore/ThreatMatrix";
import { SystemLogs } from "@/components/AetherCore/SystemLogs";
import { CommandInput } from "@/components/AetherCore/CommandInput";
import { DynamicWindowManager } from "@/components/AetherCore/DynamicWindowManager";
import { aiCommandInterpretation } from "@/ai/flows/ai-command-interpretation";
import { useTelemetry } from "@/hooks/use-telemetry";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toaster";
import { useToast } from "@/hooks/use-toast";

export type OrbState = "idle" | "listening" | "processing";
export type PanelType = 'voice' | 'connections' | 'logs' | 'tools' | 'settings';
export type N8nStatus = 'connected' | 'linking' | 'disconnected';

export interface EphemeralMessage {
  id: string;
  text: string;
  type: 'user' | 'ai';
  timestamp: number;
}

export interface WindowState {
  active: boolean;
  isMaximized: boolean;
  opacity: number;
  url?: string;
  query?: string;
}

export interface SpawnedWindows {
  tasks: WindowState;
  weather: WindowState;
  process: WindowState;
  media: WindowState;
  youtube: WindowState;
  spotify: WindowState;
  browser: WindowState;
  map: WindowState;
}

export default function AlterCoreApp() {
  const { toast } = useToast();
  const [activePanel, setActivePanel] = useState<PanelType>('voice');
  const [orbState, setOrbState] = useState<OrbState>("idle");
  const [logs, setLogs] = useState<any[]>([]);
  const [theme, setTheme] = useState("default");
  
  const [isCRTActive, setIsCRTActive] = useState(true);
  const [isSilent, setIsSilent] = useState(false);
  const [voicePitch, setVoicePitch] = useState(1);
  const [isParticlesDisabled, setIsParticlesDisabled] = useState(false);
  const [isQuantumEncrypted, setIsQuantumEncrypted] = useState(true);
  const [isVpnActive, setIsVpnActive] = useState(false);
  const [n8nUrl, setN8nUrl] = useState("");
  const [n8nStatus, setN8nStatus] = useState<N8nStatus>('disconnected');
  
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [sessionTime, setSessionTime] = useState("00h : 00m : 00s");

  const [ephemeralMessages, setEphemeralMessages] = useState<EphemeralMessage[]>([]);
  
  // Dynamic Windows State con soporte para opacidad y maximizado
  const [spawnedWindows, setSpawnedWindows] = useState<SpawnedWindows>({
    tasks: { active: false, isMaximized: false, opacity: 60 },
    weather: { active: false, isMaximized: false, opacity: 60 },
    process: { active: false, isMaximized: false, opacity: 80 },
    media: { active: false, isMaximized: false, opacity: 60 },
    youtube: { active: false, isMaximized: false, opacity: 60, url: "" },
    spotify: { active: false, isMaximized: false, opacity: 60, url: "" },
    browser: { active: false, isMaximized: false, opacity: 60, url: "" },
    map: { active: false, isMaximized: false, opacity: 60, query: "" }
  });

  const { battery, ping, fps } = useTelemetry();

  const addEphemeralMessage = useCallback((text: string, type: 'user' | 'ai') => {
    const id = Math.random().toString(36).substring(7);
    setEphemeralMessages(prev => [{ id, text, type, timestamp: Date.now() }, ...prev]);
    
    setTimeout(() => {
      setEphemeralMessages(prev => prev.filter(m => m.id !== id));
    }, 10000);
  }, []);

  const addLog = (message: string, type: string) => {
    const newLog = {
      timestamp: new Date().toLocaleTimeString('en-GB', { hour12: false }),
      message: message.toUpperCase(),
      type: type
    };
    setLogs(prev => [...prev, newLog]);
  };

  const errorCount = useMemo(() => {
    return logs.filter(log => log.type === 'error').length;
  }, [logs]);

  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('altercore_theme');
    if (savedTheme) setTheme(savedTheme);
    const savedN8n = localStorage.getItem('altercore_n8n_url');
    if (savedN8n) setN8nUrl(savedN8n);
    
    addLog("NÚCLEO NEURAL INICIADO CORRECTAMENTE", "success");
  }, []);

  useEffect(() => {
    if (!mounted) return;
    const startTime = Date.now();
    const update = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-GB', { hour12: false }));
      setCurrentDate(now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }));
      const elapsed = Date.now() - startTime;
      const h = Math.floor(elapsed / 3600000).toString().padStart(2, '0');
      const m = Math.floor((elapsed % 3600000) / 60000).toString().padStart(2, '0');
      const s = Math.floor((elapsed % 60000) / 1000).toString().padStart(2, '0');
      setSessionTime(`${h}h : ${m}m : ${s}s`);
    };
    const timer = setInterval(update, 1000);
    update();
    return () => clearInterval(timer);
  }, [mounted]);

  const speak = (text: string) => {
    if (!mounted) return;
    
    if (isSilent) {
      window.speechSynthesis.cancel();
      addLog(text, "ai");
      addEphemeralMessage(text, 'ai');
      setOrbState("idle");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = voicePitch;
    utterance.lang = 'es-ES';
    utterance.onstart = () => {
      setOrbState("processing");
      addLog(text, "ai");
      addEphemeralMessage(text, 'ai');
    };
    utterance.onend = () => setOrbState("idle");
    window.speechSynthesis.speak(utterance);
  };

  const handleCommand = async (command: string) => {
    const cmd = command.toLowerCase();
    addLog(command, "user");
    addEphemeralMessage(command, 'user');
    setOrbState("processing");

    // Lógica de Ejecución Directa (Reproducción Dinámica)
    const playYoutubeMatch = cmd.match(/reproduce (.+) en youtube|pon (.+) en youtube/);
    if (playYoutubeMatch) {
      const query = playYoutubeMatch[1] || playYoutubeMatch[2];
      const searchUrl = `https://www.youtube.com/embed?listType=search&list=${encodeURIComponent(query)}&autoplay=1`;
      setSpawnedWindows(p => ({...p, youtube: { ...p.youtube, active: true, url: searchUrl }}));
      addLog(`REPRODUCIENDO EN YOUTUBE: ${query.toUpperCase()}`, "success");
    }

    const playSpotifyMatch = cmd.match(/reproduce (.+) en spotify|pon (.+) en spotify/);
    if (playSpotifyMatch) {
       // En un flujo real, aquí llamaríamos a n8n para buscar el ID de Spotify
       // Por ahora inyectamos el reproductor de búsqueda o una playlist sugerida
       const query = playSpotifyMatch[1] || playSpotifyMatch[2];
       setSpawnedWindows(p => ({...p, spotify: { ...p.spotify, active: true, url: `https://open.spotify.com/embed/search/${encodeURIComponent(query)}` }}));
       addLog(`BUSCANDO EN SPOTIFY: ${query.toUpperCase()}`, "success");
    }

    // Comandos de Apertura Base
    if (/abre youtube/.test(cmd) && !playYoutubeMatch) {
      setSpawnedWindows(p => ({...p, youtube: { ...p.youtube, active: true, url: "https://www.youtube.com/embed?autoplay=1" }}));
    }
    if (/abre spotify/.test(cmd) && !playSpotifyMatch) {
      setSpawnedWindows(p => ({...p, spotify: { ...p.spotify, active: true, url: "https://open.spotify.com/embed/playlist/37i9dQZF1DX4t9Ty0S1mR" }}));
    }
    
    const browserMatch = cmd.match(/navega a (.+)/);
    if (browserMatch) {
      setSpawnedWindows(p => ({...p, browser: { ...p.browser, active: true, url: browserMatch[1].startsWith('http') ? browserMatch[1] : `https://${browserMatch[1]}` }}));
    }

    const mapMatch = cmd.match(/mapa de (.+)|donde esta (.+)/);
    if (mapMatch) {
      setSpawnedWindows(p => ({...p, map: { ...p.map, active: true, query: mapMatch[1] || mapMatch[2] }}));
    }

    if (/tarea|notion|calendario/.test(cmd)) setSpawnedWindows(p => ({...p, tasks: { ...p.tasks, active: true }}));
    if (/tiempo|clima|temperatura/.test(cmd)) setSpawnedWindows(p => ({...p, weather: { ...p.weather, active: true }}));
    if (/envia|correo|email|telegram/.test(cmd)) setSpawnedWindows(p => ({...p, process: { ...p.process, active: true }}));
    
    if (/cierra/.test(cmd)) {
      if (/clima|tiempo/.test(cmd)) setSpawnedWindows(p => ({...p, weather: { ...p.weather, active: false }, map: { ...p.map, active: false }}));
      if (/tarea|calendario/.test(cmd)) setSpawnedWindows(p => ({...p, tasks: { ...p.tasks, active: false }}));
      if (/musica|spotify/.test(cmd)) setSpawnedWindows(p => ({...p, spotify: { ...p.spotify, active: false }}));
      if (/video|youtube/.test(cmd)) setSpawnedWindows(p => ({...p, youtube: { ...p.youtube, active: false }}));
      if (/navegador|web/.test(cmd)) setSpawnedWindows(p => ({...p, browser: { ...p.browser, active: false }}));
      if (/todo/.test(cmd)) setSpawnedWindows({
        tasks: { ...spawnedWindows.tasks, active: false },
        weather: { ...spawnedWindows.weather, active: false },
        process: { ...spawnedWindows.process, active: false },
        media: { ...spawnedWindows.media, active: false },
        youtube: { ...spawnedWindows.youtube, active: false },
        spotify: { ...spawnedWindows.spotify, active: false },
        browser: { ...spawnedWindows.browser, active: false },
        map: { ...spawnedWindows.map, active: false }
      });
    }

    if (/optimiza|revisa|diagnóstico|sistema/.test(cmd)) {
      setActivePanel('tools');
      setOrbState("idle");
      return;
    }

    try {
      const interpretation = await aiCommandInterpretation({ command });
      if (interpretation.action === 'navigate' && interpretation.panelName) {
        const panel = interpretation.panelName === 'status' ? 'connections' : interpretation.panelName;
        setActivePanel(panel as PanelType);
        setOrbState("idle");
        addLog(`NAVEGANDO A: ${panel.toUpperCase()}`, "success");
      } else if (interpretation.action === 'inform' && interpretation.response) {
        speak(interpretation.response);
      }
    } catch (error) {
      setOrbState("idle");
      addLog("FALLA EN INTERPRETACIÓN DE COMANDO", "error");
    }
  };

  const handleSilence = () => {
    speak("No se ha escuchado nada. El núcleo vuelve a estado de reposo.");
    setOrbState("idle");
    addLog("CIERRE DE CANAL POR SILENCIO", "warn");
  };

  const updateWindowState = (name: keyof SpawnedWindows, updates: Partial<WindowState>) => {
    setSpawnedWindows(prev => ({
      ...prev,
      [name]: { ...prev[name], ...updates }
    }));
  };

  if (!mounted) return <div className="h-screen w-full bg-[#050308]" />;

  const isTheaterMode = Object.values(spawnedWindows).some(w => w.active && w.isMaximized);

  return (
    <div 
      className={cn(
        "relative flex h-screen w-full tech-bg overflow-hidden text-foreground font-body transition-all duration-500",
        isCRTActive && "scanlines",
        isTheaterMode && "brightness-[0.3] contrast-[1.2]"
      )}
      data-theme={theme}
    >
      <Sidebar 
        activePanel={activePanel} 
        setActivePanel={setActivePanel} 
        sessionTime={sessionTime}
        battery={battery}
        ping={ping}
        isEncrypted={isQuantumEncrypted}
        n8nStatus={n8nStatus}
        state={orbState}
        errorCount={errorCount}
        onIssuesClick={() => setActivePanel('logs')}
        isVpnActive={isVpnActive}
        onVpnToggle={() => setIsVpnActive(!isVpnActive)}
      />

      <main className={cn(
        "flex-1 flex flex-col relative z-10 p-6 pb-0 gap-6 overflow-hidden transition-all duration-700 ease-[cubic-bezier(0.19,1,0.22,1)]",
        spawnedWindows.tasks.active && "pr-[340px]",
        (spawnedWindows.weather.active || spawnedWindows.map.active) && "pl-[340px]",
        isTheaterMode && "p-0"
      )}>
        {!isTheaterMode && (
          <header className="h-14 glass-panel flex items-center justify-between px-8 border border-white/5 bg-black/40 rounded-[24px] shrink-0">
            <div className="flex items-center gap-4 text-[10px] tracking-[0.4em] uppercase text-primary font-headline animate-pulse">
              <Zap className="size-3 fill-primary" />
              ALTERCORE // {activePanel.toUpperCase()}
            </div>
            
            <div className="flex gap-8 items-center font-code text-[10px] tracking-[0.2em] text-muted-foreground">
              <div className="flex items-center gap-2">
                <span className="opacity-40 uppercase">Sincronización:</span>
                <span className="text-primary font-bold text-xs">[ {currentTime} ]</span>
              </div>
            </div>
          </header>
        )}

        {/* HUD DE TRANSCRIPCIÓN EFÍMERA GLOBAL */}
        {activePanel === 'voice' && !isTheaterMode && (
          <div className="absolute inset-x-0 bottom-[160px] pointer-events-none z-[110] flex flex-col justify-end px-8 max-w-4xl mx-auto overflow-visible">
            <div className="flex flex-col-reverse gap-6 overflow-visible">
              {ephemeralMessages.map((msg) => (
                <div 
                  key={msg.id} 
                  className={cn(
                    "text-base tracking-[0.25em] font-headline uppercase animate-holographic-evaporate holo-text-gradient max-w-2xl px-0 py-2 transition-all duration-500",
                    msg.type === 'user' ? "self-start text-left" : "self-end text-right"
                  )}
                >
                  <span className="opacity-30 block text-[9px] mb-2 tracking-[0.5em] font-code">
                    {msg.type === 'user' ? '// TU_PENSAMIENTO:' : '// SISTEMA_IA:'}
                  </span>
                  <p className="leading-relaxed filter drop-shadow-[0_0_8px_hsla(var(--primary),0.3)]">
                    {msg.text}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 flex items-center justify-center relative overflow-hidden">
          <div className={cn(
            "w-full h-full max-w-7xl mx-auto flex flex-col items-center justify-center transition-all duration-500",
            (activePanel !== 'voice' || isTheaterMode) && "opacity-0 scale-95 pointer-events-none absolute inset-0",
            activePanel === 'voice' && !isTheaterMode && "opacity-100 scale-100 relative"
          )}>
            <OrbitalHUD state={orbState} isParticlesDisabled={isParticlesDisabled} />
          </div>

          <div className={cn(
            "w-full h-full max-w-7xl mx-auto transition-all duration-500",
            activePanel !== 'settings' && "opacity-0 translate-x-10 pointer-events-none absolute inset-0",
            activePanel === 'settings' && "opacity-100 translate-x-0 relative"
          )}>
            <CoreConfig 
              theme={theme} setTheme={(t) => { setTheme(t); localStorage.setItem('altercore_theme', t); }} 
              isCRTActive={isCRTActive} setIsCRTActive={setIsCRTActive}
              isSilent={isSilent} setIsSilent={setIsSilent}
              voicePitch={voicePitch} setVoicePitch={setVoicePitch}
              isParticlesDisabled={isParticlesDisabled} setIsParticlesDisabled={setIsParticlesDisabled}
              isEncrypted={isQuantumEncrypted} setIsEncrypted={setIsQuantumEncrypted}
              n8nUrl={n8nUrl} setN8nUrl={setN8nUrl} setN8nStatus={setN8nStatus}
            />
          </div>

          <div className={cn(
            "w-full h-full max-w-7xl mx-auto transition-all duration-500",
            activePanel !== 'connections' && "opacity-0 translate-y-10 pointer-events-none absolute inset-0",
            activePanel === 'connections' && "opacity-100 translate-y-0 relative"
          )}>
            <ConnectionsDashboard onLogAdd={addLog} onN8nStatusUpdate={setN8nStatus} />
          </div>

          <div className={cn(
            "w-full h-full max-w-7xl mx-auto transition-all duration-500",
            activePanel !== 'tools' && "opacity-0 scale-110 pointer-events-none absolute inset-0",
            activePanel === 'tools' && "opacity-100 scale-100 relative"
          )}>
            <ThreatMatrix fps={fps} />
          </div>

          <div className={cn(
            "w-full h-full max-w-7xl mx-auto transition-all duration-500",
            activePanel !== 'logs' && "opacity-0 -translate-x-10 pointer-events-none absolute inset-0",
            activePanel === 'logs' && "opacity-100 translate-x-0 relative"
          )}>
            <div className="w-full h-full glass-panel p-2 rounded-3xl border border-white/5">
              <SystemLogs logs={logs} onClearLogs={() => setLogs([])} />
            </div>
          </div>
        </div>

        {activePanel === 'voice' && !isTheaterMode && (
          <div className="pb-12 px-4 w-full max-w-3xl mx-auto flex flex-col gap-4 animate-in fade-in slide-in-from-bottom-10 duration-700 relative z-[120]">
            <CommandInput 
              onCommand={handleCommand} 
              isProcessing={orbState === 'processing'}
              isSilent={isSilent}
              onSilentToggle={() => setIsSilent(!isSilent)}
              onListeningStart={() => setOrbState('listening')}
              onListeningEnd={() => setOrbState('idle')}
              onSilence={handleSilence}
            />
          </div>
        )}

        {/* Dynamic Window Manager */}
        <DynamicWindowManager 
          windows={spawnedWindows} 
          updateWindowState={updateWindowState}
          onClose={(name) => updateWindowState(name, { active: false, isMaximized: false })} 
        />
      </main>
      <Toaster />
    </div>
  );
}

