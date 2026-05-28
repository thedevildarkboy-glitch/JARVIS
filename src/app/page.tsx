"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Mic, Activity, Clock, Wrench, Settings, Zap } from "lucide-react";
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

export default function AetherCoreApp() {
  const [activePanel, setActivePanel] = useState<PanelType>('voice');
  const [orbState, setOrbState] = useState<OrbState>("idle");
  const [logs, setLogs] = useState<any[]>([]);
  const [theme, setTheme] = useState("default");
  const [isGlitchActive, setIsGlitchActive] = useState(false);
  const [isCRTActive, setIsCRTActive] = useState(true);
  const [isSilent, setIsSilent] = useState(false);
  const [voicePitch, setVoicePitch] = useState(1);
  const [sessionStartTime, setSessionStartTime] = useState<number | null>(null);
  const [fatigueLevel, setFatigueLevel] = useState(0); 
  const [currentTime, setCurrentTime] = useState<string>("--:--:--");

  const { battery, ping, fps } = useTelemetry();

  const addLog = useCallback((message: string, type: string = 'info') => {
    const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setLogs(prev => [...prev, { timestamp, message, type }].slice(-50));
  }, []);

  // Sync clock and session start
  useEffect(() => {
    setSessionStartTime(Date.now());
    
    const updateTime = () => {
      setCurrentTime(new Date().toLocaleTimeString('en-GB', { hour12: false }));
    };
    updateTime();
    const clockTimer = setInterval(updateTime, 1000);
    
    return () => clearInterval(clockTimer);
  }, []);

  // Sync fatigue counter
  useEffect(() => {
    if (!sessionStartTime) return;
    
    const fatigueTimer = setInterval(() => {
      const elapsed = Math.floor((Date.now() - sessionStartTime) / 60000);
      setFatigueLevel(elapsed);
    }, 60000);
    return () => clearInterval(fatigueTimer);
  }, [sessionStartTime]);

  const speak = (text: string) => {
    if (isSilent) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = voicePitch;
    utterance.rate = 1;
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
        addLog(`Respuesta JARVIS: Generada`, "success");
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
      />

      <main className="flex-1 flex flex-col relative z-10 overflow-hidden">
        <header className="h-16 border-b border-white/5 glass-panel flex items-center justify-between px-10">
          <div className="flex items-center gap-6">
            <div className={cn(
              "text-[11px] font-headline tracking-[0.4em] uppercase text-primary transition-all",
              isGlitchActive && "glitch-text"
            )}>
              <Zap className="inline size-3 mr-2 mb-0.5" />
              SISTEMA // {activePanel.toUpperCase()}
            </div>
          </div>
          <div className="flex gap-8 text-[10px] font-code text-muted-foreground uppercase tracking-widest">
            <div className="flex gap-2"><span>PING:</span> <span className="text-secondary">{ping}MS</span></div>
            <div className="flex gap-2"><span>FPS:</span> <span className="text-secondary">{fps}</span></div>
            <div className="flex gap-2 border-l border-white/10 pl-6">
              <Clock className="size-3 text-primary inline" /> 
              <span>{currentTime}</span>
            </div>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center p-8 relative overflow-hidden">
          <div className="w-full max-w-[1200px] h-full flex flex-col justify-center items-center">
            
            {activePanel === 'voice' && (
              <div className="w-full h-full flex items-center justify-center relative">
                <OrbitalHUD state={orbState} />
              </div>
            )}

            {activePanel === 'settings' && (
              <CoreConfig 
                theme={theme} 
                setTheme={setTheme} 
                isGlitchActive={isGlitchActive}
                setIsGlitchActive={setIsGlitchActive}
                isCRTActive={isCRTActive}
                setIsCRTActive={setIsCRTActive}
                isSilent={isSilent}
                setIsSilent={setIsSilent}
                voicePitch={voicePitch}
                setVoicePitch={setVoicePitch}
              />
            )}

            {activePanel === 'status' && (
              <StatusDashboard telemetry={{ battery, ping, fps }} />
            )}

            {activePanel === 'tools' && (
              <ThreatMatrix fps={fps} />
            )}

            {activePanel === 'logs' && (
              <div className="w-full h-[600px] glass-panel p-4 rounded-sm">
                <SystemLogs logs={logs} />
              </div>
            )}
          </div>
        </div>

        <div className="h-32 px-10 pb-8">
          <div className="h-full glass-panel neon-border p-1">
            <CommandInput 
              onCommand={handleCommand} 
              isProcessing={orbState === 'processing'}
              onListeningStart={() => setOrbState('listening')}
              onListeningEnd={() => setOrbState('idle')}
            />
          </div>
        </div>
      </main>
    </div>
  );
}