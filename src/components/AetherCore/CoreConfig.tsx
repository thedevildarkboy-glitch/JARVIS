"use client";

import React, { useState } from "react";
import { Monitor, Volume2, ShieldAlert, Palette, Sun, ZapOff } from "lucide-react";
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";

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
}

export function CoreConfig({ 
  theme, setTheme, isGlitchActive, setIsGlitchActive, 
  isCRTActive, setIsCRTActive, isSilent, setIsSilent,
  voicePitch, setVoicePitch
}: CoreConfigProps) {
  const [activeTab, setActiveTab] = useState<'visual' | 'audio' | 'system'>('visual');
  const [brightness, setBrightness] = useState(100);

  const updateBrightness = (val: number[]) => {
    setBrightness(val[0]);
    document.documentElement.style.setProperty('--brightness', (val[0]/100).toString());
  };

  const handlePurge = () => {
    if (confirm("¿Confirmar PURGA DE NÚCLEO? Se perderán todos los datos locales.")) {
      localStorage.clear();
      window.location.reload();
    }
  };

  return (
    <div className="w-full h-full flex flex-col gap-8">
      <div className="flex gap-4 border-b border-white/10 pb-4">
        {[
          { id: 'visual', label: 'Entorno Visual', icon: Monitor },
          { id: 'audio', label: 'Logística Audio', icon: Volume2 },
          { id: 'system', label: 'Alertas y Sistema', icon: ShieldAlert },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={cn(
              "px-6 py-2 text-[10px] uppercase tracking-[0.3em] font-headline transition-all flex items-center gap-3",
              activeTab === tab.id ? "text-primary border-b-2 border-primary" : "text-muted-foreground hover:text-foreground"
            )}
          >
            <tab.icon className="size-3" />
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 glass-panel p-10 rounded-sm space-y-12">
        {activeTab === 'visual' && (
          <div className="grid grid-cols-2 gap-12">
            <div className="space-y-6">
              <label className="text-[10px] uppercase tracking-widest text-primary font-headline flex items-center gap-2">
                <Sun className="size-3" /> Luminosidad de Sistema
              </label>
              <Slider value={[brightness]} max={100} min={30} step={1} onValueChange={updateBrightness} />
              <div className="flex justify-between text-[8px] text-muted-foreground font-code">
                <span>MODO NOCHE</span>
                <span>OPERACIÓN NORMAL</span>
              </div>
            </div>

            <div className="space-y-6">
              <label className="text-[10px] uppercase tracking-widest text-primary font-headline flex items-center gap-2">
                <Palette className="size-3" /> Cromatismo de Interfaz
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { id: 'default', label: 'Aether Purple', color: 'bg-[#b57bff]' },
                  { id: 'matrix', label: 'Matrix Green', color: 'bg-[#00ff00]' },
                  { id: 'cyber', label: 'Cyberpunk 2077', color: 'bg-[#ffff00]' },
                  { id: 'stealth', label: 'Stealth Mode', color: 'bg-[#777777]' },
                ].map(t => (
                  <button
                    key={t.id}
                    onClick={() => setTheme(t.id)}
                    className={cn(
                      "p-3 border text-[9px] uppercase tracking-widest flex items-center gap-3 transition-all",
                      theme === t.id ? "border-primary bg-primary/10 text-primary" : "border-white/10 text-muted-foreground"
                    )}
                  >
                    <div className={cn("size-2 rounded-full", t.color)} />
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="col-span-2 grid grid-cols-2 gap-12 pt-6 border-t border-white/5">
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-xs uppercase tracking-widest font-headline">Filtro CRT Scanlines</span>
                  <p className="text-[9px] text-muted-foreground">Emulación de monitor analógico</p>
                </div>
                <Switch checked={isCRTActive} onCheckedChange={setIsCRTActive} />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-xs uppercase tracking-widest font-headline">Efecto Glitch Reactivo</span>
                  <p className="text-[9px] text-muted-foreground">Interferencia estética en transiciones</p>
                </div>
                <Switch checked={isGlitchActive} onCheckedChange={setIsGlitchActive} />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'audio' && (
          <div className="max-w-xl space-y-10">
            <div className="flex items-center justify-between p-6 bg-destructive/5 border border-destructive/20 rounded-sm">
              <div className="space-y-1">
                <span className="text-sm font-headline uppercase tracking-widest text-destructive flex items-center gap-2">
                  <ZapOff className="size-4" /> SILENT PROTOCOL
                </span>
                <p className="text-[9px] text-muted-foreground uppercase">Silencio total inmediato del núcleo neural</p>
              </div>
              <button 
                onClick={() => {
                  setIsSilent(!isSilent);
                  if (!isSilent) window.speechSynthesis.cancel();
                }}
                className={cn(
                  "px-8 py-3 text-[10px] font-bold uppercase tracking-widest transition-all",
                  isSilent ? "bg-destructive text-white" : "border border-destructive text-destructive hover:bg-destructive/10"
                )}
              >
                {isSilent ? "DESACTIVAR" : "ACTIVAR"}
              </button>
            </div>

            <div className="space-y-8">
              <div className="space-y-4">
                <label className="text-[10px] uppercase tracking-widest text-primary font-headline">Voice Pitch (Sintetizador)</label>
                <Slider value={[voicePitch * 100]} max={200} min={50} onValueChange={(v) => setVoicePitch(v[0]/100)} />
                <div className="flex justify-between text-[8px] text-muted-foreground font-code">
                  <span>PROFUNDO</span>
                  <span>SINTÉTICO</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="grid grid-cols-2 gap-8">
            <div className="p-6 border border-white/5 bg-white/5 flex flex-col justify-between">
              <div className="space-y-2">
                <h4 className="text-xs font-headline uppercase tracking-widest text-primary">Notificaciones del OS</h4>
                <p className="text-[10px] text-muted-foreground">Activa alertas push nativas para brechas de seguridad.</p>
              </div>
              <button 
                onClick={() => Notification.requestPermission()}
                className="mt-6 w-full py-3 border border-primary/40 text-[10px] uppercase tracking-widest hover:bg-primary/10 transition-all"
              >
                SOLICITAR PERMISOS
              </button>
            </div>

            <div className="p-6 border border-destructive/20 bg-destructive/5 flex flex-col justify-between">
              <div className="space-y-2">
                <h4 className="text-xs font-headline uppercase tracking-widest text-destructive">PURGE_CORE_MEMORY</h4>
                <p className="text-[10px] text-muted-foreground">Elimina LocalStorage y reinicia el sistema a valores de fábrica.</p>
              </div>
              <button 
                onClick={handlePurge}
                className="mt-6 w-full py-3 bg-destructive/20 border border-destructive/50 text-destructive text-[10px] uppercase tracking-widest hover:bg-destructive hover:text-white transition-all"
              >
                EJECUTAR PURGA
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
