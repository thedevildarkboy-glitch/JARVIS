"use client";

import React, { useState, useRef, useEffect } from "react";
import { Send, Mic, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CommandInputProps {
  onCommand: (cmd: string) => void;
  isProcessing: boolean;
  onListeningStart: () => void;
  onListeningEnd: () => void;
  onSilence?: () => void;
}

export function CommandInput({ 
  onCommand, 
  isProcessing, 
  onListeningStart, 
  onListeningEnd,
  onSilence 
}: CommandInputProps) {
  const [value, setValue] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const silenceTimerRef = useRef<NodeJS.Timeout | null>(null);
  const hasCapturedSpeech = useRef(false);
  const isActiveRef = useRef(false);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.interimResults = true;
        recognitionRef.current.lang = 'es-ES';

        recognitionRef.current.onstart = () => {
          isActiveRef.current = true;
          setIsListening(true);
          hasCapturedSpeech.current = false;
          onListeningStart();
          startSilenceTimer();
        };

        recognitionRef.current.onresult = (event: any) => {
          hasCapturedSpeech.current = true;
          startSilenceTimer(); // Reset timer on each result
          let interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              const finalTranscript = event.results[i][0].transcript;
              setValue(finalTranscript);
              onCommand(finalTranscript);
              stopListening();
            } else {
              interimTranscript += event.results[i][0].transcript;
              setValue(interimTranscript);
            }
          }
        };

        recognitionRef.current.onend = () => {
          const wasActive = isActiveRef.current;
          isActiveRef.current = false;
          setIsListening(false);
          onListeningEnd();
          
          if (!hasCapturedSpeech.current && wasActive) {
            onSilence?.();
          }
          
          if (silenceTimerRef.current) {
            clearTimeout(silenceTimerRef.current);
            silenceTimerRef.current = null;
          }
        };

        recognitionRef.current.onerror = (event: any) => {
          // Si hay un error de "already-started", simplemente marcamos como activo
          if (event.error === 'no-speech') {
            // Manejado por el temporizador de silencio o el evento onend
          }
          console.error("Speech Recognition Error:", event.error);
          stopListening();
        };
      }
    }
    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    };
  }, [onCommand, onListeningStart, onListeningEnd, onSilence]);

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
        // Ignorar si ya está detenido
      }
    }
    isActiveRef.current = false;
    setIsListening(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !isProcessing) {
      onCommand(value.trim());
      setValue("");
    }
  };

  const handleMicToggle = () => {
    if (isActiveRef.current || isListening) {
      stopListening();
    } else {
      if (recognitionRef.current && !isActiveRef.current) {
        try {
          recognitionRef.current.start();
        } catch (e) {
          console.error("Mic start failed:", e);
          // Si falla por ya estar iniciado, sincronizamos el estado
          if (e instanceof Error && e.name === 'InvalidStateError') {
             isActiveRef.current = true;
             setIsListening(true);
          }
        }
      }
    }
  };

  return (
    <div className="w-full glass-panel border-primary/20 bg-black/60 rounded-2xl shadow-2xl p-4 transition-all hover:border-primary/40 group overflow-hidden relative">
      <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-primary/40 to-transparent" />
      
      <div className="text-[8px] uppercase tracking-[0.4em] text-primary/40 font-headline mb-3 px-4 flex justify-between">
        <span>INTERFAZ DE ENTRADA NEURAL // ALTER_NODE_09</span>
        {isListening && <span className="text-red-500 animate-pulse">CAPTURA ACTIVA...</span>}
      </div>

      <form onSubmit={handleSubmit} className="flex items-center gap-4 px-2">
        <button
          type="button"
          onClick={handleMicToggle}
          disabled={isProcessing}
          className={cn(
            "p-3 rounded-xl transition-all relative overflow-hidden",
            isListening ? "bg-red-500/20 text-red-500 shadow-[0_0_15px_rgba(239,68,68,0.4)]" : "bg-primary/10 text-primary hover:bg-primary/20"
          )}
        >
          <Mic className={cn("size-5", isListening && "animate-pulse")} />
          {isListening && <div className="absolute inset-0 bg-red-500/10 animate-ping opacity-20" />}
        </button>

        <div className="flex-1 flex items-center gap-3 bg-white/5 border border-white/5 rounded-xl px-4 py-2 transition-all focus-within:border-primary/40">
          <span className="text-primary/60 font-code font-bold text-lg select-none">{">"}</span>
          <input
            type="text"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            placeholder="INTRODUZCA COMANDO DE SISTEMA..."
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
