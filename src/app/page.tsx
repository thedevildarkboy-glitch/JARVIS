"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Zap, AlertCircle, Shield } from "lucide-react";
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
  
  const [isGlitchActive, setIsGlitchActive] = useState(false);
  const [isCRTActive, setIsCRTActive] = useState(true);
  const [isSilent, setIsSilent] = useState(false);
  const [voicePitch, setVoicePitch] = useState(1);
  const [isParticlesDisabled, setIsParticlesDisabled] = useState(false);
  const [isQuantumEncrypted, setIsQuantumEncrypted] = useState(true);
  const [n8nUrl, setN8nUrl] = useState("");
  const [n8nStatus, setN8nStatus] = useState<N8nStatus>('disconnected');
  
  const [mounted, setMounted] = useState(false);
  const [currentTime, setCurrentTime] = useState("");
  const [currentDate, setCurrentDate] = useState("");
  const [sessionTime, setSessionTime] = useState("00h : 00m : 00s");

  const { battery, ping, fps } = useTelemetry();

  useEffect(() => {
    setMounted(true);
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
    try {
      const interpretation = await aiCommandInterpretation({ command });
      if (interpretation.action === 'navigate' && interpretation.panelName) {
        setActivePanel(interpretation.panelName as PanelType);
        setOrbState("idle");
      } else if (interpretation.action === 'inform' && interpretation.response) {
        speak(interpretation.response);
      }
    } catch (error) {
      setOrbState("idle");
    }
  };

  if (!mounted) return <div className="h-screen w-full bg-[#050308]" />;

  return (
    <div 
      className={cn(
        "relative flex h-screen w-full tech-bg overflow-hidden text-foreground font-body",
        isCRTActive && "scanlines"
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
      />

      <main className="flex-1 flex flex-col relative z-10 p-4 gap-4">
        <header className="h-14 glass-panel flex items-center justify-between px-8 border border-white/5 bg-black/40 rounded-sm">
          <div className="flex items-center gap-4 text-[10px] tracking-[0.4em] uppercase text-primary font-headline">
            <Zap className="size-3 fill-primary" />
            ALTERCORE // {activePanel === 'voice' ? 'VOICE' : activePanel.toUpperCase()}
          </div>
          
          <div className="flex gap-8 items-center font-code text-[10px] tracking-[0.2em] text-muted-foreground">
            <div className="flex items-center gap-2">
              <span className="opacity-40 uppercase">Sincronización:</span>
              <span className="text-primary/80 font-bold">[ {currentTime} ]</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="opacity-40 uppercase">Calendario:</span>
              <span className="text-foreground/80">[ {currentDate} ]</span>
            </div>
          </div>
        </header>

        <div className="flex-1 flex items-center justify-center relative">
          {activePanel === 'voice' && (
            <div className="w-full h-full flex flex-col items-center justify-center">
              <OrbitalHUD state={orbState} isParticlesDisabled={isParticlesDisabled} />
            </div>
          )}

          {activePanel === 'settings' && (
            <CoreConfig 
              theme={theme} setTheme={setTheme} 
              isGlitchActive={isGlitchActive} setIsGlitchActive={setIsGlitchActive}
              isCRTActive={isCRTActive} setIsCRTActive={setIsCRTActive}
              isSilent={isSilent} setIsSilent={setIsSilent}
              voicePitch={voicePitch} setVoicePitch={setVoicePitch}
              isParticlesDisabled={isParticlesDisabled} setIsParticlesDisabled={setIsParticlesDisabled}
              isEncrypted={isQuantumEncrypted} setIsEncrypted={setIsQuantumEncrypted}
              n8nUrl={n8nUrl} setN8nUrl={setN8nUrl} setN8nStatus={setN8nStatus}
            />
          )}

          {activePanel === 'status' && <StatusDashboard />}
          {activePanel === 'tools' && <ThreatMatrix fps={fps} />}
          {activePanel === 'logs' && (
            <div className="w-full h-full glass-panel p-4 rounded-sm border border-white/5">
              <SystemLogs logs={logs} />
            </div>
          )}
        </div>

        {activePanel === 'voice' && (
          <div className="pb-4 px-40">
            <div className="glass-panel border border-primary/20 bg-black/60 rounded-sm">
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