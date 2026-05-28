
"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Send, Mic, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommandInputProps {
  onCommand: (cmd: string) => void;
  isProcessing: boolean;
  onListeningStart: () => void;
  onListeningEnd: () => void;
}

export function CommandInput({ onCommand, isProcessing, onListeningStart, onListeningEnd }: CommandInputProps) {
  const [value, setValue] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
    onListeningEnd();
    if (silenceTimerRef.current) {
      clearTimeout(silenceTimerRef.current);
      silenceTimerRef.current = null;
    }
  }, [onListeningEnd]);

  const startSilenceTimer = useCallback(() => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    silenceTimerRef.current = setTimeout(() => {
      console.log("Silencio detectado: Deteniendo captura.");
      stopListening();
    }, 5000); // 5 segundos de gracia
  }, [stopListening]);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'es-ES';

        recognitionRef.current.onstart = () => {
          setIsListening(true);
          onListeningStart();
          startSilenceTimer();
        };

        recognitionRef.current.onspeechstart = () => {
          // Si detectamos voz, reiniciamos el temporizador de silencio
          if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
        };

        recognitionRef.current.onspeechend = () => {
          // Al terminar de hablar, damos un margen antes de cerrar
          startSilenceTimer();
        };

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setValue(transcript);
          if (event.results[0].isFinal) {
            onCommand(transcript);
            stopListening();
          }
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
          onListeningEnd();
        };

        recognitionRef.current.onerror = () => {
          stopListening();
        };
      }
    }

    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, [onCommand, onListeningStart, onListeningEnd, startSilenceTimer, stopListening]);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      try {
        recognitionRef.current?.start();
      } catch (e) {
        console.error("Error al iniciar reconocimiento:", e);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !isProcessing) {
      onCommand(value.trim());
      setValue("");
    }
  };

  return (
    <div className="w-full h-full p-6 flex flex-col gap-2 justify-center relative">
      <div className="text-[8px] uppercase tracking-[0.4em] text-primary/40 font-headline ml-10 mb-1">
        INTERFAZ DE ENTRADA NEURAL // ALTER_NODE_09
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-4 bg-black/40 border border-white/10 p-2 rounded-sm relative group transition-all focus-within:border-primary/50">
        <button
          type="button"
          onClick={toggleListening}
          className={cn(
            "p-2 rounded-sm transition-all relative overflow-hidden",
            isListening ? "text-red-500 bg-red-500/10" : "text-muted-foreground hover:text-primary hover:bg-white/5"
          )}
        >
          {isListening ? (
            <div className="relative">
              <Mic className="size-5 animate-pulse" />
              <div className="absolute -inset-1 border border-red-500/50 rounded-full animate-ping" />
            </div>
          ) : (
            <Mic className="size-5" />
          )}
        </button>

        <span className="text-primary/60 font-code font-bold text-lg select-none">{">"}</span>
        
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={isListening ? "ESCUCHANDO NÚCLEO..." : "INTRODUZCA COMANDO DE SISTEMA..."}
          className="flex-1 bg-transparent border-none outline-none text-foreground font-code text-sm uppercase tracking-widest placeholder:text-muted-foreground/20"
          autoComplete="off"
          disabled={isProcessing}
        />

        <button
          type="submit"
          disabled={!value.trim() || isProcessing || isListening}
          className={cn(
            "p-3 rounded-sm transition-all",
            value.trim() && !isProcessing ? "text-primary hover:bg-primary/10" : "text-muted-foreground opacity-20"
          )}
        >
          {isProcessing ? (
            <Loader2 className="size-5 animate-spin text-secondary" />
          ) : (
            <Send className="size-5" />
          )}
        </button>
      </form>
      
      {isListening && (
        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 text-[7px] text-red-500/60 font-code tracking-widest uppercase animate-pulse">
          AUTO-TERMINACIÓN EN 5S DE SILENCIO
        </div>
      )}
    </div>
  );
}
