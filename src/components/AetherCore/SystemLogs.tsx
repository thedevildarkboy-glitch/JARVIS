"use client";

import React, { useEffect, useRef, useState } from "react";
import { Search, Filter, Trash2, Download, RefreshCcw, User, Bot, CheckCircle, AlertTriangle, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface LogEntry {
  timestamp: string;
  message: string;
  type: "info" | "warn" | "error" | "success" | "user" | "ai";
}

interface SystemLogsProps {
  logs: LogEntry[];
  onClearLogs?: () => void;
}

export function SystemLogs({ logs: initialLogs, onClearLogs }: SystemLogsProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<string>("all");
  const { toast } = useToast();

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

  const handleExport = () => {
    const logText = filteredLogs.map(l => `[${l.timestamp}] ${l.type.toUpperCase()}: ${l.message}`).join('\n');
    const blob = new Blob([logText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `AetherCore_Logs_${new Date().getTime()}.txt`;
    a.click();
    toast({
      title: "EXPORTACIÓN_COMPLETA",
      description: "Los registros han sido descargados correctamente.",
    });
  };

  const handleClear = () => {
    if (confirm("¿Confirmar eliminación permanente de todos los registros de actividad?")) {
      onClearLogs?.();
      toast({
        variant: "destructive",
        title: "HISTORIAL_PURGADO",
        description: "Se han eliminado todos los registros del núcleo.",
      });
    }
  };

  const getLogIcon = (type: string) => {
    switch (type) {
      case 'user': return <User className="size-3" />;
      case 'ai': return <Bot className="size-3" />;
      case 'success': return <CheckCircle className="size-3" />;
      case 'warn': return <AlertTriangle className="size-3" />;
      case 'error': return <ShieldAlert className="size-3 text-red-500" />;
      default: return <RefreshCcw className="size-3" />;
    }
  };

  return (
    <div className="w-full h-full p-6 font-code text-[11px] leading-relaxed overflow-hidden flex flex-col gap-6">
      {/* HEADER DE CONTROL */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
             <div className="w-3 h-3 rounded-full bg-primary animate-pulse blur-[2px]" />
             <div className="absolute w-1.5 h-1.5 rounded-full bg-white" />
          </div>
          <div className="flex flex-col">
            <span className="uppercase tracking-[0.3em] font-headline text-primary font-bold">Registro de Actividad Neural</span>
            <span className="text-[7px] text-muted-foreground uppercase opacity-40">AlterCore // Node_Log_Listener_v2.0</span>
          </div>
        </div>
        
        <div className="flex items-center gap-2 w-full md:w-auto">
          {/* BUSCADOR PREMIUM */}
          <div className="relative group flex-1 md:flex-none">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 size-3 text-primary/40 group-focus-within:text-primary transition-colors" />
            <input 
              type="text"
              placeholder="BUSCAR EN EL NÚCLEO..."
              className="bg-black/40 border border-white/5 rounded-sm pl-9 pr-3 py-2 text-[9px] uppercase tracking-wider outline-none focus:border-primary/40 w-full md:w-56 transition-all glass-panel"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          
          {/* FILTRO PREMIUM */}
          <div className="relative group min-w-[120px]">
            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="glass-panel border-white/10 text-[9px] uppercase tracking-widest h-9 bg-black/60 focus:ring-primary/40">
                <div className="flex items-center gap-2">
                  <Filter className="size-3 text-primary/40" />
                  <SelectValue placeholder="FILTRO" />
                </div>
              </SelectTrigger>
              <SelectContent className="glass-panel border-white/10 bg-black/90 text-[9px] uppercase tracking-widest">
                <SelectItem value="all">TODOS</SelectItem>
                <SelectItem value="user">USUARIO</SelectItem>
                <SelectItem value="ai">IA</SelectItem>
                <SelectItem value="success">SUCCESS</SelectItem>
                <SelectItem value="warn">WARN</SelectItem>
                <SelectItem value="error" className="text-red-500">ERROR</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* ACCIONES DE UTILIDAD */}
          <div className="flex gap-1">
            <button 
              onClick={handleExport}
              title="Exportar Logs"
              className="p-2 bg-primary/10 border border-primary/20 text-primary hover:bg-primary/20 transition-all rounded-sm"
            >
              <Download className="size-3.5" />
            </button>
            <button 
              onClick={handleClear}
              title="Limpiar Historial"
              className="p-2 bg-destructive/10 border border-destructive/20 text-destructive hover:bg-destructive/20 transition-all rounded-sm"
            >
              <Trash2 className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* ÁREA DE LOGS */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto space-y-1.5 scroll-smooth pr-4 custom-scrollbar">
        {filteredLogs.map((log, i) => (
          <div 
            key={i} 
            className={cn(
              "flex gap-4 group hover:bg-white/[0.03] p-2 rounded-sm transition-all border-l-2 border-transparent animate-in fade-in slide-in-from-left-2 duration-300",
              log.type === 'error' ? 'hover:border-red-500' : 
              log.type === 'warn' ? 'hover:border-yellow-500/40' : 
              log.type === 'success' ? 'hover:border-secondary/40' : 
              log.type === 'ai' ? 'hover:border-blue-400/40' : 'hover:border-white/20'
            )}
          >
            <span className="text-muted-foreground/30 whitespace-nowrap font-code text-[9px] min-w-[70px]">[{log.timestamp}]</span>
            <div className="flex items-center gap-3 flex-1">
              <span className={cn(
                "px-1.5 py-0.5 rounded-[2px] text-[7px] font-bold uppercase tracking-widest min-w-[70px] flex items-center justify-center gap-1.5 border",
                log.type === 'error' ? 'bg-red-500/10 text-red-500 border-red-500/30 shadow-[0_0_10px_rgba(239,68,68,0.1)]' : 
                log.type === 'warn' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 
                log.type === 'success' ? 'bg-secondary/10 text-secondary border-secondary/20' : 
                log.type === 'user' ? 'bg-white/5 text-white border-white/10' :
                log.type === 'ai' ? 'bg-blue-500/10 text-blue-400 border-blue-400/20' :
                'bg-primary/10 text-primary border-primary/20'
              )}>
                {getLogIcon(log.type)}
                {log.type}
              </span>
              <span className={cn(
                "font-code tracking-wide",
                log.type === 'error' ? 'text-red-500/90' : 
                log.type === 'warn' ? 'text-yellow-400/90' : 
                log.type === 'success' ? 'text-secondary/90' : 
                log.type === 'user' ? 'text-white/90' :
                log.type === 'ai' ? 'text-blue-400/90' :
                'text-foreground/70'
              )}>
                {log.message}
              </span>
            </div>
          </div>
        ))}
        {filteredLogs.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground/20 space-y-4 opacity-50">
             <div className="p-6 rounded-full border border-dashed border-white/5">
                <RefreshCcw className="size-12 animate-spin-slow" />
             </div>
             <p className="uppercase tracking-[0.5em] text-[10px] font-headline">Buscando vectores de actividad...</p>
          </div>
        )}
      </div>

      <style jsx>{`
        .animate-spin-slow {
          animation: spin 10s linear infinite;
        }
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
}