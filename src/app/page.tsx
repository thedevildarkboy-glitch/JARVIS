"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Clock, Calendar, Zap, ShieldCheck } from "lucide-react";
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

export type OrbState = "idle" | "listening" | "processing";
export type PanelType = 'voice' | 'status' | 'logs' | 'tools' | 'settings';

export default function AlterCoreApp() {
  const [activePanel, setActivePanel] = useState<PanelType>('voice');
  const [orbState, setOrbState] = useState<OrbState>("idle");
  const [logs, setLogs] = useState<any[]>([]);
  const [theme, setTheme] = useState("default");
  const [isGlitchActive, setIsGlitchActive] = useState(false);
  const [isCRTActive, setIsCRTActive] = useState(true);
  const [isSilent, setIsSilent] = useState(false);
  const [voicePitch, setVoicePitch] = useState(1);
  const [isParticlesDisabled, setIsParticlesDisabled] = useState(false);
  const [isQuantumEncrypted, setIsQuantumEncrypted] = useState(true);
  
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [fatigueLevel, setFatigueLevel] = useState(0); 
  const [currentTime, setCurrentTime] = useState<string>("");
  const [currentDate, setCurrentDate] = useState<string>("");

  const { battery, ping, fps } = useTelemetry();

  // Load persistence
  useEffect(() => {
    const savedTheme = localStorage.getItem('altercore_theme');
    const savedGlitch = localStorage.getItem('altercore_glitch') === 'true';
    const savedCRT = localStorage.getItem('altercore_crt') !== 'false';
    const savedSilent = localStorage.getItem('altercore_silent') === 'true';
    const savedPitch = parseFloat(localStorage.getItem('altercore_pitch') || '1');
    const savedParticles = localStorage.getItem('altercore_particles_disabled') === 'true';

    if (savedTheme) setTheme(savedTheme);
    setIsGlitchActive(savedGlitch);
    setIsCRTActive(savedCRT);
    setIsSilent(savedSilent);
    setVoicePitch(savedPitch);
    setIsParticlesDisabled(savedParticles);
  }, []);

  useEffect(() => {
    setSessionStartTime(Date.now());
    
    const updateDateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-GB', { hour12: false }));
      setCurrentDate(now.toLocaleDateString('es-ES', { day: '2-digit', month: '2-digit', year: 'numeric' }));
    };
    updateDateTime();
    const clockTimer = setInterval(updateDateTime, 1000);
    
    return () => clearInterval(clockTimer);
  }, []);

  useEffect(() => {
    if (!sessionStartTime) return;
    const fatigueTimer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - sessionStartTime) / 60000);
      setFatigueLevel(elapsed);
    }, 60000);
    return () => clearInterval(fatigueTimer);
  }, [sessionStartTime]);

  const addLog = useCallback((message: string, type: string = 'info') => {
    const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setLogs(prev => [...prev, { timestamp, message, type }].slice(-50));
  }, []);

  const speak = (text: string) => {
    if (isSilent) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = voicePitch;
    utterance.rate = 1;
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

  return (
    <div 
      className={cn(
        "relative flex h-screen w-full bg-background overflow-hidden text-foreground font-body",
        isCRTActive && "scanlines"
      )}
      data-theme={theme}
    >
      <Sidebar 
        activePanel={activePanel} 
        setActivePanel={setActivePanel} 
        fatigueLevel={fatigueLevel}
        battery={battery}
        isEncrypted={isQuantumEncrypted}
      />

      <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <header className="h-16 glass-panel flex items-center justify-between px-10 border-b border-white/5">
          <div className="flex items-center gap-6">
            <div className={cn(
              "text-[11px] font-headline tracking-[0.4em] uppercase text-primary transition-all flex items-center gap-2",
              isGlitchActive && "glitch-text"
            )}>
              <Zap className="size-3" />
              ALTERCORE // {activePanel.toUpperCase()}
            </div>
          </div>
          
          <div className="flex gap-8 items-center">
            <div className="flex flex-col items-end gap-0.5">
              <div className="flex items-center gap-2 text-[12px] font-code text-primary font-bold tracking-widest">
                <Clock className="size-3" />
                <span>{currentTime || "--:--:--"}</span>
              </div>
              <div className="flex items-center gap-2 text-[8px] font-code text-muted-foreground uppercase tracking-[0.2em]">
                <Calendar className="size-2" />
                <span>{currentDate || "--/--/----"}</span>
              </div>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="flex gap-4 text-[10px] font-code text-muted-foreground uppercase tracking-widest">
              <div className="flex gap-1.5 items-center">
                <div className={cn("size-1.5 rounded-full", ping < 100 ? "bg-secondary" : "bg-destructive")} />
                <span>LINK: {ping}MS</span>
              </div>
            </div>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-8 relative overflow-hidden">
          <div className="w-full max-w-[1200px] h-full flex flex-col items-center">
            
            {activePanel === 'voice' && (
              <div className="w-full h-full flex items-center justify-center relative">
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
              />
            )}

            {activePanel === 'status' && (
              <StatusDashboard />
            )}

            {activePanel === 'tools' && (
              <ThreatMatrix fps={fps} />
            )}

            {activePanel === 'logs' && (
              <div className="w-full h-full glass-panel p-4 rounded-sm neon-border-gradient">
                <SystemLogs logs={logs} />
              </div>
            )}
          </div>
        </div>

        {activePanel === 'voice' && (
          <div className="h-32 px-10 pb-8 animate-in slide-in-from-bottom-10 duration-500">
            <div className="h-full glass-panel neon-border-gradient p-1">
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
    </div>
  );
}