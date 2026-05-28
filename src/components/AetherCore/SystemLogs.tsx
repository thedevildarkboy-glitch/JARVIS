"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search, Filter, Trash2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "warn" | "error" | "success";
}

export function SystemLogs({ logs: initialLogs }: { logs: LogEntry[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [initialLogs, searchTerm, filterType]);

  const filteredLogs = initialLogs.filter(log => {
    const matchesSearch = log.message.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterType === "all" || log.type === filterType;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="w-full h-full p-4 font-code text-[11px] leading-relaxed overflow-hidden flex flex-col">
      <div className="flex items-center justify-between mb-4 border-b border-primary/20 pb-4">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
          <span className="uppercase tracking-[0.2em] font-headline text-primary">Quantum Terminal Activity</span>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative group">
            <Search className="absolute left-2 top-1/2 -translate-y-1/2 size-3 text-muted-foreground group-focus-within:text-primary transition-colors" />
            <input 
              type="text"
              placeholder="SEARCH LOGS..."
              className="bg-black/40 border border-white/10 rounded-sm pl-7 pr-2 py-1 text-[9px] uppercase tracking-wider outline-none focus:border-primary/50 w-32 md:w-48 transition-all"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          <select 
            className="bg-black/40 border border-white/10 rounded-sm px-2 py-1 text-[9px] uppercase tracking-wider outline-none cursor-pointer focus:border-primary/50"
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
          >
            <option value="all">ALL TYPES</option>
            <option value="info">INFO</option>
            <option value="success">SUCCESS</option>
            <option value="warn">WARN</option>
            <option value="error">ERROR</option>
          </select>
        </div>
      </div>

      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-1 scroll-smooth pr-2 custom-scrollbar">
        {filteredLogs.map((log, i) => (
          <div key={i} className="flex gap-3 group hover:bg-white/5 p-1 rounded transition-colors animate-in fade-in slide-in-from-left-2">
            <span className="text-muted-foreground whitespace-nowrap opacity-40 group-hover:opacity-70">[{log.timestamp}]</span>
            <span className={cn(
              "font-medium",
              log.type === 'error' ? 'text-destructive' : 
              log.type === 'warn' ? 'text-yellow-400' : 
              log.type === 'success' ? 'text-secondary' : 
              'text-foreground opacity-90'
            )}>
              {log.message.toUpperCase()}
            </span>
          </div>
        ))}
        {filteredLogs.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground opacity-40 space-y-2">
             <Trash2 className="size-8" />
             <p className="uppercase tracking-[0.2em]">No records matching parameters</p>
          </div>
        )}
      </div>
    </div>
  );
}
