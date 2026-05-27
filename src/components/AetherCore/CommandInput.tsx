"use client";

import React, { useState } from "react";
import { Terminal, Send, Mic } from "lucide-react";

interface CommandInputProps {
  onCommand: (cmd: string) => void;
  isLoading?: boolean;
}

export function CommandInput({ onCommand, isLoading }: CommandInputProps) {
  const [value, setValue] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (value.trim() && !isLoading) {
      onCommand(value.trim());
      setValue("");
    }
  };

  return (
    <div className="w-full h-full p-4 flex flex-col gap-1 justify-center relative">
      <div className="text-[9px] uppercase tracking-[0.3em] text-primary/60 font-headline ml-8 mb-1">
        Synthetic Neural Input Interface
      </div>
      <form onSubmit={handleSubmit} className="flex items-center gap-3 bg-card/40 border border-primary/20 p-2 rounded-sm relative group">
        <div className="hud-corner hud-corner-tl opacity-50" />
        <div className="hud-corner hud-corner-br opacity-50" />
        
        <Terminal className="size-4 text-primary opacity-60 ml-2" />
        <span className="text-primary/60 font-code font-bold">{">"}</span>
        <input
          type="text"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="ENTER COMMAND OR ASK A QUESTION..."
          className="flex-1 bg-transparent border-none outline-none text-foreground font-code text-xs uppercase tracking-wider placeholder:text-muted-foreground/30"
          autoComplete="off"
          disabled={isLoading}
        />
        <div className="flex items-center gap-2 pr-2">
          <button
            type="button"
            className="p-1 hover:text-primary transition-colors opacity-40 hover:opacity-100"
            title="Voice Protocol"
          >
            <Mic className="size-4" />
          </button>
          <button
            type="submit"
            disabled={!value.trim() || isLoading}
            className="p-1 hover:text-primary transition-colors disabled:opacity-20 disabled:cursor-not-allowed group-hover:scale-110"
          >
            <Send className={`size-4 ${isLoading ? 'animate-pulse' : ''}`} />
          </button>
        </div>
      </form>
      <div className="text-[8px] uppercase tracking-[0.2em] text-muted-foreground/40 mt-1 flex justify-between px-2">
        <span>PRESS ENTER TO TRANSMIT</span>
        <span>AETHERCORE v4.2.1-STARK</span>
      </div>
    </div>
  );
}