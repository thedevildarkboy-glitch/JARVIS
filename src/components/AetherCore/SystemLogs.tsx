"use client";

import React, { useEffect, useRef } from "react";

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "warn" | "error" | "success";
}

export function SystemLogs({ logs }: { logs: LogEntry[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="w-full h-full p-4 font-code text-[11px] leading-relaxed overflow-hidden flex flex-col">
      <div className="flex items-center gap-2 mb-4 border-b border-primary/20 pb-2">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <span className="uppercase tracking-[0.2em] font-headline text-primary">Quantum Terminal Activity</span>
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-1 scroll-smooth pr-2">
        {logs.map((log, i) => (
          <div key={i} className="flex gap-3 group">
            <span className="text-muted-foreground whitespace-nowrap opacity-50">[{log.timestamp}]</span>
            <span className={log.type === 'error' ? 'text-destructive' : log.type === 'warn' ? 'text-yellow-400' : log.type === 'success' ? 'text-secondary' : 'text-foreground'}>
              {log.message}
            </span>
          </div>
        ))}
        {logs.length === 0 && (
          <div className="text-muted-foreground animate-pulse">Initializing data stream...</div>
        )}
      </div>
    </div>
  );
}