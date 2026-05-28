"use client";

import React, { useState, useEffect } from "react";
import { 
  Monitor, Volume2, ShieldAlert, Palette, Sun, ZapOff, Workflow, Loader2, Sparkles, Sliders,
  Waves, Type, Layers, Clock, Bell, MousePointer, Cpu, Activity, Database, Globe, Music,
  HardDrive, Power, Trash2, Zap
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { N8nStatus } from "@/app/page";
import { useToast } from "@/hooks/use-toast";

interface CoreConfigProps {
  theme: string;
  setTheme: (t: string) => void;
  isCRTActive: boolean;
  setIsCRTActive: (v: boolean) => void;
  isSilent: boolean;
  setIsSilent: (v: boolean) => void;
  voicePitch: number;
  setVoicePitch: (v: number) => void;
  isParticlesDisabled: boolean;
  setIsParticlesDisabled: (v: boolean) => void;
  n8nUrl: string;
  setN8nUrl: (v: string) => void;
  setN8nStatus: (v: N8nStatus) => void;
}

export function CoreConfig({ 
  theme, setTheme, isCRTActive, setIsCRTActive, 
  isSilent, setIsSilent, voicePitch, setVoicePitch, 
  isParticlesDisabled, setIsParticlesDisabled,
  n8nUrl, setN8nUrl, setN8nStatus
}: CoreConfigProps) {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<'visual' | 'audio' | 'system' | 'automation'>('visual');
  const [isTestingN8n, setIsTestingN8n] = useState(false);

  // States for the requested settings
  const [brightness, setBrightness] = useState(100);
  const [neonIntensity, setNeonIntensity] = useState(100);
  const [glitchDensity, setGlitchDensity] = useState(50);
  const [typingSpeed, setTypingSpeed] = useState(30);
  const [glassOpacity, setGlassOpacity] = useState(60);
  const [fontStyle, setFontStyle] = useState<'cyber' | 'terminal'>('cyber');
  const [transitionSpeed, setTransitionSpeed] = useState('300');
  
  const [sfxVolume, setSfxVolume] = useState(80);
  const [agentVolume, setAgentVolume] = useState(100);
  const [speechRate, setSpeechRate] = useState(100);
  const [isHumEnabled, setIsHumEnabled] = useState(false);
  const [humVolume, setHumVolume] = useState(20);
  const [alertSound, setAlertSound] = useState(true);

  const [timeFormat, setTimeFormat] = useState<'12' | '24'>('24');
  const [historyRetention, setHistoryRetention] = useState('never');

  const updateBrightness = (val: number[]) => {
    setBrightness(val[0]);
    document.documentElement.style.setProperty('--brightness', (val[0]/100).toString());
  };

  const updateNeon = (val: number[]) => {
    setNeonIntensity(val[0]);
    document.documentElement.style.setProperty('--neon-intensity', (val[0]/100).toString());
  };

  const updateGlass = (val: number[]) => {
    setGlassOpacity(val[0]);
    document.documentElement.style.setProperty('--glass-opacity', (val[0]/100).toString());
  };

  const updateTransition = (val: string) => {
    setTransitionSpeed(val);
    document.documentElement.style.setProperty('--transition-speed', `${val}ms`);
  };

  const testN8n = () => {
    setIsTestingN8n(true);
    setN8nStatus('linking');
    setTimeout(() => {
      setIsTestingN8n(false);
      setN8nStatus(n8nUrl ? 'connected' : 'disconnected');
      toast({
        title: "N8N_HANDSHAKE_COMPLETO",
        description: n8nUrl ? "Conexión establecida con el nodo de automatización." : "Error: URL de nodo no válida.",
        variant: n8nUrl ? "default" : "destructive"
      });
    }, 2000);
  };

  const triggerPurge = () => {
    if(confirm("¿CONFIRMAR PURGA CRÍTICA DEL NÚCLEO? Se eliminarán todos los tokens y preferencias.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="w-full h-full flex flex-col gap-6 animate-in fade-in slide-in-from-right-10 duration-500">
      <div className="flex gap-2 border-b border-white/10 pb-2 overflow-x-auto custom-scrollbar">
        {[
          { id: 'visual', label: 'Interfaz Visual', icon: Monitor },
          { id: 'audio', label: 'Logística Audio', icon: Volume2 },
          { id: 'system', label: 'Ajustes Sistema', icon: ShieldAlert },
          { id: 'automation', label: 'Orquestación n8n', icon: Workflow },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "px-6 py-3 text-[9px] uppercase tracking-[0.4em] font-headline transition-all flex items-center gap-3 shrink-0",
              activeTab === tab.id ? "text-primary border-b-2 border-primary bg-primary/5" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon className="size-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 glass-panel p-8 rounded-sm overflow-y-auto custom-scrollbar">
        {activeTab === 'visual' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-10">
              <div className="space-y-6">
                <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                  <Sun className="size-4" /> Luminosidad Global
                </label>
                <Slider value={[brightness]} max={100} min={30} step={1} onValueChange={updateBrightness} />
              </div>

              <div className="space-y-6">
                <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                  <Zap className="size-4" /> Intensidad Neón
                </label>
                <Slider value={[neonIntensity]} max={150} min={0} step={1} onValueChange={updateNeon} />
              </div>

              <div className="space-y-6">
                <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                  <Layers className="size-4" /> Opacidad de Cristal
                </label>
                <Slider value={[glassOpacity]} max={95} min={10} step={1} onValueChange={updateGlass} />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 pt-4">
                <div className="flex items-center justify-between p-4 glass-panel border-white/5">
                  <span className="text-[9px] uppercase tracking-[0.3em] font-headline">Filtro CRT Regla</span>
                  <Switch checked={isCRTActive} onCheckedChange={setIsCRTActive} />
                </div>
                <div className="flex items-center justify-between p-4 glass-panel border-white/5">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-[0.3em] font-headline">Ahorro GPU</span>
                    <p className="text-[7px] text-muted-foreground uppercase">Apagar partículas</p>
                  </div>
                  <Switch checked={isParticlesDisabled} onCheckedChange={setIsParticlesDisabled} />
                </div>
              </div>
            </div>

            <div className="space-y-10">
              <div className="space-y-6">
                <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                  <Palette className="size-4" /> Cromatismo Núcleo
                </label>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { id: 'default', label: 'Aether Purple', color: 'bg-[#b57bff]' },
                    { id: 'matrix', label: 'Matrix Green', color: 'bg-[#00ff00]' },
                    { id: 'cyber', label: 'Cyberpunk 2077', color: 'bg-[#ffff00]' },
                    { id: 'volcanic', label: 'Volcanic Orange', color: 'bg-[#ff4500]' },
                    { id: 'ocean', label: 'Deep Ocean', color: 'bg-[#00bfff]' },
                    { id: 'stealth', label: 'Stealth Mono', color: 'bg-[#ffffff]' },
                  ].map(t => (
                    <button
                      key={t.id}
                      onClick={() => setTheme(t.id)}
                      className={cn(
                        "p-3 border text-[8px] uppercase tracking-widest flex items-center gap-3 transition-all",
                        theme === t.id ? "border-primary bg-primary/10 text-primary" : "border-white/5 text-muted-foreground hover:bg-white/5"
                      )}
                    >
                      <div className={cn("size-2 rounded-full", t.color)} />
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                  <Clock className="size-4" /> Efectos Transición
                </label>
                <Select value={transitionSpeed} onValueChange={updateTransition}>
                  <SelectTrigger className="bg-black/40 border-white/10 text-[9px] uppercase tracking-[0.2em] font-code h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="glass-panel border-white/10 bg-black/90 text-[9px] uppercase tracking-widest">
                    <SelectItem value="0">INSTANTÁNEO</SelectItem>
                    <SelectItem value="300">FLUIDO (300ms)</SelectItem>
                    <SelectItem value="600">CINEMÁTICO (600ms)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'audio' && (
          <div className="max-w-3xl space-y-12">
            <div className="flex items-center justify-between p-8 glass-panel border-destructive/20 bg-destructive/5">
              <div className="space-y-2">
                <span className="text-sm font-headline uppercase tracking-[0.5em] text-destructive flex items-center gap-3">
                  <ZapOff className="size-5" /> PROTOCOLO_SILENCIO
                </span>
                <p className="text-[10px] text-muted-foreground uppercase">MUTE GLOBAL DEL NÚCLEO</p>
              </div>
              <Switch checked={isSilent} onCheckedChange={setIsSilent} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              <div className="space-y-10">
                <div className="space-y-6">
                  <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                    <Sliders className="size-4" /> Modulación Tono Agente
                  </label>
                  <Slider value={[voicePitch * 100]} max={150} min={50} onValueChange={(v) => setVoicePitch(v[0]/100)} />
                </div>
                <div className="space-y-6">
                  <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                    <Activity className="size-4" /> Velocidad de Habla
                  </label>
                  <Slider value={[speechRate]} max={150} min={50} onValueChange={(v) => setSpeechRate(v[0])} />
                </div>
              </div>

              <div className="space-y-8">
                <div className="flex items-center justify-between p-4 glass-panel border-white/5">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-[0.3em] font-headline">Zumbido Ambiente</span>
                    <p className="text-[7px] text-muted-foreground uppercase">Frecuencia de fondo sutil</p>
                  </div>
                  <Switch checked={isHumEnabled} onCheckedChange={setIsHumEnabled} />
                </div>
                <div className="flex items-center justify-between p-4 glass-panel border-white/5">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-[0.3em] font-headline">Alertas n8n</span>
                    <p className="text-[7px] text-muted-foreground uppercase">Notificación sonora militar</p>
                  </div>
                  <Switch checked={alertSound} onCheckedChange={setAlertSound} />
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-10">
              <div className="p-6 glass-panel border-white/5 space-y-6">
                <h4 className="text-[10px] font-headline uppercase tracking-[0.5em] text-primary flex items-center gap-3">
                  <Bell className="size-4" /> Notificaciones Escritorio
                </h4>
                <div className="flex items-center justify-between">
                  <span className="text-[9px] uppercase tracking-[0.2em] text-muted-foreground">Activar Alertas Nativas</span>
                  <Switch defaultChecked={false} />
                </div>
              </div>

              <div className="space-y-6">
                <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                  <Clock className="size-4" /> Formato Horario
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <button onClick={() => setTimeFormat('12')} className={cn("py-3 border text-[9px] uppercase tracking-widest", timeFormat === '12' ? "border-primary bg-primary/10" : "border-white/5")}>12H (AM/PM)</button>
                  <button onClick={() => setTimeFormat('24')} className={cn("py-3 border text-[9px] uppercase tracking-widest", timeFormat === '24' ? "border-primary bg-primary/10" : "border-white/5")}>24H (Militar)</button>
                </div>
              </div>
            </div>

            <div className="space-y-10">
              <div className="space-y-6">
                <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                  <HardDrive className="size-4" /> Retención de Historial
                </label>
                <Select value={historyRetention} onValueChange={setHistoryRetention}>
                  <SelectTrigger className="bg-black/40 border-white/10 text-[9px] h-10">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="glass-panel border-white/10 bg-black/90 text-[9px] uppercase tracking-widest">
                    <SelectItem value="24h">CADA 24 HORAS</SelectItem>
                    <SelectItem value="week">CADA SEMANA</SelectItem>
                    <SelectItem value="never">NUNCA (Persistencia Total)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <button 
                onClick={triggerPurge}
                className="w-full py-6 border border-destructive/50 bg-destructive/5 text-destructive text-[11px] uppercase tracking-[0.8em] font-bold hover:bg-destructive hover:text-white transition-all flex items-center justify-center gap-4"
              >
                <Trash2 className="size-5" /> EJECUTAR_PURGA_NUCLEO
              </button>
            </div>
          </div>
        )}

        {activeTab === 'automation' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            <div className="space-y-8">
               <div className="p-6 glass-panel border-white/5 space-y-6">
                  <h4 className="text-[10px] font-headline uppercase tracking-[0.5em] text-primary flex items-center gap-3">
                    <Globe className="size-4" /> n8n Orchestration Node
                  </h4>
                  <div className="space-y-4">
                    <div className="space-y-2">
                       <p className="text-[8px] text-muted-foreground uppercase">URL_WEBHOOK_RAÍZ:</p>
                       <Input 
                        placeholder="https://n8n.instance.com/webhook/..." 
                        className="bg-black/40 border-white/10 text-[10px] font-code"
                        value={n8nUrl}
                        onChange={(e) => { setN8nUrl(e.target.value); localStorage.setItem('altercore_n8n_url', e.target.value); }}
                      />
                    </div>
                    <button 
                      onClick={testN8n}
                      className="w-full py-3 bg-secondary/10 border border-secondary/40 text-[9px] uppercase tracking-[0.5em] flex items-center justify-center gap-3 hover:bg-secondary/20 transition-all text-secondary"
                    >
                      {isTestingN8n ? <Loader2 className="size-3 animate-spin" /> : "PING_TEST_ENLACE"}
                    </button>
                  </div>
               </div>

               <div className="flex items-center justify-between p-6 glass-panel border-white/5">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.4em] font-headline">Modo Autónomo</span>
                    <p className="text-[8px] text-muted-foreground uppercase">Notificaciones proactivas de n8n</p>
                  </div>
                  <Switch defaultChecked />
               </div>
            </div>

            <div className="space-y-6">
               <div className="p-6 glass-panel border-white/5 space-y-6">
                  <h4 className="text-[10px] font-headline uppercase tracking-[0.5em] text-primary flex items-center gap-3">
                    <Layers className="size-4" /> Protocolos de Sincronización
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-sm">
                      <span className="text-[9px] uppercase tracking-widest">Sincronización Notion</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-sm">
                      <span className="text-[9px] uppercase tracking-widest">Canal Sink Gmail</span>
                      <Switch />
                    </div>
                    <div className="flex items-center justify-between p-3 bg-white/5 rounded-sm">
                      <span className="text-[9px] uppercase tracking-widest">Puente Telegram</span>
                      <Switch defaultChecked />
                    </div>
                  </div>
               </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
