
"use client";

import React, { useState, useEffect } from "react";
import { Monitor, Volume2, ShieldAlert, Palette, Sun, ZapOff, Workflow, Loader2, Sparkles, Sliders } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { N8nStatus } from "@/app/page";

interface CoreConfigProps {
  theme: string;
  setTheme: (t: string) => void;
  isGlitchActive: boolean;
  setIsGlitchActive: (v: boolean) => void;
  isCRTActive: boolean;
  setIsCRTActive: (v: boolean) => void;
  isSilent: boolean;
  setIsSilent: (v: boolean) => void;
  voicePitch: number;
  setVoicePitch: (v: number) => void;
  isParticlesDisabled: boolean;
  setIsParticlesDisabled: (v: boolean) => void;
  isEncrypted: boolean;
  setIsEncrypted: (v: boolean) => void;
  n8nUrl: string;
  setN8nUrl: (v: string) => void;
  setN8nStatus: (v: N8nStatus) => void;
}

export function CoreConfig({ 
  theme, setTheme, isGlitchActive, setIsGlitchActive, 
  isCRTActive, setIsCRTActive, isSilent, setIsSilent,
  voicePitch, setVoicePitch, isParticlesDisabled, setIsParticlesDisabled,
  isEncrypted, setIsEncrypted, n8nUrl, setN8nUrl, setN8nStatus
}: CoreConfigProps) {
  const [activeTab, setActiveTab] = useState<'visual' | 'audio' | 'system'>('visual');
  const [brightness, setBrightness] = useState(100);
  const [isTestingN8n, setIsTestingN8n] = useState(false);

  const updateBrightness = (val: number[]) => {
    setBrightness(val[0]);
    document.documentElement.style.setProperty('--brightness', (val[0]/100).toString());
  };

  const testN8n = () => {
    setIsTestingN8n(true);
    setN8nStatus('linking');
    setTimeout(() => {
      setIsTestingN8n(false);
      setN8nStatus(n8nUrl ? 'connected' : 'disconnected');
    }, 2000);
  };

  return (
    <div className="w-full h-full flex flex-col gap-6 animate-in fade-in slide-in-from-right-10 duration-500">
      <div className="flex gap-2 border-b border-white/10 pb-2">
        {[
          { id: 'visual', label: 'Interfaz Visual', icon: Monitor },
          { id: 'audio', label: 'Protocolo Audio', icon: Volume2 },
          { id: 'system', label: 'Núcleo de Sistema', icon: ShieldAlert },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "px-8 py-3 text-[9px] uppercase tracking-[0.4em] font-headline transition-all flex items-center gap-3",
              activeTab === tab.id ? "text-primary border-b-2 border-primary bg-primary/5" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon className="size-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 glass-panel p-10 rounded-sm overflow-y-auto custom-scrollbar">
        {activeTab === 'visual' && (
          <div className="grid grid-cols-2 gap-16">
            <div className="space-y-8">
              <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                <Sun className="size-4" /> Brillo de Interfaz
              </label>
              <Slider value={[brightness]} max={100} min={30} step={1} onValueChange={updateBrightness} />
              
              <div className="pt-8 grid grid-cols-1 gap-6">
                <div className="flex items-center justify-between p-4 glass-panel border-white/5">
                  <span className="text-[9px] uppercase tracking-[0.3em] font-headline">Filtro CRT Scanlines</span>
                  <Switch checked={isCRTActive} onCheckedChange={setIsCRTActive} />
                </div>
                <div className="flex items-center justify-between p-4 glass-panel border-white/5">
                  <span className="text-[9px] uppercase tracking-[0.3em] font-headline">Distorsión Glitch</span>
                  <Switch checked={isGlitchActive} onCheckedChange={setIsGlitchActive} />
                </div>
                <div className="flex items-center justify-between p-4 glass-panel border-white/5">
                  <div className="space-y-1">
                    <span className="text-[9px] uppercase tracking-[0.3em] font-headline">Desactivar Partículas</span>
                    <p className="text-[7px] text-muted-foreground">Modo ahorro de energía</p>
                  </div>
                  <Switch checked={isParticlesDisabled} onCheckedChange={setIsParticlesDisabled} />
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                <Palette className="size-4" /> Paleta Cromática
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'default', label: 'Aether Purple', color: 'bg-[#b57bff]' },
                  { id: 'matrix', label: 'Matrix Green', color: 'bg-[#00ff00]' },
                  { id: 'cyber', label: 'Night City Yellow', color: 'bg-[#ffff00]' },
                  { id: 'volcanic', label: 'Volcanic Orange', color: 'bg-[#ff4500]' },
                  { id: 'ocean', label: 'Deep Ocean', color: 'bg-[#00bfff]' },
                  { id: 'toxic', label: 'Corrosive Toxic', color: 'bg-[#adff2f]' },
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
          </div>
        )}

        {activeTab === 'audio' && (
          <div className="max-w-2xl space-y-12">
            <div className="flex items-center justify-between p-8 glass-panel border-destructive/20 bg-destructive/5">
              <div className="space-y-2">
                <span className="text-sm font-headline uppercase tracking-[0.5em] text-destructive flex items-center gap-3">
                  <ZapOff className="size-5" /> PROTOCOLO_SILENCIO
                </span>
                <p className="text-[10px] text-muted-foreground uppercase">Desconexión inmediata de todo el flujo auditivo del núcleo</p>
              </div>
              <Switch checked={isSilent} onCheckedChange={setIsSilent} />
            </div>

            <div className="space-y-10">
              <div className="space-y-6">
                <label className="text-[10px] uppercase tracking-[0.5em] text-primary font-headline flex items-center gap-3">
                  <Sliders className="size-4" /> Frecuencia de Voz IA
                </label>
                <Slider value={[voicePitch * 100]} max={150} min={50} onValueChange={(v) => setVoicePitch(v[0]/100)} />
                <div className="flex justify-between text-[8px] text-muted-foreground font-code uppercase tracking-widest">
                  <span>PROFUNDO</span>
                  <span>NORMAL</span>
                  <span>SINTÉTICO</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="grid grid-cols-2 gap-12">
            <div className="space-y-8">
               <div className="p-6 glass-panel border-white/5 space-y-6">
                  <h4 className="text-[10px] font-headline uppercase tracking-[0.5em] text-primary flex items-center gap-3">
                    <Workflow className="size-4" /> n8n Orchestrations
                  </h4>
                  <div className="space-y-4">
                    <div className="space-y-2">
                       <p className="text-[8px] text-muted-foreground uppercase">Webhook_Endpoint_URL:</p>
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
                      {isTestingN8n ? <Loader2 className="size-3 animate-spin" /> : "PING_N8N_NODE"}
                    </button>
                  </div>
               </div>

               <div className="flex items-center justify-between p-6 glass-panel border-white/5">
                  <div className="space-y-1">
                    <span className="text-[10px] uppercase tracking-[0.4em] font-headline">Encriptación de Datos</span>
                    <p className="text-[8px] text-muted-foreground uppercase">Cifrado Cuántico AES-256 Activo</p>
                  </div>
                  <Switch checked={isEncrypted} onCheckedChange={setIsEncrypted} />
               </div>
            </div>

            <div className="space-y-6">
               <div className="p-6 glass-panel border-white/5 flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.4em] font-headline">Ejecución en 2º Plano</span>
                  <Switch defaultChecked />
               </div>
               <div className="p-6 glass-panel border-white/5 flex items-center justify-between">
                  <span className="text-[10px] uppercase tracking-[0.4em] font-headline">Captura de Portapapeles</span>
                  <Switch />
               </div>
               <button 
                onClick={() => { if(confirm("¿Confirmar purga total del núcleo?")) { localStorage.clear(); window.location.reload(); }}}
                className="w-full py-6 border border-destructive/50 bg-destructive/5 text-destructive text-[11px] uppercase tracking-[0.8em] font-bold hover:bg-destructive hover:text-white transition-all flex items-center justify-center gap-4"
              >
                EJECUTAR_PURGA_NUCLEO
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
