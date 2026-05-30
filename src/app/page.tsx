"use client";

import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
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

/**
 * CONFIGURACIÓN DE ENTORNO ALTERCORE
 * Cambiar MODO_LOCAL a true para conectar con Ollama/Piper vía n8n local.
 */
const ALTERCORE_ENV = {
  MODO_LOCAL: false, 
  N8N_CORE_URL: "http://localhost:5678/rest/oauth2-auth/callback"
};

// ==========================================
// ALTERCORE // ESCUDO DE SEGURIDAD EN INPUTS
// ==========================================

export interface InterfazComandoSanitizado {
  rawPrompt: string;      // El texto original limpio
  comandoDetectado: string; // El disparador (ej: 'YOUTUBE_PLAY', 'NAVIGATE', 'NONE')
  parametroExtraido: string; // Lo que va a buscar (la canción, la web, el lugar)
  timestamp: string;      // Registro temporal de seguridad
}

/**
 * Filtro de Seguridad Avanzado para la Entrada de Comandos de ALTERCORE
 */
function sanitizarEntradaCore(inputRaw: string): InterfazComandoSanitizado {
  // 1. Capa de Limpieza Absoluta (Elimina etiquetas HTML, scripts e inyecciones básicas)
  let textoLimpio = inputRaw
    .replace(/<[^>]*>/g, '') // Elimina HTML
    .replace(/[\\`$]/g, '')  // Puga caracteres de escape peligrosos de terminal
    .trim();

  // Inicialización del objeto de salida seguro
  const payload: InterfazComandoSanitizado = {
    rawPrompt: textoLimpio,
    comandoDetectado: 'NONE',
    parametroExtraido: '',
    timestamp: new Date().toISOString()
  };

  // 2. Capa de Extracción por Matriz Regex (Detección de Intenciones de Nivel Dios)
  const matrizIntenciones = [
    {
      id: 'INTERFACE_PURGE',
      regex: /^cierra\s+todo$|^limpia\s+interfaz$|^clear$/i
    },
    {
      id: 'YOUTUBE_PLAY',
      regex: /(?:reproduce|pon|busca)\s+en\s+youtube\s+(.+)/i
    },
    {
      id: 'YOUTUBE_OPEN',
      regex: /^open\s+youtube$|^abre\s+youtube$/i
    },
    {
      id: 'SPOTIFY_PLAY',
      regex: /(?:reproduce|pon|escuchar)\s+en\s+spotify\s+(.+)/i
    },
    {
      id: 'SPOTIFY_OPEN',
      regex: /^open\s+spotify$|^abre\s+spotify$/i
    },
    {
      id: 'BROWSER_NAVIGATE',
      regex: /(?:navega\s+a|abre\s+la\s+web|busca\s+en\s+la\s+web)\s+(.+)/i
    },
    {
      id: 'MAP_TACTICAL',
      regex: /(?:mapa\s+de|localiza|donde\s+esta)\s+(.+)/i
    },
    {
      id: 'GMAIL_OPEN',
      regex: /^gmail$|^abre\s+gmail$|^revisa\s+mis\s+correos$/i
    }
  ];

  // Evaluar el texto frente a la matriz táctica
  for (const intencion of matrizIntenciones) {
    const coincidencia = textoLimpio.match(intencion.regex);
    if (coincidencia) {
      payload.comandoDetectado = intencion.id;
      // Si la regex capturó un grupo (el parámetro), lo extraemos y limpiamos
      if (coincidencia[1]) {
        payload.parametroExtraido = coincidencia[1].trim();
      }
      break; // Intención blindada, salimos del bucle
    }
  }

  return payload;
}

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
  gmail: WindowState;
  calendar: WindowState;
  notion: WindowState;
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
  const [n8nUrl, setN8nUrl] = useState(ALTERCORE_ENV.N8N_CORE_URL);
  const [n8nStatus, setN8nStatus] = useState<N8nStatus>('disconnected');
  
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [sessionTime, setSessionTime] = useState("00h : 00m : 00s");

  const [ephemeralMessages, setEphemeralMessages] = useState<EphemeralMessage[]>([]);
  const [voiceAudio, setVoiceAudio] = useState<HTMLAudioElement | null>(null);
  
  const [spawnedWindows, setSpawnedWindows] = useState<SpawnedWindows>({
    tasks: { active: false, isMaximized: false, opacity: 60 },
    weather: { active: false, isMaximized: false, opacity: 60 },
    process: { active: false, isMaximized: false, opacity: 80 },
    media: { active: false, isMaximized: false, opacity: 60 },
    youtube: { active: false, isMaximized: false, opacity: 60, url: "" },
    spotify: { active: false, isMaximized: false, opacity: 60, url: "" },
    browser: { active: false, isMaximized: false, opacity: 60, url: "" },
    map: { active: false, isMaximized: false, opacity: 60, query: "" },
    gmail: { active: false, isMaximized: false, opacity: 60, url: "" },
    calendar: { active: false, isMaximized: false, opacity: 60 },
    notion: { active: false, isMaximized: false, opacity: 60 }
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
    if (ALTERCORE_ENV.MODO_LOCAL) addLog("MODO LOCAL OLLAMA/PIPER ACTIVADO", "warn");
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

  /**
   * FUNCIÓN ASÍNCRONA DE SALIDA DE VOZ (PIPER READY)
   */
  const speak = async (text: string) => {
    if (!mounted) return;
    
    if (isSilent) {
      window.speechSynthesis.cancel();
      addLog(text, "ai");
      addEphemeralMessage(text, 'ai');
      setOrbState("idle");
      return;
    }

    try {
      // Usamos un objeto Audio dummy para disparar el visualizador si es necesario,
      // pero por ahora el visualizador se conecta al voiceAudio.
      // SpeechSynthesis no expone un stream de audio directo fácilmente para WebAudio,
      // por lo que el visualizador en modo SpeechSynthesis usará una simulación
      // o esperará al flujo real de Piper (base64/WAV).
      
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
    } catch (error) {
      addLog("FALLO EN MOTOR DE VOZ", "error");
      setOrbState("idle");
    }
  };

  /**
   * PROCESADOR DE COMANDOS ASÍNCRONO (OLLAMA READY)
   */
  const handleCommand = async (command: string) => {
    const verificado = sanitizarEntradaCore(command);
    console.log("🛡️ [ALTERCORE_SECURITY] Payload Validado:", verificado);

    addLog(verificado.rawPrompt, "user");
    addEphemeralMessage(verificado.rawPrompt, 'user');
    setOrbState("processing");

    // LÓGICA DE INTENCIONES DETECTADAS POR EL ESCUDO
    switch (verificado.comandoDetectado) {
      case 'INTERFACE_PURGE':
        setSpawnedWindows({
          tasks: { active: false, isMaximized: false, opacity: 60 },
          weather: { active: false, isMaximized: false, opacity: 60 },
          process: { active: false, isMaximized: false, opacity: 80 },
          media: { active: false, isMaximized: false, opacity: 60 },
          youtube: { active: false, isMaximized: false, opacity: 60, url: "" },
          spotify: { active: false, isMaximized: false, opacity: 60, url: "" },
          browser: { active: false, isMaximized: false, opacity: 60, url: "" },
          map: { active: false, isMaximized: false, opacity: 60, query: "" },
          gmail: { active: false, isMaximized: false, opacity: 60, url: "" },
          calendar: { active: false, isMaximized: false, opacity: 60 },
          notion: { active: false, isMaximized: false, opacity: 60 }
        });
        addLog("PURGA GLOBAL EJECUTADA", "warn");
        setOrbState("idle");
        return;

      case 'YOUTUBE_PLAY': {
        const ytPlayUrl = `https://www.youtube.com/embed?autoplay=1&listType=search&list=${encodeURIComponent(verificado.parametroExtraido)}`;
        setSpawnedWindows(p => ({...p, youtube: { ...p.youtube, active: true, url: ytPlayUrl }}));
        setOrbState("idle");
        return;
      }

      case 'YOUTUBE_OPEN': {
        setSpawnedWindows(p => ({...p, youtube: { ...p.youtube, active: true, url: "https://www.youtube.com/tv" }}));
        setOrbState("idle");
        return;
      }

      case 'SPOTIFY_PLAY': {
        const spotPlayUrl = `https://open.spotify.com/embed/search/${encodeURIComponent(verificado.parametroExtraido)}?utm_source=generator&theme=0`;
        setSpawnedWindows(p => ({...p, spotify: { ...p.spotify, active: true, url: spotPlayUrl }}));
        setOrbState("idle");
        return;
      }

      case 'SPOTIFY_OPEN': {
        setSpawnedWindows(p => ({...p, spotify: { ...p.spotify, active: true, url: "https://open.spotify.com/embed/playlist/37i9dQZF1DX10zK7uUKvUz" }}));
        setOrbState("idle");
        return;
      }

      case 'BROWSER_NAVIGATE': {
        const webUrl = verificado.parametroExtraido 
          ? `https://www.bing.com/search?q=${encodeURIComponent(verificado.parametroExtraido)}` 
          : "https://www.bing.com";
        setSpawnedWindows(p => ({...p, browser: { ...p.browser, active: true, url: webUrl }}));
        setOrbState("idle");
        return;
      }

      case 'MAP_TACTICAL': {
        setSpawnedWindows(p => ({...p, map: { ...p.map, active: true, query: verificado.parametroExtraido }}));
        setOrbState("idle");
        return;
      }

      case 'GMAIL_OPEN': {
        setSpawnedWindows(p => ({...p, gmail: { ...p.gmail, active: true, url: "https://mail.google.com/mail/mu/mp/" }}));
        setOrbState("idle");
        return;
      }
    }

    // INTENTO DE COMUNICACIÓN CON N8N LOCAL (OLLAMA)
    if (ALTERCORE_ENV.MODO_LOCAL) {
      try {
        const response = await fetch(n8nUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(verificado)
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.reply) {
            await speak(data.reply);
            return;
          }
        }
      } catch (err) {
        addLog("TÚNEL LOCAL N8N NO DISPONIBLE", "error");
      }
    }

    // FALLBACK A GENKIT (CLOUD INTERPRETATION)
    try {
      const interpretation = await aiCommandInterpretation({ command: verificado.rawPrompt });
      if (interpretation.action === 'navigate' && interpretation.panelName) {
        const panel = interpretation.panelName === 'status' ? 'connections' : interpretation.panelName;
        setActivePanel(panel as PanelType);
        setOrbState("idle");
      } else if (interpretation.action === 'inform' && interpretation.response) {
        await speak(interpretation.response);
      }
    } catch (error) {
      addLog("ERROR EN PROCESAMIENTO NEURAL", "error");
      setOrbState("idle");
    }
  };

  const handleSilence = () => {
    speak("No se ha escuchado nada. El núcleo vuelve a estado de reposo.");
    setOrbState("idle");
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
        (spawnedWindows.tasks.active || spawnedWindows.browser.active || spawnedWindows.notion.active) && "pr-[340px]",
        (spawnedWindows.weather.active || spawnedWindows.map.active || spawnedWindows.calendar.active) && "pl-[340px]",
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
            <OrbitalHUD 
              state={orbState} 
              isParticlesDisabled={isParticlesDisabled} 
              audioElement={voiceAudio}
              themeColor={theme === 'matrix' ? 'rgba(0, 255, 0, 0.85)' : undefined}
            />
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
          <div className="pb-12 px-4 w-full max-w-3xl mx-auto flex flex-col items-center gap-4 animate-in fade-in slide-in-from-bottom-10 duration-700 relative z-[120]">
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
