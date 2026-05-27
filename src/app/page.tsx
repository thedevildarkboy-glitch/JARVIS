"use client";

import React, { useState, useEffect, useCallback } from "react";
import { 
  Mic, 
  Activity, 
  Clock, 
  Wrench, 
  Settings, 
  Cpu, 
  Wifi, 
  Database,
  Info,
  ChevronRight
} from "lucide-react";
import { OrbitalHUD } from "@/components/AetherCore/OrbitalHUD";
import { MetricBar } from "@/components/AetherCore/MetricBar";
import { SystemLogs } from "@/components/AetherCore/SystemLogs";
import { StatusDashboard } from "@/components/AetherCore/StatusDashboard";
import { CommandInput } from "@/components/AetherCore/CommandInput";
import { aiCommandInterpretation } from "@/ai/flows/ai-command-interpretation";
import { analyzeLogEntries } from "@/ai/flows/ai-log-analysis";
import { cn } from "@/lib/utils";

type PanelType = 'voice' | 'status' | 'logs' | 'tools' | 'settings';

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "warn" | "error" | "success";
}

export default function AetherCoreApp() {
  const [activePanel, setActivePanel] = useState<PanelType>('voice');
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [time, setTime] = useState("");
  const [ping, setPing] = useState(24);
  const [isAIProcessing, setIsAIProcessing] = useState(false);
  const [aiResponse, setAiResponse] = useState<string | null>(null);
  
  const [metrics, setMetrics] = useState({
    cpu: 12.4,
    ram: 44.2,
    net: 1.2
  });

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setLogs(prev => [...prev, { timestamp, message, type }].slice(-50));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date().toLocaleTimeString('en-GB', { hour12: false }));
      setPing(Math.floor(Math.random() * 20) + 12);
      setMetrics(prev => ({
        cpu: Math.max(8, Math.min(95, prev.cpu + (Math.random() - 0.5) * 2)),
        ram: Math.max(30, Math.min(85, prev.ram + (Math.random() - 0.5) * 0.5)),
        net: Math.max(0.1, Math.min(100, prev.net + (Math.random() - 0.5) * 5))
      }));
    }, 1000);
    
    addLog("AetherCore OS Boot Sequence Initiated", "success");
    addLog("Neural Matrix Handshake: Successful", "success");
    addLog("Quantum Firewall Protocol 'Mark-83' Active", "info");
    
    return () => clearInterval(timer);
  }, [addLog]);

  const handleCommand = async (command: string) => {
    setIsAIProcessing(true);
    setAiResponse(null);
    addLog(`User Transmission: ${command.toUpperCase()}`, "info");

    try {
      const interpretation = await aiCommandInterpretation({ command });
      
      if (interpretation.action === 'navigate' && interpretation.panelName) {
        setActivePanel(interpretation.panelName);
        addLog(`Navigation Protocol: Re-routing to ${interpretation.panelName.toUpperCase()}`, "success");
      } else if (interpretation.action === 'inform' && interpretation.response) {
        setAiResponse(interpretation.response);
        addLog(`JARVIS Interface: ${interpretation.response.substring(0, 30)}...`, "info");
      }
    } catch (error) {
      addLog("AI Interpretation Failure: Kernel Error", "error");
    } finally {
      setIsAIProcessing(false);
    }
  };

  const NavItem = ({ id, icon: Icon, label }: { id: PanelType, icon: any, label: string }) => (
    <button
      onClick={() => setActivePanel(id)}
      className={cn(
        "w-full group flex items-center gap-3 p-3 text-[10px] uppercase tracking-[0.2em] font-headline transition-all border-l-2",
        activePanel === id 
          ? "border-primary bg-primary/10 text-primary" 
          : "border-transparent text-muted-foreground hover:bg-white/5 hover:text-foreground"
      )}
    >
      <Icon className={cn("size-4 transition-transform group-hover:scale-110", activePanel === id ? "text-primary" : "text-muted-foreground")} />
      <span>{label}</span>
      {activePanel === id && <div className="ml-auto w-1 h-1 bg-primary rounded-full shadow-[0_0_8px_hsl(var(--primary))]" />}
    </button>
  );

  return (
    <div className="relative flex h-screen w-full bg-background overflow-hidden text-foreground font-body">
      {/* Scanline Effect Overlay */}
      <div className="scanline" />

      {/* LEFT SIDEBAR */}
      <aside className="w-64 glass-panel border-r border-white/5 flex flex-col relative z-20">
        <div className="p-6 border-b border-white/5">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 bg-primary animate-pulse rounded-sm shadow-[0_0_10px_hsl(var(--primary))]" />
            <h1 className="font-headline font-bold text-xl tracking-tighter text-glow">AETHERCORE</h1>
          </div>
          <div className="text-[9px] text-muted-foreground tracking-[0.3em] font-headline uppercase opacity-70">
            Advanced OS v4.2.1
          </div>
        </div>

        <div className="flex-1 py-4 overflow-y-auto">
          <div className="px-6 mb-4 text-[9px] uppercase tracking-widest text-muted-foreground/60 font-headline">Navigation</div>
          <nav className="space-y-1">
            <NavItem id="voice" icon={Mic} label="Neural Interface" />
            <NavItem id="status" icon={Activity} label="System Status" />
            <NavItem id="logs" icon={Clock} label="Historical Logs" />
            <NavItem id="tools" icon={Wrench} label="Threat Matrix" />
            <NavItem id="settings" icon={Settings} label="Core Config" />
          </nav>

          <div className="px-6 mt-12 space-y-6">
            <div className="text-[9px] uppercase tracking-widest text-muted-foreground/60 font-headline">Real-time Biometrics</div>
            <MetricBar label="CPU Architecture" value={metrics.cpu} />
            <MetricBar label="RAM Allocation" value={metrics.ram} colorClass="bg-secondary" />
            <MetricBar label="Net Throughput" value={metrics.net} />
          </div>
        </div>

        <div className="p-4 border-t border-white/5 bg-black/20">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase tracking-widest">
            <span className="flex items-center gap-1"><div className="w-1.5 h-1.5 bg-secondary rounded-full" /> STARK CORE</span>
            <span>ALPHA-7</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 relative flex flex-col z-10">
        {/* HUD CORNERS */}
        <div className="hud-corner hud-corner-tl m-4 border-primary/30" />
        <div className="hud-corner hud-corner-tr m-4 border-primary/30" />
        <div className="hud-corner hud-corner-bl m-4 border-primary/30" />
        <div className="hud-corner hud-corner-br m-4 border-primary/30" />

        {/* TOP HUD BAR */}
        <header className="h-14 border-b border-white/5 glass-panel flex items-center justify-between px-8 relative">
          <div className="flex items-center gap-6">
            <div className="text-[11px] font-headline tracking-[0.3em] uppercase text-primary text-glow">
              {activePanel === 'voice' ? 'Main Neural Core' : `Sub-System // ${activePanel}`}
            </div>
            <div className="h-4 w-[1px] bg-white/10" />
            <div className="flex items-center gap-2 text-[10px] font-code text-muted-foreground">
              <Cpu className="size-3" /> <span className="text-foreground">CORE_LOAD: {metrics.cpu.toFixed(1)}%</span>
            </div>
          </div>
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-[10px] font-code">
              <Wifi className="size-3 text-secondary" /> <span className="opacity-60">PING:</span> <span className="text-secondary">{ping}ms</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-code">
              <Clock className="size-3" /> <span className="text-foreground">{time}</span>
            </div>
          </div>
        </header>

        {/* DYNAMIC CONTENT PANELS */}
        <div className="flex-1 relative overflow-hidden">
          <div className={cn("absolute inset-0 transition-opacity duration-500", activePanel === 'voice' ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none")}>
            <OrbitalHUD />
            {aiResponse && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-24 w-full max-w-md p-4 glass-panel border border-primary/40 rounded-sm animate-in fade-in slide-in-from-bottom-4">
                <div className="flex items-start gap-3">
                   <Info className="size-4 text-primary mt-1 shrink-0" />
                   <p className="text-xs leading-relaxed text-primary-foreground font-medium">{aiResponse}</p>
                </div>
              </div>
            )}
          </div>

          <div className={cn("absolute inset-0 transition-opacity duration-500", activePanel === 'status' ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none")}>
            <StatusDashboard metrics={metrics} />
          </div>

          <div className={cn("absolute inset-0 transition-opacity duration-500", activePanel === 'logs' ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none")}>
            <div className="w-full h-full max-w-4xl mx-auto p-12">
               <div className="h-full glass-panel rounded-sm overflow-hidden border border-primary/20">
                 <SystemLogs logs={logs} />
               </div>
            </div>
          </div>

          <div className={cn("absolute inset-0 transition-opacity duration-500 flex items-center justify-center", activePanel === 'tools' ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none")}>
             <div className="text-center space-y-4">
               <Wrench className="size-16 text-primary mx-auto animate-pulse" />
               <h2 className="text-xl font-headline tracking-widest uppercase text-glow">Threat Matrix Scanner</h2>
               <p className="text-xs text-muted-foreground uppercase tracking-widest">Scanning local subnets for quantum anomalies...</p>
               <div className="w-64 h-1 bg-white/5 mx-auto overflow-hidden rounded-full">
                 <div className="h-full bg-primary animate-ticker w-full" />
               </div>
             </div>
          </div>

          <div className={cn("absolute inset-0 transition-opacity duration-500", activePanel === 'settings' ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none")}>
            <div className="max-w-xl mx-auto p-12 space-y-8">
              <h2 className="text-xl font-headline tracking-widest uppercase border-b border-primary/30 pb-4">Core Config Suite</h2>
              <div className="space-y-6">
                {[
                  { label: "AI Neural Profile", value: "JARVIS Protocol", options: ["JARVIS Protocol", "FRIDAY Protocol"] },
                  { label: "Holographic Feedback", value: 85, type: "range" },
                  { label: "Quantum Encryption", value: true, type: "toggle" }
                ].map((setting, i) => (
                  <div key={i} className="flex items-center justify-between p-4 glass-panel border border-white/5">
                    <span className="text-xs uppercase tracking-widest text-muted-foreground">{setting.label}</span>
                    <div className="text-xs font-bold text-primary flex items-center gap-2 cursor-pointer hover:underline">
                      {setting.value.toString()} <ChevronRight className="size-3" />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM HUD TICKER */}
        <div className="h-8 border-t border-white/5 glass-panel flex items-center overflow-hidden">
          <div className="whitespace-nowrap flex animate-ticker">
            <span className="inline-block px-12 text-[10px] uppercase tracking-[0.4em] font-headline text-muted-foreground/60">
              AETHERCORE OS CORE v4.2.1 // STARK INDUSTRIES MULTI-THREADING QUANTUM NETWORK ARCHITECTURE // STATUS: OPERATIONAL // KERNEL_LOAD: STABLE // SESSION_TOKEN: ALPHA-7-TX-99
            </span>
            <span className="inline-block px-12 text-[10px] uppercase tracking-[0.4em] font-headline text-muted-foreground/60">
              AETHERCORE OS CORE v4.2.1 // STARK INDUSTRIES MULTI-THREADING QUANTUM NETWORK ARCHITECTURE // STATUS: OPERATIONAL // KERNEL_LOAD: STABLE // SESSION_TOKEN: ALPHA-7-TX-99
            </span>
          </div>
        </div>

        {/* COMMAND ZONE (FLOATING BOTTOM) */}
        <div className="h-24 px-8 pb-4 relative">
          <div className="h-full w-full glass-panel rounded-sm border border-primary/30 shadow-[0_-10px_40px_rgba(181,123,255,0.05)]">
            <CommandInput onCommand={handleCommand} isLoading={isAIProcessing} />
          </div>
        </div>

        {/* FOOTER BAR */}
        <footer className="h-8 border-t border-white/5 flex items-center justify-between px-8 text-[9px] text-muted-foreground/40 uppercase tracking-[0.3em] font-headline">
          <div>STARK INDUSTRIES // AI DIVISION</div>
          <div>ENCRYPTION_PROTOCOL: AES-512 // SESSION_ID: ALPHA-7</div>
        </footer>
      </main>
    </div>
  );
}