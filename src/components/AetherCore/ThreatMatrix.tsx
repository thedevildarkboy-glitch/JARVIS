"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, ShieldAlert, Wifi, Globe, Zap, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface ThreatMatrixProps {
  fps: number;
}

export function ThreatMatrix({ fps }: ThreatMatrixProps) {
  const [selectedThreat, setSelectedThreat] = useState<number | null>(null);
  const [diagnosticData, setDiagnosticData] = useState<{ id: string, timestamp: number } | null>(null);

  useEffect(() => {
    if (selectedThreat) {
      setDiagnosticData({
        id: Math.random().toString(16).slice(2, 10).toUpperCase(),
        timestamp: Date.now()
      });
    } else {
      setDiagnosticData(null);
    }
  }, [selectedThreat]);

  const threats = [
    {
      id: 1,
      title: "Cifrado de Enlace",
      status: typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'secure' : 'critical',
      desc: "Verificación de protocolo de seguridad SSL/TLS para la comunicación de datos.",
      action: "Forzar HTTPS"
    },
    {
      id: 2,
      title: "Carga de Renderizado",
      status: fps < 45 ? 'warning' : 'secure',
      desc: "Monitoreo de frames por segundo para evitar fatiga visual y cuellos de botella.",
      action: "Optimizar UI"
    },
    {
      id: 3,
      title: "Nodos de Red",
      status: 'warning',
      desc: "Detección de interferencias por extensiones de terceros o bloqueadores de red.",
      action: "Limpiar Nodos"
    }
  ];

  const currentThreat = threats.find(t => t.id === selectedThreat);

  return (
    <div className="w-full h-full flex flex-col gap-10">
      <div className="grid grid-cols-3 gap-6">
        {threats.map((threat) => (
          <button
            key={threat.id}
            onClick={() => setSelectedThreat(threat.id)}
            className={cn(
              "p-6 glass-panel border flex flex-col items-center text-center gap-4 transition-all hover:scale-105",
              threat.status === 'secure' ? "border-secondary/30" : 
              threat.status === 'warning' ? "border-yellow-500/30" : "border-destructive/30"
            )}
          >
            {threat.status === 'secure' ? <ShieldCheck className="size-10 text-secondary" /> : 
             threat.status === 'warning' ? <AlertTriangle className="size-10 text-yellow-500" /> : 
             <ShieldAlert className="size-10 text-destructive" />}
            
            <div className="space-y-1">
              <div className="text-xs font-headline uppercase tracking-widest">{threat.title}</div>
              <div className={cn(
                "text-[8px] font-code font-bold uppercase",
                threat.status === 'secure' ? "text-secondary" : 
                threat.status === 'warning' ? "text-yellow-500" : "text-destructive"
              )}>
                ESTADO: {threat.status.toUpperCase()}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="flex-1 glass-panel p-10 relative overflow-hidden">
        {selectedThreat && diagnosticData ? (
          <div className="h-full flex flex-col justify-between animate-in fade-in slide-in-from-bottom-4">
            <div className="space-y-6">
              <h2 className="text-2xl font-headline tracking-[0.2em] uppercase text-primary">
                DIAGNÓSTICO // {currentThreat?.title}
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                {currentThreat?.desc}
              </p>
              <div className="p-4 bg-white/5 border border-white/10 font-code text-[10px] space-y-2">
                <div className="flex justify-between">
                  <span>VERIFICACIÓN_ID:</span> 
                  <span>#{diagnosticData.id}</span>
                </div>
                <div className="flex justify-between">
                  <span>ESTAMPA_TIEMPO:</span> 
                  <span>{diagnosticData.timestamp}</span>
                </div>
              </div>
            </div>
            <button className="w-full py-4 bg-primary text-primary-foreground text-xs uppercase tracking-[0.4em] font-bold hover:brightness-110 transition-all">
              EJECUTAR: {currentThreat?.action}
            </button>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground/30 uppercase tracking-[0.5em] font-headline text-center">
            <Wifi className="size-16 mb-6 opacity-10" />
            SELECCIONE UN VECTOR DE ANÁLISIS
          </div>
        )}
      </div>
    </div>
  );
}