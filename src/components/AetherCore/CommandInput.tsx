"use client";

import React, { useState, useRef, useEffect } from "react";
import { Terminal, Send, Mic } from "lucide-react";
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
        recognitionRef.current.interimResults = false;

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript;
          setValue(transcript);
          onCommand(transcript);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
          onListeningEnd();
        };
      }
    }
  }, [onCommand, onListeningEnd]);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
    } else {
      setIsListening(true);
      onListeningStart();
      recognitionRef.current?.start();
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
        SYNTHETIC NEURAL INPUT INTERFACE // NODE_ALPHA_09
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-4 bg-black/40 border border-white/10 p-2 rounded-sm relative group transition-all focus-within:border-primary/50">
        <button
          type="button"
          onClick={toggleListening}
          className={cn(
            "p-2 rounded-sm transition-all relative overflow-hidden",
            isListening ? "text-red-500 bg-red-500/10 animate-pulse" : "text-muted-foreground hover:text-primary hover:bg-white/5"
          )}
        >
          <Mic className="size-5" />
          {isListening && <div className="absolute inset-0 border-2 border-red-500/50 animate-ping" />}
        </button>

        <span className="text-primary/60 font-code font-bold text-lg">{">"}</span>
        
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder={isListening ? "ESCUCHANDO..." : "INTRODUZCA COMANDO O CONSULTE AL NÚCLEO..."}
          className="flex-1 bg-transparent border-none outline-none text-foreground font-code text-sm uppercase tracking-widest placeholder:text-muted-foreground/20"
          autoComplete="off"
          disabled={isProcessing || isListening}
        />

        <button
          type="submit"
          disabled={!value.trim() || isProcessing || isListening}
          className={cn(
            "p-3 rounded-sm transition-all",
            value.trim() ? "text-primary hover:bg-primary/10" : "text-muted-foreground opacity-20"
          )}
        >
          <Send className={cn("size-5", isProcessing && "animate-pulse")} />
        </button>
      </form>
    </div>
  );
}
