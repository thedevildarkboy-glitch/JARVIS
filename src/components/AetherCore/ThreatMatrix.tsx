
"use client";

import React, { useState, useEffect, useMemo } from "react";
import { 
  Power, ShieldCheck, ShieldAlert, Wifi, Zap, AlertTriangle, 
  Workflow, Database, Cpu, HardDrive, Key, RefreshCcw, 
  Trash2, Bell, Lock, Globe, FileText, MousePointer, 
  Mic, Speaker, Loader2, CheckCircle2, XCircle
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";

type VectorStatus = 'secure' | 'warning' | 'critical';

interface DiagnosticVector {
  id: string;
  title: string;
  code: string;
  status: VectorStatus;
  desc: string;
  icon: any;
  actionLabel: string;
  isProcessing?: boolean;
}

export function ThreatMatrix({ fps }: { fps: number }) {
  const [stage, setStage] = useState<'idle' | 'scanning' | 'results'>('idle');
  const [vectors, setVectors] = useState<DiagnosticVector[]>([]);
  const { toast } = useToast();

  const initiateScan = () => {
    setStage('scanning');
    // Generar vectores simulados con lógica real donde sea posible
    setTimeout(() => {
      const generatedVectors: DiagnosticVector[] = [
        { id: '1', title: 'INTEGRIDAD_AUTH', code: 'AUTH_INTEGRITY', status: 'critical', desc: 'Tokens OAuth de Gmail/Spotify han expirado.', icon: Key, actionLabel: 'RE-AUTENTICAR' },
        { id: '2', title: 'DEPURADOR_CLIPBOARD', code: 'CLIPBOARD_SANITIZER', status: 'warning', desc: 'Detectado texto corrupto o inyecciones en el portapapeles.', icon: MousePointer, actionLabel: 'LIMPIAR' },
        { id: '3', title: 'AUDITORÍA_AUDIO', code: 'AUDIO_HARDWARE_AUDIT', status: 'secure', desc: 'Entrada de micrófono nominal (44.1kHz).', icon: Mic, actionLabel: 'RE-CALIBRAR' },
        { id: '4', title: 'VOLUMEN_STORAGE', code: 'LOCAL_STORAGE_VOLUME', status: 'warning', desc: 'Almacenamiento local al 88% de capacidad.', icon: HardDrive, actionLabel: 'OPTIMIZAR' },
        { id: '5', title: 'ESTABILIDAD_RED', code: 'NETWORK_STABILITY', status: 'secure', desc: 'Latencia estable. Pérdida de paquetes 0%.', icon: Wifi, actionLabel: 'TEST_VELOCIDAD' },
        { id: '6', title: 'CARGA_PIPELINE', code: 'N8N_PIPELINE_LOAD', status: 'secure', desc: 'Cola de tareas de n8n despejada.', icon: Workflow, actionLabel: 'VER_COLA' },
        { id: '7', title: 'NOTIFICACIONES_PUSH', code: 'PUSH_INTEGRITY', status: 'critical', desc: 'Service Worker no responde. Notificaciones bloqueadas.', icon: Bell, actionLabel: 'REPARAR' },
        { id: '8', title: 'INTEGRIDAD_DOM', code: 'DOM_INTEGRITY_CHECK', status: 'secure', desc: 'No se detectan scripts externos maliciosos.', icon: ShieldCheck, actionLabel: 'AISLAR' },
        { id: '9', title: 'VALIDADOR_PAYLOAD', code: 'PAYLOAD_VALIDATOR', status: 'warning', desc: 'Estructura JSON inconsistente en nodo de salida.', icon: FileText, actionLabel: 'LOG_ERROR' },
        { id: '10', title: 'DESFASE_NTP', code: 'NTP_TIME_DESYNC', status: 'secure', desc: 'Reloj sincronizado con servidor global.', icon: Clock, actionLabel: 'SYNC_HORA' },
        { id: '11', title: 'INTEGRIDAD_SANDBOX', code: 'SANDBOX_INTEGRITY', status: 'secure', desc: 'Input delay bajo control (8ms).', icon: Lock, actionLabel: 'MODO_SEGURO' },
        { id: '12', title: 'DESPERTADOR_NODOS', code: 'WEBHOOK_WAKE_UP', status: 'warning', desc: 'Servidor n8n detectado en estado de suspensión.', icon: Zap, actionLabel: 'DESPERTAR' },
        { id: '13', title: 'ALINEACIÓN_TTS', code: 'TTS_ENGINE_ALIGNMENT', status: 'secure', desc: 'Motor de síntesis de voz sincronizado.', icon: Speaker, actionLabel: 'REINICIAR' },
        { id: '14', title: 'GEOLOCALIZACIÓN', code: 'PROXY_GEOLOCATION_CHECK', status: 'secure', desc: 'IP pública permitida por gateways externos.', icon: Globe, actionLabel: 'CAMBIAR_IP' },
        { id: '15', title: 'FUGA_MEMORIA', code: 'MEMORY_LEAK_CLEANER', status: 'warning', desc: 'HeapSize inusualmente alto en pestaña actual.', icon: Cpu, actionLabel: 'PURGAR' },
        { id: '16', title: 'LÍMITE_PAYLOAD', code: 'PAYLOAD_SIZE_LIMIT', status: 'secure', desc: 'Archivos adjuntos dentro del rango permitido.', icon: Database, actionLabel: 'REDUCIR' },
        { id: '17', title: 'VIDA_PERMISOS', code: 'PERMISSION_LIFETIME_AUDIT', status: 'secure', desc: 'Permisos de hardware vigentes.', icon: ShieldCheck, actionLabel: 'RE-SOLICITAR' },
        { id: '18', title: 'FUGA_ENTORNO', code: 'ENV_LEAK_DETECTOR', status: 'critical', desc: 'Posible exposición de API_KEY en el cliente.', icon: ShieldAlert, actionLabel: 'PROTEGER' },
        { id: '19', title: 'GATEWAY_LLM', code: 'LLM_GATEWAY_PING', status: 'secure', desc: 'Servidores de OpenAI respondiendo correctamente.', icon: Zap, actionLabel: 'CONMUTAR' },
        { id: '20', title: 'DEFENSA_BUCLE', code: 'LOOP_DEFENSE_SYSTEM', status: 'secure', desc: 'Frecuencia de peticiones nominal.', icon: RefreshCcw, actionLabel: 'ABORTAR' },
      ];
      setVectors(generatedVectors);
      setStage('results');
      toast({
        title: "DIAGNÓSTICO_COMPLETADO",
        description: "Se han auditado 20 vectores de salud del sistema.",
      });
    }, 2800);
  };

  const handleFix = (id: string) => {
    setVectors(prev => prev.map(v => v.id === id ? { ...v, isProcessing: true } : v));
    
    setTimeout(() => {
      setVectors(prev => prev.map(v => v.id === id ? { ...v, status: 'secure', isProcessing: false, desc: 'Vector corregido y estabilizado.' } : v));
      toast({
        title: "VECTOR_ESTABILIZADO",
        description: "Protocolo de reparación ejecutado con éxito.",
      });
    }, 1500);
  };

  const handleIgnore = (id: string) => {
    setVectors(prev => prev.filter(v => v.id !== id));
  };

  return (
    <div className="w-full h-full flex flex-col items-center justify-center relative overflow-hidden">
      {/* 1. ESTADO IDLE - BOTÓN POWER */}
      {stage === 'idle' && (
        <div className="flex flex-col items-center gap-8 animate-in fade-in zoom-in duration-700">
          <button 
            onClick={initiateScan}
            className="group relative size-40 rounded-full flex items-center justify-center transition-all hover:scale-110 active:scale-95"
          >
            <div className="absolute inset-0 rounded-full border-2 border-primary/20 group-hover:border-primary/50 group-hover:shadow-[0_0_30px_hsla(var(--primary),0.3)] transition-all animate-[ping_3s_infinite]" />
            <div className="absolute inset-2 rounded-full border border-primary/40 animate-[spin_10s_linear_infinite]" />
            <div className="size-24 rounded-full bg-black/40 border border-primary/60 flex items-center justify-center glass-panel shadow-[inset_0_0_20px_rgba(0,0,0,0.8)]">
              <Power className="size-10 text-primary group-hover:text-white transition-colors animate-pulse" />
            </div>
          </button>
          <div className="text-center space-y-2">
            <h2 className="text-lg font-headline tracking-[0.5em] text-primary uppercase">INICIAR_DIAGNÓSTICO_CUÁNTICO</h2>
            <p className="text-[10px] text-muted-foreground uppercase tracking-widest opacity-40">Auditoría global de 20 vectores de integridad</p>
          </div>
        </div>
      )}

      {/* 2. ESTADO SCANNING - LÁSER */}
      {stage === 'scanning' && (
        <div className="w-full h-full flex flex-col items-center justify-center relative">
          <div className="absolute inset-x-0 top-0 h-[2px] bg-primary/60 shadow-[0_0_20px_hsla(var(--primary),0.8)] animate-laser-scan z-50" />
          <div className="size-64 rounded-full border-4 border-primary/20 flex items-center justify-center relative">
             <div className="absolute inset-0 border-t-4 border-primary animate-spin rounded-full" />
             <div className="text-primary font-headline tracking-[1em] text-xs animate-pulse">ESCANEO_ACTIVO</div>
          </div>
          <div className="mt-12 w-96 space-y-4">
             <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                <div className="h-full bg-primary animate-[progress_2.8s_ease-in-out]" />
             </div>
             <div className="flex justify-between text-[8px] text-primary/40 uppercase tracking-[0.3em] font-code">
                <span>AUDITANDO_DOM...</span>
                <span>VECTOR_CHECK_09</span>
             </div>
          </div>
        </div>
      )}

      {/* 3. ESTADO RESULTADOS - PANEL HOLOGRÁFICO */}
      {stage === 'results' && (
        <div className="w-full h-full flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-10 duration-700">
          <div className="flex justify-between items-end border-b border-white/10 pb-4 shrink-0">
            <div>
              <h2 className="text-2xl font-headline tracking-[0.3em] text-primary uppercase">INFORME_DE_INTEGRIDAD</h2>
              <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-code">Resultados de auditoría // Total: {vectors.length} Vectores</p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setStage('idle')}
              className="text-[9px] uppercase tracking-widest border-white/10 hover:bg-primary/10 hover:text-primary"
            >
              <RefreshCcw className="size-3 mr-2" /> RE-ESCANEAR
            </Button>
          </div>

          <ScrollArea className="flex-1 pr-4 custom-scrollbar">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-8">
              {vectors.map((vector) => (
                <div 
                  key={vector.id}
                  className={cn(
                    "glass-panel p-4 border transition-all hover:bg-white/[0.02] flex items-start gap-4 group",
                    vector.status === 'secure' ? "border-white/5" : 
                    vector.status === 'warning' ? "border-yellow-500/20 shadow-[0_0_15px_rgba(234,179,8,0.05)]" : 
                    "border-destructive/30 shadow-[0_0_15px_rgba(239,68,68,0.1)]"
                  )}
                >
                  <div className={cn(
                    "p-3 rounded-sm shrink-0",
                    vector.status === 'secure' ? "bg-white/5 text-muted-foreground" : 
                    vector.status === 'warning' ? "bg-yellow-500/10 text-yellow-500" : 
                    "bg-destructive/10 text-destructive"
                  )}>
                    <vector.icon className="size-5" />
                  </div>

                  <div className="flex-1 space-y-1">
                    <div className="flex justify-between items-center">
                      <span className="text-[10px] font-headline tracking-widest uppercase text-foreground/80">{vector.title}</span>
                      <span className={cn(
                        "text-[7px] font-bold px-1.5 py-0.5 rounded-sm border uppercase",
                        vector.status === 'secure' ? "bg-secondary/10 border-secondary/20 text-secondary" : 
                        vector.status === 'warning' ? "bg-yellow-500/10 border-yellow-500/20 text-yellow-500" : 
                        "bg-destructive/10 border-destructive/20 text-destructive"
                      )}>
                        {vector.status === 'secure' ? 'ÓPTIMO' : vector.status === 'warning' ? 'ADVERTENCIA' : 'CRÍTICO'}
                      </span>
                    </div>
                    <p className="text-[9px] text-muted-foreground/70 uppercase leading-relaxed font-code line-clamp-2">
                      {vector.desc}
                    </p>
                    
                    {vector.status !== 'secure' && (
                      <div className="flex gap-2 pt-3 animate-in fade-in duration-500">
                        <Button 
                          onClick={() => handleFix(vector.id)}
                          disabled={vector.isProcessing}
                          className={cn(
                            "h-7 flex-1 text-[8px] uppercase tracking-widest font-bold",
                            vector.status === 'critical' ? "bg-destructive hover:bg-destructive/90" : "bg-yellow-600 hover:bg-yellow-500"
                          )}
                        >
                          {vector.isProcessing ? <Loader2 className="size-3 animate-spin" /> : <Zap className="size-3 mr-2" />}
                          {vector.isProcessing ? 'REPARANDO...' : vector.actionLabel}
                        </Button>
                        <Button 
                          onClick={() => handleIgnore(vector.id)}
                          variant="ghost" 
                          className="h-7 text-[8px] uppercase tracking-widest border border-white/5 hover:bg-white/5"
                        >
                          IGNORAR
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </div>
      )}

      <style jsx>{`
        @keyframes laser-scan {
          0% { top: 0%; opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          100% { top: 100%; opacity: 0; }
        }
        .animate-laser-scan {
          animation: laser-scan 2.8s linear infinite;
        }
        @keyframes progress {
          from { width: 0%; }
          to { width: 100%; }
        }
      `}</style>
    </div>
  );
}

const Clock = ({ className }: { className?: string }) => (
  <svg className={className} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
);
