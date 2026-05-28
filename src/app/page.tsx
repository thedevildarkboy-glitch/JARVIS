"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Zap } from "lucide-react";
import { OrbitalHUD } from "@/components/AetherCore/OrbitalHUD";
import { Sidebar } from "@/components/AetherCore/Sidebar";
import { CoreConfig } from "@/components/AetherCore/CoreConfig";
import { StatusDashboard } from "@/components/AetherCore/StatusDashboard";
import { ThreatMatrix } from "@/components/AetherCore/ThreatMatrix";
import { SystemLogs } from "@/components/AetherCore/SystemLogs";
import { CommandInput } from "@/components/AetherCore/CommandInput";
import { aiCommandInterpretation } from "@/ai/flows/ai-command-interpretation";
import { useTelemetry } from "@/hooks/use-telemetry";
import { cn } from "@/lib/utils";
import { Toaster } from "@/components/ui/toaster";

export type OrbState = "idle" | "listening" | "processing";
export type PanelType = 'voice' | 'status' | 'logs' | 'tools' | 'settings';
export type N8nStatus = 'connected' | 'linking' | 'disconnected';

export default function AlterCoreApp() {
  const [activePanel, setActivePanel] = useState<PanelType>('voice');
  const [orbState, setOrbState] = useState<OrbState>("idle");
  const [logs, setLogs] = useState<any[]>([]);
  const [theme, setTheme] = useState("default");
  
  // Persisted Settings
  const [isGlitchActive, setIsGlitchActive] = useState(false);
  const [isCRTActive, setIsCRTActive] = useState(true);
  const [isSilent, setIsSilent] = useState(false);
  const [voicePitch, setVoicePitch] = useState(1);
  const [isParticlesDisabled, setIsParticlesDisabled] = useState(false);
  const [isQuantumEncrypted, setIsQuantumEncrypted] = useState(true);
  const [n8nUrl, setN8nUrl] = useState("");
  const [n8nStatus, setN8nStatus] = useState<N8nStatus>('disconnected');
  
  // Client-only State for Hydration
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [sessionTime, setSessionTime] = useState("00h : 00m : 00s");

  const { battery, ping, fps } = useTelemetry();

  // Initialization & Persistence
  useEffect(() => {
    setMounted(true);
    const savedTheme = localStorage.getItem('altercore_theme');
    const savedGlitch = localStorage.getItem('altercore_glitch') === 'true';
    const savedCRT = localStorage.getItem('altercore_crt') !== 'false';
    const savedSilent = localStorage.getItem('altercore_silent') === 'true';
    const savedPitch = parseFloat(localStorage.getItem('altercore_pitch') || '1');
    const savedParticles = localStorage.getItem('altercore_particles_disabled') === 'true';
    const savedN8nUrl = localStorage.getItem('altercore_n8n_url') || "";

    if (savedTheme) setTheme(savedTheme);
    setIsGlitchActive(savedGlitch);
    setIsCRTActive(savedCRT);
    setIsSilent(savedSilent);
    setVoicePitch(savedPitch);
    setIsParticlesDisabled(savedParticles);
    setN8nUrl(savedN8nUrl);
    if (savedN8nUrl) setN8nStatus('connected');
  }, []);

  // Clocks and Timers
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

  const addLog = useCallback((message: string, type: string = 'info') => {
    const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setLogs(prev => [...prev, { timestamp, message, type }].slice(-50));
  }, []);

  const speak = (text: string) => {
    if (isSilent || !mounted) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = voicePitch;
    utterance.lang = 'es-ES';
    utterance.onstart = () => setOrbState("processing");
    utterance.onend = () => setOrbState("idle");
    window.speechSynthesis.speak(utterance);
  };

  const handleCommand = async (command: string) => {
    setOrbState("processing");
    addLog(`Entrada Neural: ${command}`, "info");

    try {
      const interpretation = await aiCommandInterpretation({ command });
      
      if (interpretation.action === 'navigate' && interpretation.panelName) {
        setActivePanel(interpretation.panelName as PanelType);
        addLog(`Protocolo de Navegación: ${interpretation.panelName.toUpperCase()}`, "success");
        setOrbState("idle");
      } else if (interpretation.action === 'inform' && interpretation.response) {
        addLog(`Respuesta ALTERCORE: Generada`, "success");
        speak(interpretation.response);
      }
    } catch (error) {
      addLog("Error en Núcleo Cognitivo", "error");
      setOrbState("idle");
    }
  };

  if (!mounted) return <div className="h-screen w-full bg-[#050308]" />;

  return (
    <div 
      className={cn(
        "relative flex h-screen w-full bg-[#050308] overflow-hidden text-foreground font-body tech-bg",
        isCRTActive && "scanlines"
      )}
      data-theme={theme}
    >
      {/* Background Glows */}
      <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
         <div className="absolute -top-[20%] -left-[10%] w-[60%] h-[60%] bg-primary/10 blur-[120px] rounded-full" />
         <div className="absolute -bottom-[20%] -right-[10%] w-[50%] h-[50%] bg-secondary/5 blur-[100px] rounded-full" />
      </div>

      <Sidebar 
        activePanel={activePanel} 
        setActivePanel={setActivePanel} 
        sessionTime={sessionTime}
        battery={battery}
        ping={ping}
        isEncrypted={isQuantumEncrypted}
        n8nStatus={n8nStatus}
      />

      <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <header className="h-16 glass-panel flex items-center justify-between px-10 border-b border-white/5 bg-black/20">
          <div className="flex items-center gap-6">
            <div className={cn(
              "text-[10px] font-headline tracking-[0.4em] uppercase text-primary transition-all flex items-center gap-2",
              isGlitchActive && "glitch-text"
            )}>
              <Zap className="size-3" />
              ALTERCORE // {activePanel.toUpperCase()}
            </div>
          </div>
          
          <div className="flex gap-10 items-center font-code text-[11px] tracking-[0.2em] text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="text-[9px] opacity-40 uppercase">Sincronización:</span>
              <span className="text-primary font-bold tracking-[0.3em]">[ {currentTime} ]</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[9px] opacity-40 uppercase">Calendario:</span>
              <span>[ {currentDate} ]</span>
            </div>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-8 relative overflow-hidden">
          <div className="w-full max-w-[1400px] h-full flex flex-col items-center">
            
            {activePanel === 'voice' && (
              <div className="w-full h-full flex flex-col items-center justify-center relative animate-in fade-in zoom-in duration-700">
                <OrbitalHUD state={orbState} isParticlesDisabled={isParticlesDisabled} />
              </div>
            )}

            {activePanel === 'settings' && (
              <CoreConfig 
                theme={theme} 
                setTheme={(t) => { setTheme(t); localStorage.setItem('altercore_theme', t); }} 
                isGlitchActive={isGlitchActive}
                setIsGlitchActive={(v) => { setIsGlitchActive(v); localStorage.setItem('altercore_glitch', v.toString()); }}
                isCRTActive={isCRTActive}
                setIsCRTActive={(v) => { setIsCRTActive(v); localStorage.setItem('altercore_crt', v.toString()); }}
                isSilent={isSilent}
                setIsSilent={(v) => { setIsSilent(v); localStorage.setItem('altercore_silent', v.toString()); }}
                voicePitch={voicePitch}
                setVoicePitch={(v) => { setVoicePitch(v); localStorage.setItem('altercore_pitch', v.toString()); }}
                isParticlesDisabled={isParticlesDisabled}
                setIsParticlesDisabled={(v) => { setIsParticlesDisabled(v); localStorage.setItem('altercore_particles_disabled', v.toString()); }}
                isEncrypted={isQuantumEncrypted}
                setIsEncrypted={setIsQuantumEncrypted}
                n8nUrl={n8nUrl}
                setN8nUrl={setN8nUrl}
                setN8nStatus={setN8nStatus}
              />
            )}

            {activePanel === 'status' && (
              <StatusDashboard />
            )}

            {activePanel === 'tools' && (
              <ThreatMatrix fps={fps} />
            )}

            {activePanel === 'logs' && (
              <div className="w-full h-full glass-panel p-4 rounded-sm neon-border-gradient overflow-hidden">
                <SystemLogs logs={logs} />
              </div>
            )}
          </div>
        </div>

        {activePanel === 'voice' && (
          <div className="h-32 px-10 pb-8 animate-in slide-in-from-bottom-10 duration-500">
            <div className="h-full glass-panel border border-primary/20 p-1 bg-black/40">
              <CommandInput 
                onCommand={handleCommand} 
                isProcessing={orbState === 'processing'}
                onListeningStart={() => setOrbState('listening')}
                onListeningEnd={() => setOrbState('idle')}
              />
            </div>
          </div>
        )}
      </main>
      <Toaster />
    </div>
  );
}