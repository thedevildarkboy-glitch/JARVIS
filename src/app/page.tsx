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
  ChevronRight,
  ShieldCheck,
  Zap,
  Lock
} from "lucide-react";
import { OrbitalHUD } from "@/components/AetherCore/OrbitalHUD";
import { MetricBar } from "@/components/AetherCore/MetricBar";
import { SystemLogs } from "@/components/AetherCore/SystemLogs";
import { StatusDashboard } from "@/components/AetherCore/StatusDashboard";
import { CommandInput } from "@/components/AetherCore/CommandInput";
import { aiCommandInterpretation } from "@/ai/flows/ai-command-interpretation";
import { cn } from "@/lib/utils";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";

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
  
  // Real Settings State
  const [settings, setSettings] = useState({
    neuralProfile: "JARVIS Protocol",
    glowIntensity: 85,
    encryptionActive: true
  });

  // Tools Simulation State
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);
  const [threatsFound, setThreatsFound] = useState(0);

  const [metrics, setMetrics] = useState({
    cpu: 12.4,
    ram: 44.2,
    net: 1.2
  });

  const addLog = useCallback((message: string, type: LogEntry['type'] = 'info') => {
    const timestamp = new Date().toLocaleTimeString('en-GB', { hour12: false });
    setLogs(prev => [...prev, { timestamp, message, type }].slice(-100));
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-GB', { hour12: false }));
      setPing(Math.floor(Math.random() * 20) + 12);
      setMetrics(prev => ({
        cpu: Math.max(8, Math.min(95, prev.cpu + (Math.random() - 0.5) * 4)),
        ram: Math.max(30, Math.min(85, prev.ram + (Math.random() - 0.5) * 1)),
        net: Math.max(0.1, Math.min(100, prev.net + (Math.random() - 0.5) * 10))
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
    addLog(`Neural Input Received: ${command}`, "info");

    try {
      const interpretation = await aiCommandInterpretation({ command });
      
      if (interpretation.action === 'navigate' && interpretation.panelName) {
        setActivePanel(interpretation.panelName);
        addLog(`Routing Protocol: Active -> ${interpretation.panelName.toUpperCase()}`, "success");
      } else if (interpretation.action === 'inform' && interpretation.response) {
        setAiResponse(interpretation.response);
        addLog(`JARVIS Output: Data transmission complete`, "success");
      }
    } catch (error) {
      addLog("Cognitive Kernel Linkage Error", "error");
    } finally {
      setIsAIProcessing(false);
    }
  };

  const startThreatScan = () => {
    if (isScanning) return;
    setIsScanning(true);
    setScanProgress(0);
    setThreatsFound(0);
    addLog("Initializing Threat Matrix Scan...", "warn");
    
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          const found = Math.floor(Math.random() * 2);
          setThreatsFound(found);
          addLog(found === 0 ? "Scan Complete: No anomalies detected" : `Scan Complete: ${found} potential breach isolated`, found === 0 ? "success" : "error");
          return 100;
        }
        return prev + 2;
      });
    }, 50);
  };

  const NavItem = ({ id, icon: Icon, label }: { id: PanelType, icon: any, label: string }) => (
    <button
      onClick={() => setActivePanel(id)}
      className={cn(
        "w-full group flex items-center gap-3 p-3 text-[10px] uppercase tracking-[0.2em] font-headline transition-all border-l-2 relative overflow-hidden",
        activePanel === id 
          ? "border-primary bg-primary/10 text-primary shadow-[inset_10px_0_20px_-10px_rgba(181,123,255,0.2)]" 
          : "border-transparent text-muted-foreground hover:bg-white/5 hover:text-foreground"
      )}
    >
      <Icon className={cn("size-4 transition-transform duration-500 group-hover:scale-125", activePanel === id ? "text-primary" : "text-muted-foreground")} />
      <span>{label}</span>
      {activePanel === id && <div className="ml-auto w-1 h-3 bg-primary shadow-[0_0_10px_hsl(var(--primary))]" />}
    </button>
  );

  return (
    <div className="relative flex h-screen w-full bg-background overflow-hidden text-foreground font-body">
      {/* Dynamic Background Overlay */}
      <div className="scanline" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(181,123,255,0.05)_0%,transparent_100%)] pointer-events-none" />

      {/* LEFT SIDEBAR */}
      <aside className="w-64 glass-panel border-r border-white/5 flex flex-col relative z-20">
        <div className="p-6 border-b border-white/5 relative group">
          <div className="flex items-center gap-2 mb-1">
            <div className="w-3 h-3 bg-primary animate-pulse rounded-sm shadow-[0_0_15px_hsl(var(--primary))]" />
            <h1 className="font-headline font-bold text-xl tracking-tighter text-glow group-hover:tracking-normal transition-all duration-700">AETHERCORE</h1>
          </div>
          <div className="text-[9px] text-muted-foreground tracking-[0.3em] font-headline uppercase opacity-70">
            Synthetic Interface v4.5.0
          </div>
        </div>

        <div className="flex-1 py-4 overflow-y-auto custom-scrollbar">
          <div className="px-6 mb-4 text-[9px] uppercase tracking-widest text-muted-foreground/40 font-headline">Main Systems</div>
          <nav className="space-y-1 px-2">
            <NavItem id="voice" icon={Mic} label="Neural Interface" />
            <NavItem id="status" icon={Activity} label="System Status" />
            <NavItem id="logs" icon={Clock} label="Historical Logs" />
            <NavItem id="tools" icon={Wrench} label="Threat Matrix" />
            <NavItem id="settings" icon={Settings} label="Core Config" />
          </nav>

          <div className="px-6 mt-12 space-y-6">
            <div className="text-[9px] uppercase tracking-widest text-muted-foreground/40 font-headline">Live Biometrics</div>
            <MetricBar label="Core Architecture" value={metrics.cpu} />
            <MetricBar label="Neural Memory" value={metrics.ram} colorClass="bg-secondary" />
            <MetricBar label="Flux Bandwidth" value={metrics.net} />
          </div>
        </div>

        <div className="p-4 border-t border-white/5 bg-black/40">
          <div className="flex items-center justify-between text-[10px] text-muted-foreground uppercase tracking-widest font-headline">
            <span className="flex items-center gap-2">
              <div className={cn("w-1.5 h-1.5 rounded-full", settings.encryptionActive ? "bg-secondary animate-pulse" : "bg-destructive")} /> 
              {settings.encryptionActive ? "SECURE NODE" : "UNSECURED"}
            </span>
            <span className="opacity-40">ALPHA-9</span>
          </div>
        </div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="flex-1 relative flex flex-col z-10">
        {/* HUD ELEMENTS */}
        <div className="hud-corner hud-corner-tl m-4 border-primary/20" />
        <div className="hud-corner hud-corner-tr m-4 border-primary/20" />
        <div className="hud-corner hud-corner-bl m-4 border-primary/20" />
        <div className="hud-corner hud-corner-br m-4 border-primary/20" />

        {/* TOP HUD BAR */}
        <header className="h-14 border-b border-white/5 glass-panel flex items-center justify-between px-8 relative z-20">
          <div className="flex items-center gap-6">
            <div className="text-[11px] font-headline tracking-[0.4em] uppercase text-primary text-glow flex items-center gap-3">
              <Zap className="size-3 animate-pulse" />
              {activePanel === 'voice' ? 'Main Neural Core' : `SYSTEMS // ${activePanel}`}
            </div>
            <div className="h-4 w-[1px] bg-white/10" />
            <div className="flex items-center gap-4 text-[10px] font-code">
               <div className="flex items-center gap-2">
                 <span className="text-muted-foreground">CPU:</span>
                 <span className="text-foreground">{metrics.cpu.toFixed(1)}%</span>
               </div>
               <div className="flex items-center gap-2">
                 <span className="text-muted-foreground">MEM:</span>
                 <span className="text-secondary">{metrics.ram.toFixed(1)}%</span>
               </div>
            </div>
          </div>
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2 text-[10px] font-code">
              <Wifi className={cn("size-3 transition-colors", ping < 20 ? "text-secondary" : "text-yellow-500")} /> 
              <span className="opacity-40">LATENCY:</span> 
              <span className="text-secondary font-bold">{ping}ms</span>
            </div>
            <div className="flex items-center gap-2 text-[10px] font-code border-l border-white/10 pl-6">
              <Clock className="size-3 text-primary" /> 
              <span className="text-foreground tracking-widest">{time}</span>
            </div>
          </div>
        </header>

        {/* DYNAMIC CONTENT PANELS */}
        <div className="flex-1 relative overflow-hidden bg-black/5">
          {/* VOICE INTERFACE PANEL */}
          <div className={cn(
            "absolute inset-0 transition-all duration-1000 ease-in-out transform",
            activePanel === 'voice' ? "opacity-100 translate-y-0 scale-100" : "opacity-0 translate-y-10 scale-95 pointer-events-none"
          )}>
            <OrbitalHUD isProcessing={isAIProcessing} />
            {aiResponse && (
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 translate-y-32 w-full max-w-lg p-6 glass-panel border border-primary/30 rounded-sm animate-in fade-in slide-in-from-bottom-8 duration-700">
                <div className="flex items-start gap-4">
                   <div className="p-2 bg-primary/20 rounded-full">
                     <Info className="size-5 text-primary" />
                   </div>
                   <div className="space-y-2">
                     <span className="text-[9px] uppercase tracking-[0.3em] text-primary/60 font-headline">Neural Translation Output</span>
                     <p className="text-sm leading-relaxed text-foreground font-medium selection:bg-primary/50">{aiResponse}</p>
                   </div>
                </div>
              </div>
            )}
          </div>

          {/* STATUS PANEL */}
          <div className={cn(
            "absolute inset-0 transition-all duration-1000 ease-in-out transform",
            activePanel === 'status' ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-20 pointer-events-none"
          )}>
            <StatusDashboard metrics={metrics} />
          </div>

          {/* LOGS PANEL */}
          <div className={cn(
            "absolute inset-0 transition-all duration-1000 ease-in-out transform",
            activePanel === 'logs' ? "opacity-100 translate-y-0" : "opacity-0 translate-y-20 pointer-events-none"
          )}>
            <div className="w-full h-full max-w-5xl mx-auto p-12">
               <div className="h-full glass-panel rounded-sm overflow-hidden border border-primary/20 flex flex-col">
                 <SystemLogs logs={logs} />
               </div>
            </div>
          </div>

          {/* THREAT MATRIX PANEL */}
          <div className={cn(
            "absolute inset-0 transition-all duration-1000 ease-in-out transform flex items-center justify-center",
            activePanel === 'tools' ? "opacity-100 scale-100" : "opacity-0 scale-110 pointer-events-none"
          )}>
             <div className="text-center space-y-8 max-w-md w-full px-6">
               <div className="relative inline-block">
                 <Wrench className={cn("size-20 text-primary mx-auto transition-transform duration-1000", isScanning ? "animate-spin" : "")} />
                 {isScanning && <div className="absolute inset-0 border-4 border-primary/20 rounded-full animate-ping" />}
               </div>
               
               <div className="space-y-2">
                 <h2 className="text-2xl font-headline tracking-[0.4em] uppercase text-glow">Network Breach Scan</h2>
                 <p className="text-[10px] text-muted-foreground uppercase tracking-[0.4em]">Scanning quantum subnets for spectral anomalies</p>
               </div>

               <div className="space-y-4 bg-black/40 p-8 border border-primary/20 rounded-sm relative">
                 <div className="flex justify-between text-[10px] uppercase tracking-widest mb-1">
                   <span>Scan Depth: Node-77</span>
                   <span>{scanProgress}%</span>
                 </div>
                 <div className="w-full h-2 bg-white/5 overflow-hidden rounded-full border border-white/5">
                   <div 
                    className="h-full bg-primary shadow-[0_0_15px_hsl(var(--primary))] transition-all duration-300 ease-out" 
                    style={{ width: `${scanProgress}%` }}
                   />
                 </div>
                 
                 <button 
                  onClick={startThreatScan}
                  disabled={isScanning}
                  className={cn(
                    "w-full py-3 border border-primary/50 text-[11px] uppercase tracking-[0.4em] transition-all relative overflow-hidden group",
                    isScanning ? "opacity-50 cursor-wait" : "hover:bg-primary/20"
                  )}
                 >
                   <div className="absolute inset-0 bg-primary/10 translate-x-[-100%] group-hover:translate-x-0 transition-transform duration-500" />
                   <span className="relative">{isScanning ? 'SCANNING...' : 'INITIALIZE SCAN'}</span>
                 </button>

                 {threatsFound > 0 && (
                   <div className="flex items-center gap-2 justify-center text-destructive animate-pulse mt-4">
                     <Lock className="size-4" />
                     <span className="text-[10px] uppercase tracking-widest font-bold">Threat Isolated: Spectral Breach Detected</span>
                   </div>
                 )}
               </div>
             </div>
          </div>

          {/* SETTINGS PANEL */}
          <div className={cn(
            "absolute inset-0 transition-all duration-1000 ease-in-out transform",
            activePanel === 'settings' ? "opacity-100 translate-x-0" : "opacity-0 translate-x-20 pointer-events-none"
          )}>
            <div className="max-w-2xl mx-auto p-12 space-y-12">
              <div className="space-y-2 border-b border-primary/30 pb-6">
                <h2 className="text-3xl font-headline tracking-[0.3em] uppercase text-glow flex items-center gap-4">
                  <Settings className="size-8" /> Core Config
                </h2>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Adjust synthetic neural network parameters</p>
              </div>

              <div className="space-y-6">
                {/* Neural Profile Select */}
                <div className="flex items-center justify-between p-6 glass-panel border border-white/10 hover:border-primary/40 transition-colors group">
                  <div className="space-y-1">
                    <span className="text-xs uppercase tracking-widest text-primary font-headline">Neural Profile</span>
                    <p className="text-[9px] text-muted-foreground uppercase">Define the cognitive interface persona</p>
                  </div>
                  <div className="flex gap-4">
                    {["JARVIS", "FRIDAY", "ULTRON"].map(p => (
                      <button 
                        key={p}
                        onClick={() => {
                          setSettings(s => ({...s, neuralProfile: `${p} Protocol`}));
                          addLog(`Profile Updated: ${p} Initialized`, "info");
                        }}
                        className={cn(
                          "px-4 py-1.5 text-[9px] border transition-all uppercase tracking-widest",
                          settings.neuralProfile.includes(p) ? "border-primary bg-primary/20 text-primary" : "border-white/10 text-muted-foreground hover:border-white/30"
                        )}
                      >
                        {p}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Glow Intensity Slider */}
                <div className="p-6 glass-panel border border-white/10 space-y-6">
                  <div className="flex justify-between items-center">
                    <div className="space-y-1">
                      <span className="text-xs uppercase tracking-widest text-primary font-headline">HUD Glow Intensity</span>
                      <p className="text-[9px] text-muted-foreground uppercase">Adjust photometric feedback levels</p>
                    </div>
                    <span className="text-xs font-bold text-primary">{settings.glowIntensity}%</span>
                  </div>
                  <Slider 
                    value={[settings.glowIntensity]} 
                    max={100} 
                    step={1} 
                    onValueChange={(v) => setSettings(s => ({...s, glowIntensity: v[0]}))}
                    className="py-4"
                  />
                </div>

                {/* Encryption Toggle */}
                <div className="flex items-center justify-between p-6 glass-panel border border-white/10">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs uppercase tracking-widest text-primary font-headline">Quantum Encryption</span>
                      {settings.encryptionActive && <ShieldCheck className="size-3 text-secondary" />}
                    </div>
                    <p className="text-[9px] text-muted-foreground uppercase">Enable AES-512 spectral wrapping</p>
                  </div>
                  <Switch 
                    checked={settings.encryptionActive} 
                    onCheckedChange={(checked) => {
                      setSettings(s => ({...s, encryptionActive: checked}));
                      addLog(`Encryption Layer: ${checked ? 'Active' : 'Offline'}`, checked ? "success" : "warn");
                    }} 
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* BOTTOM TICKER HUD */}
        <div className="h-8 border-t border-white/5 glass-panel flex items-center overflow-hidden bg-black/40">
          <div className="whitespace-nowrap flex animate-ticker">
            <span className="inline-block px-12 text-[10px] uppercase tracking-[0.4em] font-headline text-muted-foreground/30">
              AETHERCORE OS KERNEL // STARK INDUSTRIES QUANTUM ARCHITECTURE // STATUS: {metrics.cpu > 80 ? 'STRESSED' : 'STABLE'} // ENCRYPTION: {settings.encryptionActive ? 'AES-512' : 'OFFLINE'} // NODE: ALPHA-9-X
            </span>
            <span className="inline-block px-12 text-[10px] uppercase tracking-[0.4em] font-headline text-muted-foreground/30">
              AETHERCORE OS KERNEL // STARK INDUSTRIES QUANTUM ARCHITECTURE // STATUS: {metrics.cpu > 80 ? 'STRESSED' : 'STABLE'} // ENCRYPTION: {settings.encryptionActive ? 'AES-512' : 'OFFLINE'} // NODE: ALPHA-9-X
            </span>
          </div>
        </div>

        {/* COMMAND INPUT ZONE */}
        <div className="h-28 px-8 pb-6 relative z-20">
          <div className="h-full w-full glass-panel rounded-sm border border-primary/30 shadow-[0_-15px_40px_rgba(181,123,255,0.08)]">
            <CommandInput onCommand={handleCommand} isLoading={isAIProcessing} />
          </div>
        </div>

        {/* HUD FOOTER */}
        <footer className="h-8 border-t border-white/5 flex items-center justify-between px-8 text-[9px] text-muted-foreground/30 uppercase tracking-[0.3em] font-headline bg-black/20">
          <div className="flex items-center gap-4">
            <span>STARK INDUSTRIES // AI DIVISION</span>
            <div className="w-1 h-1 bg-white/20 rounded-full" />
            <span>NEURAL_LINK: STABLE</span>
          </div>
          <div className="flex items-center gap-4">
            <span>UPTIME: 420:12:09</span>
            <div className="w-1 h-1 bg-white/20 rounded-full" />
            <span>SESSION_ID: AL-9-TX</span>
          </div>
        </footer>
      </main>
    </div>
  );
}
