
"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Mic, Loader2, Volume2, VolumeX, Square } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommandInputProps {
  onCommand: (cmd: string) => void;
  isProcessing: boolean;
  isSilent: boolean;
  onSilentToggle: () => void;
  onListeningStart: () => void;
  onListeningEnd: () => void;
  onSilence?: () => void;
  onInterimResult?: (text: string) => void;
}

export function CommandInput({ 
  onCommand, 
  isProcessing, 
  isSilent,
  onSilentToggle,
  onListeningStart, 
  onListeningEnd,
  onSilence,
  onInterimResult
}: CommandInputProps) {
  const [value, setValue] = useState("");
  const [isListening, setIsListening] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hasCapturedSpeech = useRef(false);
  const isActiveRef = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'es-ES';

        recognitionRef.current.onstart = () => {
          isActiveRef.current = true;
          setIsListening(true);
          setIsPaused(false);
          hasCapturedSpeech.current = false;
          onListeningStart();
          startSilenceTimer();
        };

        recognitionRef.current.onresult = (event: any) => {
          hasCapturedSpeech.current = true;
          startSilenceTimer();
          let interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            const transcript = event.results[i][0].transcript;
            if (event.results[i].isFinal) {
              setValue(prev => {
                const newValue = prev.trim() + " " + transcript.trim();
                return newValue.trim();
              });
            } else {
              interimTranscript += transcript;
            }
          }
          if (interimTranscript) {
             onInterimResult?.(interimTranscript);
          }
        };

        recognitionRef.current.onend = () => {
          const wasActive = isActiveRef.current;
          isActiveRef.current = false;
          setIsListening(false);
          onListeningEnd();
          
          if (!hasCapturedSpeech.current && wasActive && !isPaused) {
            onSilence?.();
          }
          
          if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = null;
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech Recognition Error:", event.error);
          isActiveRef.current = false;
          setIsListening(false);
          onListeningEnd();
        };
      }
    }
    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, [onCommand, onListeningStart, onListeningEnd, onSilence, isPaused]);

  const startSilenceTimer = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    silenceTimerRef.current = setTimeout(() => {
      if (isActiveRef.current) {
        stopListening();
      }
    }, 5000);
  };

  const stopListening = () => {
    if (isActiveRef.current && recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch (e) {
        // Ignorar
      }
    }
    isActiveRef.current = false;
    setIsListening(false);
  };

  const handleSubmit = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (value.trim() && !isProcessing) {
      stopListening();
      onCommand(value.trim());
      setValue("");
    }
  };

  const handleMicToggle = () => {
    // Si ya está escuchando o el ref indica actividad, detenemos.
    if (isListening || isActiveRef.current) {
      setIsPaused(true);
      stopListening();
    } else {
      if (recognitionRef.current) {
        try {
          // Doble verificación del estado interno antes de iniciar
          recognitionRef.current.start();
        } catch (e: any) {
          if (e.name === 'InvalidStateError') {
            console.warn("Recognition already active or in transition.");
          } else {
            console.error("Mic start failed:", e);
          }
        }
      }
    }
  };

  const handleMuteToggle = () => {
    if (!isSilent) {
      window.speechSynthesis.cancel();
    }
    onSilentToggle();
  };

  return (
    <div className="w-full glass-panel border-primary/20 bg-black/60 rounded-2xl shadow-2xl p-4 transition-all hover:border-primary/40 group overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      
      <div className="text-[8px] uppercase tracking-[0.4em] text-primary/40 font-headline mb-3 px-4 flex justify-between">
        <span>INTERFAZ DE ENTRADA NEURAL // ALTER_NODE_09</span>
        <div className="flex gap-4">
           {isPaused && <span className="text-yellow-500 animate-pulse tracking-widest">PAUSA_VOCAL_ACTIVA</span>}
           {isListening && <span className="text-red-500 animate-pulse">CAPTURA_ACTIVA...</span>}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-4 px-2">
        {/* BOTÓN DE ALTAVOZ INTELIGENTE (MUTE) */}
        <button
          type="button"
          onClick={handleMuteToggle}
          className={cn(
            "p-3 rounded-xl transition-all relative overflow-hidden",
            isSilent 
              ? "bg-red-500/20 text-[#FF0055] border border-[#FF0055]/40 shadow-[0_0_15px_rgba(255,0,85,0.4)]" 
              : "bg-primary/10 text-primary hover:bg-primary/20 border border-transparent"
          )}
          title={isSilent ? "AUDIO_MUTEADO" : "AUDIO_ACTIVO"}
        >
          {isSilent ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
        </button>

        {/* BOTÓN DE MICRÓFONO DINÁMICO */}
        <button
          type="button"
          onClick={handleMicToggle}
          disabled={isProcessing}
          className={cn(
            "p-3 rounded-xl transition-all relative overflow-hidden",
            isListening 
              ? "bg-primary/20 text-primary border border-primary/40 shadow-[0_0_15px_hsla(var(--primary),0.4)]" 
              : isPaused 
                ? "bg-yellow-500/20 text-yellow-500 border border-yellow-500/40 animate-pulse"
                : "bg-primary/10 text-primary hover:bg-primary/20"
          )}
        >
          {isListening ? <Square className="size-5 fill-primary" /> : <Mic className={cn("size-5", isListening && "animate-pulse")} />}
          {isListening && <div className="absolute inset-0 bg-primary/10 animate-ping opacity-20" />}
        </button>

        <div className="flex-1 flex items-center gap-3 bg-white/5 border border-white/5 rounded-xl px-4 py-2 transition-all focus-within:border-primary/40">
          <span className="text-primary/60 font-code font-bold text-lg select-none">{">"}</span>
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder={isListening ? "ESCUCHANDO..." : "INTRODUZCA COMANDO DE SISTEMA..."}
            className="flex-1 bg-transparent border-none outline-none text-foreground font-code text-sm uppercase tracking-widest placeholder:text-muted-foreground/20"
            disabled={isProcessing}
          />
        </div>

        <button
          type="submit"
          disabled={!value.trim() || isProcessing}
          className="p-3 bg-primary/10 text-primary rounded-xl hover:bg-primary/20 transition-all disabled:opacity-30 disabled:cursor-not-allowed"
        >
          {isProcessing ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-5" />}
        </button>
      </form>
    </div>
  );
}
