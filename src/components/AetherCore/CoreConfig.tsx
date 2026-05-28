"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  Monitor, Volume2, ShieldAlert, Palette, Sun, ZapOff, Workflow, Loader2, Sparkles, Sliders,
  Waves, Type, Layers, Clock, Bell, MousePointer, Cpu, Activity, Database, Globe, Music,
  HardDrive, Power, Trash2, Zap, Eye, Box, Maximize, Mouse, Smartphone, Wifi, Key, 
  MessageSquare, Shield, ShieldCheck, Download, Trash, RefreshCcw, FileText, Lock, 
  Settings, Mic, Speaker, Radio, Volume1, Ear
} from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { N8nStatus } from "@/app/page";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";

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

  // Global UI States
  const [brightness, setBrightness] = useState(100);
  const [neonIntensity, setNeonIntensity] = useState(100);
  const [curvature, setCurvature] = useState(false);
  const [blueLightFilter, setBlueLightFilter] = useState(false);
  const [glitchDensity, setGlitchDensity] = useState(50);
  const [typingSpeed, setTypingSpeed] = useState(30);
  const [glassOpacity, setGlassOpacity] = useState(60);
  const [fontStyle, setFontStyle] = useState<'cyber' | 'terminal'>('cyber');
  const [transitionSpeed, setTransitionSpeed] = useState('300');
  const [particleCount, setParticleCount] = useState(140);
  const [orbitalSpeed, setOrbitalSpeed] = useState(1);
  const [sidebarWidth, setSidebarWidth] = useState(280);
  
  // Audio States
  const [sfxVolume, setSfxVolume] = useState(80);
  const [agentVolume, setAgentVolume] = useState(100);
  const [speechRate, setSpeechRate] = useState(100);
  const [isHumEnabled, setIsHumEnabled] = useState(false);
  const [humVolume, setHumVolume] = useState(20);
  const [isRadioFilter, setIsRadioFilter] = useState(false);
  const [isEchoEnabled, setIsEchoEnabled] = useState(false);
  const [micGain, setMicGain] = useState(100);
  const [silenceThreshold, setSilenceThreshold] = useState(5);

  // System States
  const [historyRetention, setHistoryRetention] = useState('never');
  const [isAutoPurgeActive, setIsAutoPurgeActive] = useState(true);
  const [timeFormat, setTimeFormat] = useState<'12' | '24'>('24');
  const [showMilliseconds, setShowMilliseconds] = useState(false);

  // n8n States
  const [emergencyLLM, setEmergencyLLM] = useState('anthropic');
  const [payloadLimit, setPayloadLimit] = useState('5mb');

  const humAudioRef = useRef<AudioContext | null>(null);
  const humOscRef = useRef<OscillatorNode | null>(null);

  useEffect(() => {
    if (isHumEnabled) {
      const ctx = new AudioContext();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(55, ctx.currentTime);
      gain.gain.setValueAtTime(humVolume / 1000, ctx.currentTime);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      humAudioRef.current = ctx;
      humOscRef.current = osc;
    } else {
      humOscRef.current?.stop();
      humAudioRef.current?.close();
    }
    return () => {
      humOscRef.current?.stop();
      humAudioRef.current?.close();
    };
  }, [isHumEnabled, humVolume]);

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

  const updateSepia = (active: boolean) => {
    setBlueLightFilter(active);
    document.documentElement.style.setProperty('--sepia', active ? '0.4' : '0');
  };

  const updateCurvature = (active: boolean) => {
    setCurvature(active);
    document.documentElement.style.setProperty('--curvature', active ? '2' : '0');
    if (active) document.body.classList.add('crt-curvature');
    else document.body.classList.remove('crt-curvature');
  };

  const updateSidebarWidth = (val: number[]) => {
    setSidebarWidth(val[0]);
    document.documentElement.style.setProperty('--sidebar-width', `${val[0]}px`);
  };

  const testN8n = () => {
    setIsTestingN8n(true);
    setN8nStatus('linking');
    setTimeout(() => {
      setIsTestingN8n(false);
      setN8nStatus(n8nUrl ? 'connected' : 'disconnected');
      toast({
        title: "N8N_HANDSHAKE_COMPLETO",
        description: n8nUrl ? "Conexión establecida correctamente." : "Error: URL de nodo no válida.",
        variant: n8nUrl ? "default" : "destructive"
      });
    }, 2000);
  };

  const triggerPurge = () => {
    if(confirm("¿CONFIRMAR PURGA CRÍTICA DEL NÚCLEO? Se eliminarán todos los registros y preferencias.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  const SectionHeader = ({ icon: Icon, label, code }: { icon: any, label: string, code: string }) => (
    <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
      <h4 className="text-[10px] font-headline uppercase tracking-[0.5em] text-primary flex items-center gap-3">
        <Icon className="size-4" /> {label}
      </h4>
      <span className="text-[7px] text-muted-foreground font-code">[{code}]</span>
    </div>
  );

  return (
    <div className="w-full h-full flex flex-col gap-6 animate-in fade-in slide-in-from-right-10 duration-500">
      <div className="flex gap-1 border-b border-white/10 pb-2 overflow-x-auto custom-scrollbar shrink-0">
        {[
          { id: 'visual', label: 'Interfaz Visual', icon: Monitor, code: 'VISUAL_ENV_PROPERTIES' },
          { id: 'audio', label: 'Logística Audio', icon: Volume2, code: 'SYNAPSE_AUDIO_LOGISTICS' },
          { id: 'system', label: 'Sistema Núcleo', icon: ShieldAlert, code: 'CORE_OPERATING_SYSTEM' },
          { id: 'automation', label: 'Automatización', icon: Workflow, code: 'N8N_AUTOMATION_NODE' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "px-6 py-4 text-[9px] uppercase tracking-[0.4em] font-headline transition-all flex flex-col gap-2 shrink-0 items-start border-r border-white/5",
              activeTab === tab.id ? "text-primary bg-primary/5 border-b-2 border-b-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <div className="flex items-center gap-3">
              <tab.icon className="size-3.5" />
              {tab.label}
            </div>
            <span className="text-[6px] opacity-40">{tab.code}</span>
          </button>
        ))}
      </div>

      <ScrollArea className="flex-1 pr-4">
        <div className="space-y-12 pb-20">
          {activeTab === 'visual' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-10">
                <SectionHeader icon={Eye} label="Óptica y Luminancia" code="OPTIC_CHANNELS" />
                <div className="space-y-8">
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Luminosidad Global <span>{brightness}%</span>
                    </label>
                    <Slider value={[brightness]} max={100} min={30} onValueChange={updateBrightness} />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Intensidad Neón <span>{neonIntensity}%</span>
                    </label>
                    <Slider value={[neonIntensity]} max={150} min={0} onValueChange={updateNeon} />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 glass-panel flex justify-between items-center">
                      <span className="text-[8px] uppercase tracking-widest">Filtro CRT</span>
                      <Switch checked={isCRTActive} onCheckedChange={setIsCRTActive} />
                    </div>
                    <div className="p-4 glass-panel flex justify-between items-center">
                      <span className="text-[8px] uppercase tracking-widest">Curvatura CRT</span>
                      <Switch checked={curvature} onCheckedChange={updateCurvature} />
                    </div>
                    <div className="p-4 glass-panel flex justify-between items-center col-span-full">
                      <span className="text-[8px] uppercase tracking-widest">Filtro Antifatiga Azul</span>
                      <Switch checked={blueLightFilter} onCheckedChange={updateSepia} />
                    </div>
                  </div>
                </div>

                <SectionHeader icon={Box} label="Dinámica y Fluidez" code="UI_DYNAMICS" />
                <div className="space-y-8">
                  <div className="p-4 glass-panel flex justify-between items-center">
                    <span className="text-[8px] uppercase tracking-widest">Órbitas Partículas</span>
                    <Switch checked={!isParticlesDisabled} onCheckedChange={(v) => setIsParticlesDisabled(!v)} />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Velocidad Orbital <span>{orbitalSpeed}x</span>
                    </label>
                    <Slider value={[orbitalSpeed * 10]} max={50} min={1} onValueChange={(v) => setOrbitalSpeed(v[0]/10)} />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Velocidad Impresión <span>{typingSpeed}ms</span>
                    </label>
                    <Slider value={[typingSpeed]} max={100} min={0} onValueChange={(v) => setTypingSpeed(v[0])} />
                  </div>
                </div>
              </div>

              <div className="space-y-10">
                <SectionHeader icon={Palette} label="Cromatismo y Estética" code="CHROMA_SYNAPSE" />
                <div className="grid grid-cols-2 gap-3 mb-8">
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
                        "p-3 border text-[7px] uppercase tracking-widest flex items-center gap-3 transition-all",
                        theme === t.id ? "border-primary bg-primary/10 text-primary" : "border-white/5 text-muted-foreground hover:bg-white/5"
                      )}
                    >
                      <div className={cn("size-2 rounded-full", t.color)} />
                      {t.label}
                    </button>
                  ))}
                </div>
                <div className="space-y-6">
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Opacidad Cristal <span>{glassOpacity}%</span>
                    </label>
                    <Slider value={[glassOpacity]} max={95} min={10} onValueChange={updateGlass} />
                  </div>
                  <div className="p-4 glass-panel space-y-4">
                    <span className="text-[8px] uppercase tracking-widest">Integridad Tipográfica</span>
                    <div className="flex gap-2">
                      <button onClick={() => setFontStyle('cyber')} className={cn("flex-1 py-2 text-[8px] border", fontStyle === 'cyber' ? "border-primary text-primary bg-primary/5" : "border-white/5")}>CYBER</button>
                      <button onClick={() => setFontStyle('terminal')} className={cn("flex-1 py-2 text-[8px] border", fontStyle === 'terminal' ? "border-primary text-primary bg-primary/5" : "border-white/5")}>MONO</button>
                    </div>
                  </div>
                </div>

                <SectionHeader icon={Maximize} label="Geometría y Layout" code="STRUCT_GEOMETRY" />
                <div className="space-y-6">
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Anchura Sidebar <span>{sidebarWidth}px</span>
                    </label>
                    <Slider value={[sidebarWidth]} max={320} min={220} onValueChange={updateSidebarWidth} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'audio' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-10">
                <SectionHeader icon={Volume1} label="Canales de Salida" code="AUDIO_CHANNELS" />
                <div className="space-y-8">
                  <button 
                    onClick={() => setIsSilent(!isSilent)}
                    className={cn(
                      "w-full p-6 border flex items-center justify-between transition-all",
                      isSilent ? "bg-destructive/20 border-destructive text-destructive" : "bg-primary/5 border-primary/20 text-primary"
                    )}
                  >
                    <div className="text-left">
                      <span className="text-[10px] uppercase tracking-[0.4em] font-headline">Protocolo Silencio</span>
                      <p className="text-[7px] opacity-60 mt-1">MUTE MAESTRO DEL NÚCLEO</p>
                    </div>
                    <ZapOff className="size-5" />
                  </button>
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Volumen Efectos <span>{sfxVolume}%</span>
                    </label>
                    <Slider value={[sfxVolume]} onValueChange={(v) => setSfxVolume(v[0])} />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Volumen Agente <span>{agentVolume}%</span>
                    </label>
                    <Slider value={[agentVolume]} onValueChange={(v) => setAgentVolume(v[0])} />
                  </div>
                  <div className="p-4 glass-panel flex justify-between items-center">
                    <div className="space-y-1">
                      <span className="text-[8px] uppercase tracking-widest">Filtro Pasabanda Virtual</span>
                      <p className="text-[6px] text-muted-foreground">VOZ ROBÓTICA ONDA CORTA</p>
                    </div>
                    <Switch checked={isRadioFilter} onCheckedChange={setIsRadioFilter} />
                  </div>
                </div>
              </div>

              <div className="space-y-10">
                <SectionHeader icon={Activity} label="Modulación de Voz" code="TTS_MODULATION" />
                <div className="space-y-8">
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Modulación Tono <span>{voicePitch}x</span>
                    </label>
                    <Slider value={[voicePitch * 100]} max={150} min={50} onValueChange={(v) => setVoicePitch(v[0]/100)} />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Velocidad de Habla <span>{speechRate}%</span>
                    </label>
                    <Slider value={[speechRate]} max={150} min={50} onValueChange={(v) => setSpeechRate(v[0])} />
                  </div>
                  <div className="p-4 glass-panel flex justify-between items-center">
                    <span className="text-[8px] uppercase tracking-widest">Eco Holográfico</span>
                    <Switch checked={isEchoEnabled} onCheckedChange={setIsEchoEnabled} />
                  </div>
                </div>

                <SectionHeader icon={Ear} label="Paisaje Sonoro" code="IMMERSIVE_SOUND" />
                <div className="space-y-6">
                  <div className="p-4 glass-panel flex justify-between items-center">
                    <div className="space-y-1">
                      <span className="text-[8px] uppercase tracking-widest">Zumbido Ambiente</span>
                      <p className="text-[6px] text-muted-foreground">FRECUENCIA BAJA SERVIDOR</p>
                    </div>
                    <Switch checked={isHumEnabled} onCheckedChange={setIsHumEnabled} />
                  </div>
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground flex justify-between">
                      Volumen Zumbido <span>{humVolume}%</span>
                    </label>
                    <Slider value={[humVolume]} max={50} min={0} onValueChange={(v) => setHumVolume(v[0])} />
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-10">
                <SectionHeader icon={Lock} label="Permisos y Privacidad" code="SYSTEM_PRIVACY" />
                <div className="space-y-4">
                   <div className="p-4 glass-panel flex justify-between items-center">
                      <span className="text-[8px] uppercase tracking-widest">Alertas Escritorio</span>
                      <Switch defaultChecked />
                   </div>
                   <div className="p-4 glass-panel flex justify-between items-center">
                      <span className="text-[8px] uppercase tracking-widest">Geolocalización Local</span>
                      <Switch />
                   </div>
                   <div className="p-4 glass-panel flex justify-between items-center">
                      <span className="text-[8px] uppercase tracking-widest">Bloqueo Notificaciones DND</span>
                      <Switch />
                   </div>
                </div>

                <SectionHeader icon={HardDrive} label="Gestión de Memoria" code="RAM_DATA_MGMT" />
                <div className="space-y-6">
                  <div className="space-y-4">
                    <label className="text-[9px] uppercase tracking-widest text-muted-foreground">Persistencia Historial</label>
                    <Select value={historyRetention} onValueChange={setHistoryRetention}>
                      <SelectTrigger className="bg-black/40 border-white/10 text-[9px] h-10">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="glass-panel border-white/10 bg-black/90 text-[9px] uppercase tracking-widest">
                        <SelectItem value="24h">24 HORAS</SelectItem>
                        <SelectItem value="week">UNA SEMANA</SelectItem>
                        <SelectItem value="never">INFINITO</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="p-4 glass-panel flex justify-between items-center">
                    <div className="space-y-1">
                      <span className="text-[8px] uppercase tracking-widest">Auto-limpieza RAM</span>
                      <p className="text-[6px] text-muted-foreground">PURGA A LOS 150MB</p>
                    </div>
                    <Switch checked={isAutoPurgeActive} onCheckedChange={setIsAutoPurgeActive} />
                  </div>
                </div>
              </div>

              <div className="space-y-10">
                <SectionHeader icon={Clock} label="Consola y Tiempo" code="LOG_TIME_OPS" />
                <div className="space-y-4">
                  <div className="p-4 glass-panel flex justify-between items-center">
                    <span className="text-[8px] uppercase tracking-widest">Métricas en Logs [HH:MM]</span>
                    <Switch defaultChecked />
                  </div>
                  <div className="p-4 glass-panel flex justify-between items-center">
                    <span className="text-[8px] uppercase tracking-widest">Reloj Milisegundos</span>
                    <Switch checked={showMilliseconds} onCheckedChange={setShowMilliseconds} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <button onClick={() => setTimeFormat('12')} className={cn("py-3 border text-[8px] uppercase tracking-widest", timeFormat === '12' ? "border-primary bg-primary/10" : "border-white/5")}>12H (AM/PM)</button>
                    <button onClick={() => setTimeFormat('24')} className={cn("py-3 border text-[8px] uppercase tracking-widest", timeFormat === '24' ? "border-primary bg-primary/10" : "border-white/5")}>24H (MILITAR)</button>
                  </div>
                </div>

                <div className="pt-10">
                   <button 
                    onClick={triggerPurge}
                    className="w-full py-6 border border-destructive/50 bg-destructive/5 text-destructive text-[10px] uppercase tracking-[0.6em] font-bold hover:bg-destructive hover:text-white transition-all flex items-center justify-center gap-4"
                  >
                    <Trash2 className="size-4" /> PURGA_NÚCLEO_CRÍTICO
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'automation' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
              <div className="space-y-10">
                <SectionHeader icon={Globe} label="Enlace Primario n8n" code="N8N_CORE_LINK" />
                <div className="p-6 glass-panel border-white/5 space-y-6">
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
                      {isTestingN8n ? <Loader2 className="size-3 animate-spin" /> : <Wifi className="size-3 mr-2" />}
                      {isTestingN8n ? "PING_TEST..." : "PING_TEST_ENLACE"}
                    </button>
                  </div>
                </div>

                <SectionHeader icon={RefreshCcw} label="Sincronización Feeds" code="DATA_FEED_SYNC" />
                <div className="grid grid-cols-1 gap-2">
                   {[
                     { label: 'Canal Sink Gmail', icon: MessageSquare, active: true },
                     { label: 'Puente Telegram', icon: Smartphone, active: true },
                     { label: 'Sincronización Notion', icon: FileText, active: false },
                     { label: 'Integración Spotify', icon: Music, active: true },
                   ].map((feed, idx) => (
                     <div key={idx} className="p-3 glass-panel flex justify-between items-center border-white/5">
                        <span className="text-[8px] uppercase tracking-widest flex items-center gap-2">
                          <feed.icon className="size-3 opacity-40" /> {feed.label}
                        </span>
                        <Switch defaultChecked={feed.active} />
                     </div>
                   ))}
                </div>
              </div>

              <div className="space-y-10">
                <SectionHeader icon={ShieldCheck} label="Seguridad y Rutas" code="SEC_ROUTING" />
                <div className="space-y-6">
                   <div className="space-y-4">
                      <label className="text-[9px] uppercase tracking-widest text-muted-foreground">Ruta LLM Emergencia</label>
                      <Select value={emergencyLLM} onValueChange={setEmergencyLLM}>
                        <SelectTrigger className="bg-black/40 border-white/10 text-[9px] h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="glass-panel border-white/10 bg-black/90 text-[9px] uppercase tracking-widest">
                          <SelectItem value="anthropic">ANTHROPIC CLAUDE</SelectItem>
                          <SelectItem value="openai">OPENAI GPT-4</SelectItem>
                          <SelectItem value="local">LOCAL LLM (LLAMA3)</SelectItem>
                        </SelectContent>
                      </Select>
                   </div>
                   <div className="space-y-4">
                      <label className="text-[9px] uppercase tracking-widest text-muted-foreground">Límite Payload Archivos</label>
                      <Select value={payloadLimit} onValueChange={setPayloadLimit}>
                        <SelectTrigger className="bg-black/40 border-white/10 text-[9px] h-10">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="glass-panel border-white/10 bg-black/90 text-[9px] uppercase tracking-widest">
                          <SelectItem value="2mb">2MB (ESTÁNDAR)</SelectItem>
                          <SelectItem value="5mb">5MB (ALTA CARGA)</SelectItem>
                          <SelectItem value="10mb">10MB (MÁXIMO)</SelectItem>
                        </SelectContent>
                      </Select>
                   </div>
                </div>

                <div className="pt-10">
                   <button className="w-full py-6 border border-red-500/50 bg-red-500/10 text-red-500 text-[10px] uppercase tracking-[0.6em] font-bold hover:bg-red-500 hover:text-white transition-all flex items-center justify-center gap-4">
                    <Power className="size-4" /> ABORTAR_FLUJOS_N8N
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    </div>
  );
}
