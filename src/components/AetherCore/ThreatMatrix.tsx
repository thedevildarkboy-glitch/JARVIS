"use client";

import React, { useState, useEffect } from "react";
import { ShieldCheck, ShieldAlert, Wifi, Zap, AlertTriangle, Workflow } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

interface ThreatMatrixProps {
  fps: number;
}

export function ThreatMatrix({ fps }: ThreatMatrixProps) {
  const [selectedThreat, setSelectedThreat] = useState<number | null>(null);
  const [diagnosticData, setDiagnosticData] = useState<{ id: string, timestamp: number, resolved?: boolean } | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (selectedThreat) {
      setIsScanning(true);
      setDiagnosticData(null);
      
      const timer = setTimeout(() => {
        setIsScanning(false);
        setDiagnosticData({
          id: Math.random().toString(16).slice(2, 10).toUpperCase(),
          timestamp: Date.now(),
          resolved: false
        });
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [selectedThreat]);

  const handleAction = () => {
    if (!selectedThreat || !diagnosticData) return;
    
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setDiagnosticData(prev => prev ? { ...prev, resolved: true } : null);
      toast({
        title: "Protocolo Ejecutado",
        description: `Se ha completado la acción correctiva para ${threats.find(t => t.id === selectedThreat)?.title}`,
      });
    }, 1500);
  };

  const threats = [
    {
      id: 1,
      title: "Cifrado de Enlace",
      status: typeof window !== 'undefined' && window.location.protocol === 'https:' ? 'secure' : 'critical',
      desc: "Verificación de protocolo SSL/TLS para la comunicación de datos.",
      action: "Forzar HTTPS"
    },
    {
      id: 2,
      title: "Carga de Renderizado",
      status: fps < 45 ? 'warning' : 'secure',
      desc: "Monitoreo de rendimiento gráfico para evitar fatiga visual.",
      action: "Optimizar UI"
    },
    {
      id: 3,
      title: "Nodos de Red",
      status: 'warning',
      desc: "Detección de interferencias por bloqueadores o scripts de terceros.",
      action: "Limpiar Nodos"
    },
    {
      id: 4,
      title: "Orquestador n8n",
      status: 'secure',
      desc: "Estado de ejecución de los flujos de trabajo en el servidor remoto.",
      action: "Testear Webhook"
    }
  ];

  const currentThreat = threats.find(t => t.id === selectedThreat);

  return (
    <div className="w-full h-full flex flex-col gap-8">
      <div className="grid grid-cols-4 gap-4">
        {threats.map((threat) => (
          <button
            key={threat.id}
            onClick={() => setSelectedThreat(threat.id)}
            className={cn(
              "p-4 glass-panel border flex flex-col items-center text-center gap-3 transition-all hover:scale-105",
              selectedThreat === threat.id ? "border-primary bg-primary/5" : "border-white/5",
              threat.status === 'secure' ? "hover:border-secondary/40" : 
              threat.status === 'warning' ? "hover:border-yellow-500/40" : "hover:border-destructive/40"
            )}
          >
            {threat.id === 4 ? <Workflow className="size-8 text-secondary" /> :
             threat.status === 'secure' ? <ShieldCheck className="size-8 text-secondary" /> : 
             threat.status === 'warning' ? <AlertTriangle className="size-8 text-yellow-500" /> : 
             <ShieldAlert className="size-8 text-destructive" />}
            
            <div className="space-y-1">
              <div className="text-[9px] font-headline uppercase tracking-widest">{threat.title}</div>
              <div className={cn(
                "text-[7px] font-code font-bold uppercase",
                threat.status === 'secure' ? "text-secondary" : 
                threat.status === 'warning' ? "text-yellow-500" : "text-destructive"
              )}>
                {threat.status.toUpperCase()}
              </div>
            </div>
          </button>
        ))}
      </div>

      <div className="flex-1 glass-panel p-10 relative overflow-hidden neon-border-gradient bg-black/20">
        {isScanning && <div className="laser-scan" />}
        
        {selectedThreat ? (
          <div className={cn(
            "h-full flex flex-col justify-between transition-opacity duration-300",
            isScanning ? "opacity-30" : "opacity-100"
          )}>
            {!isScanning && diagnosticData && (
              <>
                <div className="space-y-6">
                  <div className="flex justify-between items-start">
                    <h2 className="text-2xl font-headline tracking-[0.2em] uppercase text-primary">
                      DIAGNÓSTICO // {currentThreat?.title}
                    </h2>
                    {diagnosticData.resolved && (
                      <div className="text-[8px] font-bold bg-secondary/20 text-secondary px-2 py-1 border border-secondary/50 uppercase tracking-widest">
                        ESTADO: CORREGIDO
                      </div>
                    )}
                  </div>
                  <p className="text-sm text-muted-foreground leading-relaxed max-w-2xl">
                    {currentThreat?.desc}
                  </p>
                  <div className="p-4 bg-white/5 border border-white/10 font-code text-[10px] space-y-2">
                    <div className="flex justify-between">
                      <span>VERIFICACIÓN_ID:</span> 
                      <span className="text-primary">#{diagnosticData.id}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>ESTAMPA_TIEMPO:</span> 
                      <span>{new Date(diagnosticData.timestamp).toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>INTEGRIDAD:</span> 
                      <span className={cn(diagnosticData.resolved ? "text-secondary" : "text-destructive")}>
                        {diagnosticData.resolved ? "100.0%" : "72.4% (CRÍTICO)"}
                      </span>
                    </div>
                  </div>
                </div>
                {!diagnosticData.resolved && (
                  <button 
                    onClick={handleAction}
                    className="w-full py-4 bg-primary text-primary-foreground text-xs uppercase tracking-[0.4em] font-bold hover:brightness-110 transition-all shadow-[0_0_20px_hsla(var(--primary),0.3)]"
                  >
                    EJECUTAR: {currentThreat?.action}
                  </button>
                )}
                {diagnosticData.resolved && (
                  <button 
                    disabled
                    className="w-full py-4 bg-white/5 text-muted-foreground text-xs uppercase tracking-[0.4em] font-bold border border-white/10 opacity-50 cursor-not-allowed"
                  >
                    ACCIÓN_COMPLETADA
                  </button>
                )}
              </>
            )}
            {isScanning && (
              <div className="h-full flex flex-col items-center justify-center text-primary font-headline tracking-[1em] animate-pulse">
                PROCESANDO VECTORES...
              </div>
            )}
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center text-muted-foreground/30 uppercase tracking-[0.5em] font-headline text-center">
            <Zap className="size-16 mb-6 opacity-10" />
            SELECCIONE UN VECTOR DE ANÁLISIS
          </div>
        )}
      </div>
    </div>
  );
}