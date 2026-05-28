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

  useEffect(() => {
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = false;
        recognitionRef.current.lang = 'es-ES';
        recognitionRef.current.onstart = () => { setIsListening(true); onListeningStart(); };
        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setValue(transcript);
          if (event.results[0].isFinal) { onCommand(transcript); }
        };
        recognitionRef.current.onend = () => { setIsListening(false); onListeningEnd(); };
      }
    }
  }, [onCommand, onListeningStart, onListeningEnd]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !isProcessing) {
      onCommand(value.trim());
      setValue("");
    }
  };

  return (
    <div className="w-full px-12 py-6 flex flex-col gap-2 relative">
      <div className="text-[8px] uppercase tracking-[0.4em] text-primary/40 font-headline mb-1">
        INTERFAZ DE ENTRADA NEURAL // ALTER_NODE_09
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-6 px-4 py-3 rounded-sm border border-white/5 bg-black/40">
        <button
          type="button"
          onClick={() => recognitionRef.current?.start()}
          className={cn("p-1 transition-all", isListening ? "text-red-500 scale-110" : "text-muted-foreground hover:text-primary")}
        >
          <Mic className="size-5" />
        </button>

        <span className="text-primary/60 font-code font-bold text-xl select-none">{">"}</span>
        
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="INTRODUZCA COMANDO DE SISTEMA..."
          className="flex-1 bg-transparent border-none outline-none text-foreground font-code text-sm uppercase tracking-widest placeholder:text-muted-foreground/20"
          disabled={isProcessing}
        />

        <button
          type="submit"
          disabled={!value.trim() || isProcessing}
          className="text-muted-foreground hover:text-primary transition-all"
        >
          {isProcessing ? <Loader2 className="size-5 animate-spin" /> : <Send className="size-4" />}
        </button>
      </form>
    </div>
  );
}