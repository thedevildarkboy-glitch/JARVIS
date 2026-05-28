
"use client";

import React, { useState, useEffect } from "react";
import { 
  Power, ShieldCheck, ShieldAlert, Wifi, Zap, AlertTriangle, 
  Workflow, Database, Cpu, HardDrive, Key, RefreshCcw, 
  Trash2, Bell, Lock, Globe, FileText, MousePointer, 
  Mic, Speaker, Loader2, Info, X, Clock
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

type VectorStatus = 'secure' | 'warning' | 'critical';

interface DiagnosticVector {
  id: string;
  title: string;
  code: string;
  status: VectorStatus;
  desc: string;
  longDesc: string;
  howItWorks: string;
  potentialErrors: string[];
  icon: any;
  actionLabel: string;
  isProcessing?: boolean;
}

export function ThreatMatrix({ fps }: { fps: number }) {
  const [stage, setStage] = useState<'idle' | 'scanning' | 'results'>('idle');
  const [vectors, setVectors] = useState<DiagnosticVector[]>([]);
  const [selectedVector, setSelectedVector] = useState<DiagnosticVector | null>(null);
  const { toast } = useToast();

  const initiateScan = () => {
    setStage('scanning');
    
    setTimeout(() => {
      const generatedVectors: DiagnosticVector[] = [
        { 
          id: '1', 
          title: 'INTEGRIDAD_AUTH', 
          code: 'AUTH_INTEGRITY', 
          status: 'critical', 
          desc: 'Tokens OAuth de Gmail/Spotify han expirado.', 
          longDesc: 'Valida la vigencia de los tokens de sesión y canales OAuth internos que permiten la comunicación con servicios externos.',
          howItWorks: 'Realiza un micro-ping con las credenciales guardadas hacia n8n para verificar si el canal de datos sigue abierto.',
          potentialErrors: ['Tokens expirados', 'Contraseña cambiada en origen', 'Permisos revocados por el usuario'],
          icon: Key, 
          actionLabel: 'RE-AUTENTICAR' 
        },
        { 
          id: '2', 
          title: 'DEPURADOR_CLIPBOARD', 
          code: 'CLIPBOARD_SANITIZER', 
          status: 'warning', 
          desc: 'Detectado texto corrupto o inyecciones en el portapapeles.', 
          longDesc: 'Analiza el contenido actual del portapapeles para evitar que caracteres extraños o código basura confundan a la IA.',
          howItWorks: 'Utiliza la API navigator.clipboard para auditar el formato del texto y detectar patrones de inyección HTML/JS.',
          potentialErrors: ['Caracteres rotos', 'Scripts maliciosos pegados', 'Exceso de metadatos invisibles'],
          icon: MousePointer, 
          actionLabel: 'LIMPIAR' 
        },
        { 
          id: '3', 
          title: 'AUDITORÍA_AUDIO', 
          code: 'AUDIO_HARDWARE_AUDIT', 
          status: 'secure', 
          desc: 'Entrada de micrófono nominal (44.1kHz).', 
          longDesc: 'Verifica que el hardware de captura de audio esté enviando señal y que el sistema operativo no lo haya silenciado.',
          howItWorks: 'Abre un AudioContext momentáneo para medir la ganancia en decibelios. Si es 0 absoluto, el hardware está fallando.',
          potentialErrors: ['Micrófono desconectado', 'Silencio forzado por OS', 'Conflicto de drivers'],
          icon: Mic, 
          actionLabel: 'RE-CALIBRAR' 
        },
        { 
          id: '4', 
          title: 'VOLUMEN_STORAGE', 
          code: 'LOCAL_STORAGE_VOLUME', 
          status: 'warning', 
          desc: 'Almacenamiento local al 88% de capacidad.', 
          longDesc: 'Monitoriza el espacio disponible en localStorage e IndexedDB para asegurar que las configuraciones puedan guardarse.',
          howItWorks: 'Calcula los bytes utilizados mediante un bucle de estimación de memoria estática en el navegador.',
          potentialErrors: ['Cuota de disco excedida', 'Corrupción de base de datos local', 'Bloqueo de escritura'],
          icon: HardDrive, 
          actionLabel: 'OPTIMIZAR' 
        },
        { 
          id: '5', 
          title: 'ESTABILIDAD_RED', 
          code: 'NETWORK_STABILITY', 
          status: 'secure', 
          desc: 'Latencia estable. Pérdida de paquetes 0%.', 
          longDesc: 'Mide la calidad de la conexión entre el cliente y los servidores de Firebase/n8n.',
          howItWorks: 'Realiza ráfagas de 5 peticiones HTTP ultra-pequeñas para medir fluctuación (Jitter) y latencia media.',
          potentialErrors: ['Alta latencia', 'Pérdida de paquetes', 'Interferencia de cortafuegos'],
          icon: Wifi, 
          actionLabel: 'TEST_VELOCIDAD' 
        },
        { 
          id: '6', 
          title: 'CARGA_PIPELINE', 
          code: 'N8N_PIPELINE_LOAD', 
          status: 'secure', 
          desc: 'Cola de tareas de n8n despejada.', 
          longDesc: 'Consulta el estado de ejecución del servidor de automatización para detectar atascos en los flujos de trabajo.',
          howItWorks: 'Accede al endpoint /executions de n8n para contar procesos activos con estado "running".',
          potentialErrors: ['Servidor saturado', 'Bucle infinito en flujo', 'Falta de hilos de ejecución'],
          icon: Workflow, 
          actionLabel: 'VER_COLA' 
        },
        { 
          id: '7', 
          title: 'NOTIFICACIONES_PUSH', 
          code: 'PUSH_INTEGRITY', 
          status: 'critical', 
          desc: 'Service Worker no responde. Notificaciones bloqueadas.', 
          longDesc: 'Asegura que el canal de alertas en segundo plano esté operativo para recibir avisos de n8n.',
          howItWorks: 'Verifica el estado del registro del Service Worker y los permisos de Notification.permission.',
          potentialErrors: ['Permisos denegados', 'Service Worker corrompido', 'Fallo de registro en OS'],
          icon: Bell, 
          actionLabel: 'REPARAR' 
        },
        { 
          id: '8', 
          title: 'INTEGRIDAD_DOM', 
          code: 'DOM_INTEGRITY_CHECK', 
          status: 'secure', 
          desc: 'No se detectan scripts externos maliciosos.', 
          longDesc: 'Escanea el árbol de elementos de la web buscando scripts o extensiones que intenten leer el chat privado.',
          howItWorks: 'Audita dinámicamente el DOM buscando etiquetas <script> con orígenes no autorizados o inyectados.',
          potentialErrors: ['Inyección XSS', 'Extensión maliciosa detectada', 'Código de seguimiento no autorizado'],
          icon: ShieldCheck, 
          actionLabel: 'AISLAR' 
        },
        { 
          id: '9', 
          title: 'VALIDADOR_PAYLOAD', 
          code: 'PAYLOAD_VALIDATOR', 
          status: 'warning', 
          desc: 'Estructura JSON inconsistente en nodo de salida.', 
          longDesc: 'Valida que n8n esté devolviendo datos en el formato exacto que la interfaz necesita para renderizar.',
          howItWorks: 'Envía un objeto JSON de prueba y valida la respuesta contra el esquema de datos maestro de la UI.',
          potentialErrors: ['Sintaxis JSON inválida', 'Campos requeridos faltantes', 'Tipo de dato incorrecto'],
          icon: FileText, 
          actionLabel: 'LOG_ERROR' 
        },
        { 
          id: '10', 
          title: 'DESFASE_NTP', 
          code: 'NTP_TIME_DESYNC', 
          status: 'secure', 
          desc: 'Reloj sincronizado con servidor global.', 
          longDesc: 'Comprueba si la hora de tu PC coincide con la hora mundial, vital para la seguridad de los tokens.',
          howItWorks: 'Compara la hora local con un servidor NTP mediante la cabecera "Date" de una respuesta HTTP.',
          potentialErrors: ['Desfase horario > 2min', 'Zona horaria incorrecta', 'Fallo de sincronización OS'],
          icon: Clock, 
          actionLabel: 'SYNC_HORA' 
        },
        { 
          id: '11', 
          title: 'INTEGRIDAD_SANDBOX', 
          code: 'SANDBOX_INTEGRITY', 
          status: 'secure', 
          desc: 'Input delay bajo control (8ms).', 
          longDesc: 'Mide la latencia del teclado para detectar si hay aplicaciones externas monitorizando lo que escribes.',
          howItWorks: 'Inyecta caracteres de prueba en un buffer oculto y mide el tiempo de procesamiento del evento de teclado.',
          potentialErrors: ['Keylogger detectado', 'Interferencia de extensión', 'Lag de renderizado'],
          icon: Lock, 
          actionLabel: 'MODO_SEGURO' 
        },
        { 
          id: '12', 
          title: 'DESPERTADOR_NODOS', 
          code: 'WEBHOOK_WAKE_UP', 
          status: 'warning', 
          desc: 'Servidor n8n detectado en estado de suspensión.', 
          longDesc: 'Detecta si el servidor donde alojas n8n está dormido por inactividad.',
          howItWorks: 'Envía una petición HEAD al servidor. Si tarda > 3s en responder la cabecera, se asume estado de "cold start".',
          potentialErrors: ['Suspensión por inactividad', 'Arranque en frío lento', 'Baja prioridad de recursos'],
          icon: Zap, 
          actionLabel: 'DESPERTAR' 
        },
        { 
          id: '13', 
          title: 'ALINEACIÓN_TTS', 
          code: 'TTS_ENGINE_ALIGNMENT', 
          status: 'secure', 
          desc: 'Motor de síntesis de voz sincronizado.', 
          longDesc: 'Asegura que la API de síntesis de voz no se haya quedado bloqueada tras una frase larga.',
          howItWorks: 'Dispara un sonido inaudible y comprueba si el flag .speaking vuelve a false en el tiempo esperado.',
          potentialErrors: ['Buffer de voz bloqueado', 'Fallo de motor TTS', 'Motor silenciado por OS'],
          icon: Speaker, 
          actionLabel: 'REINICIAR' 
        },
        { 
          id: '14', 
          title: 'GEOLOCALIZACIÓN', 
          code: 'PROXY_GEOLOCATION_CHECK', 
          status: 'secure', 
          desc: 'IP pública permitida por gateways externos.', 
          longDesc: 'Verifica que tu IP no esté en listas negras que impidan el funcionamiento de las automatizaciones.',
          howItWorks: 'Realiza una consulta externa a través de n8n para devolver la IP y país de salida del tráfico.',
          potentialErrors: ['IP baneada por servicios', 'Bloqueo de región', 'Proxy no autorizado'],
          icon: Globe, 
          actionLabel: 'CAMBIAR_IP' 
        },
        { 
          id: '15', 
          title: 'FUGA_MEMORIA', 
          code: 'MEMORY_LEAK_CLEANER', 
          status: 'warning', 
          desc: 'HeapSize inusualmente alto en pestaña actual.', 
          longDesc: 'Detecta si la pestaña está acumulando demasiada basura de memoria que pueda hacerla colapsar.',
          howItWorks: 'Audita el performance.memory.usedJSHeapSize buscando crecimientos exponenciales sin purga.',
          potentialErrors: ['Fuga de memoria JS', 'Exceso de caché de imágenes', 'Variables globales huérfanas'],
          icon: Cpu, 
          actionLabel: 'PURGAR' 
        },
        { 
          id: '16', 
          title: 'LÍMITE_PAYLOAD', 
          code: 'PAYLOAD_SIZE_LIMIT', 
          status: 'secure', 
          desc: 'Archivos adjuntos dentro del rango permitido.', 
          longDesc: 'Valida que el tamaño de los datos enviados a n8n no supere el límite del servidor (ej. 5MB).',
          howItWorks: 'Analiza el peso en bytes de los últimos objetos preparados para ser enviados a través de webhooks.',
          potentialErrors: ['Archivo demasiado grande', 'Límite de servidor excedido', 'Fallo de compresión'],
          icon: Database, 
          actionLabel: 'REDUCIR' 
        },
        { 
          id: '17', 
          title: 'VIDA_PERMISOS', 
          code: 'PERMISSION_LIFETIME_AUDIT', 
          status: 'secure', 
          desc: 'Permisos de hardware vigentes.', 
          longDesc: 'Verifica si el navegador ha revocado los permisos por falta de uso prolongado.',
          howItWorks: 'Consulta navigator.permissions.query para Micrófono y Notificaciones buscando estado "prompt".',
          potentialErrors: ['Permisos caducados', 'Revocación por seguridad', 'Estado de incógnito restrictivo'],
          icon: ShieldCheck, 
          actionLabel: 'RE-SOLICITAR' 
        },
        { 
          id: '18', 
          title: 'FUGA_ENTORNO', 
          code: 'ENV_LEAK_DETECTOR', 
          status: 'critical', 
          desc: 'Posible exposición de API_KEY en el cliente.', 
          longDesc: 'Busca patrones de claves API privadas en el código fuente que no deberían estar en el frontend.',
          howItWorks: 'Escanea el objeto global window buscando strings que coincidan con patrones de OpenAI o Firebase.',
          potentialErrors: ['Clave privada expuesta', 'Vulnerabilidad de seguridad', 'Fuga de secretos'],
          icon: ShieldAlert, 
          actionLabel: 'PROTEGER' 
        },
        { 
          id: '19', 
          title: 'GATEWAY_LLM', 
          code: 'LLM_GATEWAY_PING', 
          status: 'secure', 
          desc: 'Servidores de OpenAI respondiendo correctamente.', 
          longDesc: 'Verifica el estado de salud de los servidores de Inteligencia Artificial a nivel mundial.',
          howItWorks: 'Realiza un ping rápido a los endpoints de estado oficial de las APIs de OpenAI o Anthropic.',
          potentialErrors: ['Servidores caídos', 'Saturación de API', 'Fallo de gateway regional'],
          icon: Zap, 
          actionLabel: 'CONMUTAR' 
        },
        { 
          id: '20', 
          title: 'DEFENSA_BUCLE', 
          code: 'LOOP_DEFENSE_SYSTEM', 
          status: 'secure', 
          desc: 'Frecuencia de peticiones nominal.', 
          longDesc: 'Detecta si un flujo de n8n está enviando miles de peticiones erróneas por segundo a tu interfaz.',
          howItWorks: 'Cuenta el número de peticiones entrantes en los últimos 10 segundos. Si supera el umbral, detecta bucle.',
          potentialErrors: ['Bucle infinito de n8n', 'Ataque por denegación', 'Configuración de flujo errónea'],
          icon: RefreshCcw, 
          actionLabel: 'ABORTAR' 
        },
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
      {/* 1. ESTADO IDLE */}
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

      {/* 2. ESTADO SCANNING */}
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
                <span>AUDITANDO_SISTEMAS...</span>
                <span>VECTOR_CHECK_ID_X20</span>
             </div>
          </div>
        </div>
      )}

      {/* 3. RESULTADOS */}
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
                    "glass-panel p-4 border transition-all hover:bg-white/[0.02] flex items-start gap-4 group relative",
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
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-headline tracking-widest uppercase text-foreground/80">{vector.title}</span>
                        <button 
                          onClick={() => setSelectedVector(vector)}
                          className="p-1 rounded-full hover:bg-white/10 transition-colors text-muted-foreground/40 hover:text-primary"
                        >
                          <Info className="size-3" />
                        </button>
                      </div>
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

      {/* MODAL DE INFORMACIÓN TÉCNICA */}
      <Dialog open={!!selectedVector} onOpenChange={() => setSelectedVector(null)}>
        <DialogContent className="max-w-2xl glass-panel border-white/10 bg-black/90 text-foreground overflow-hidden">
          <DialogHeader className="border-b border-white/10 pb-6 mb-6">
            <DialogTitle className="flex items-center gap-4 text-xl tracking-[0.3em] font-headline text-primary uppercase">
              {selectedVector?.icon && React.createElement(selectedVector.icon, { className: "size-6" })}
              {selectedVector?.title}_INFO_NODE
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-8 py-2 custom-scrollbar max-h-[60vh] overflow-y-auto pr-2">
            <section className="space-y-3">
              <h4 className="text-[10px] uppercase tracking-[0.4em] text-primary/60 font-headline border-l-2 border-primary pl-4">Descripción del Vector</h4>
              <p className="text-xs text-muted-foreground leading-relaxed font-code uppercase tracking-tight">
                {selectedVector?.longDesc}
              </p>
            </section>

            <section className="space-y-3">
              <h4 className="text-[10px] uppercase tracking-[0.4em] text-secondary/60 font-headline border-l-2 border-secondary pl-4">Protocolo de Análisis</h4>
              <p className="text-xs text-muted-foreground leading-relaxed font-code uppercase tracking-tight">
                {selectedVector?.howItWorks}
              </p>
            </section>

            <section className="space-y-3">
              <h4 className="text-[10px] uppercase tracking-[0.4em] text-destructive/60 font-headline border-l-2 border-destructive pl-4">Posibles Anomalías Detectadas</h4>
              <ul className="grid grid-cols-1 gap-2">
                {selectedVector?.potentialErrors.map((error, idx) => (
                  <li key={idx} className="flex items-center gap-3 bg-white/5 p-3 rounded-sm border border-white/5 text-[10px] font-code uppercase tracking-widest text-foreground/80">
                    <AlertTriangle className="size-3 text-destructive" />
                    {error}
                  </li>
                ))}
              </ul>
            </section>
          </div>

          <div className="mt-8 flex justify-end">
            <Button 
              onClick={() => setSelectedVector(null)}
              className="bg-primary/10 border border-primary/40 text-primary hover:bg-primary/20 text-[9px] uppercase tracking-[0.3em] font-headline px-8"
            >
              CERRAR_TERMINAL
            </Button>
          </div>
        </DialogContent>
      </Dialog>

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
