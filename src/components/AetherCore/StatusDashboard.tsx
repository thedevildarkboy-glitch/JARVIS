"use client";

import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";
import { Calendar, Lightbulb, Mail, Bell, ListTodo, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export function StatusDashboard() {
  const [tasks, setTasks] = useState([
    { id: 1, text: "Revisar logs de seguridad neural", completed: true },
    { id: 2, text: "Sincronizar nodo n8n para domótica", completed: false },
    { id: 3, text: "Actualizar firewalls cuánticos", completed: false },
  ]);

  const [lights, setLights] = useState({ salon: true, oficina: false, exterior: false });

  return (
    <div className="w-full h-full grid grid-cols-12 gap-6 p-2">
      {/* AGENDA DIARIA */}
      <div className="col-span-12 lg:col-span-5 glass-panel p-6 flex flex-col gap-6 neon-border-gradient">
        <div className="flex justify-between items-center border-b border-white/5 pb-4">
          <h3 className="text-xs font-headline tracking-[0.3em] text-primary uppercase flex items-center gap-3">
            <ListTodo className="size-4" /> Agenda Diaria
          </h3>
          <button className="text-primary hover:bg-primary/10 p-1 transition-all"><Plus className="size-4" /></button>
        </div>
        
        <div className="flex-1 space-y-4 overflow-y-auto pr-2 custom-scrollbar">
          {tasks.map(task => (
            <div key={task.id} className="flex items-center gap-4 group p-2 hover:bg-white/5 transition-all">
              <Checkbox 
                checked={task.completed} 
                onCheckedChange={() => setTasks(tasks.map(t => t.id === task.id ? {...t, completed: !t.completed} : t))}
              />
              <span className={cn(
                "text-[11px] font-code uppercase tracking-wider",
                task.completed ? "line-through text-muted-foreground/40" : "text-foreground"
              )}>
                {task.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* CENTRAL DE ENTORNO */}
      <div className="col-span-12 lg:col-span-4 glass-panel p-6 flex flex-col gap-6 neon-border-gradient">
        <h3 className="text-xs font-headline tracking-[0.3em] text-primary uppercase flex items-center gap-3 border-b border-white/5 pb-4">
          <Lightbulb className="size-4" /> Central de Entorno
        </h3>
        
        <div className="grid grid-cols-1 gap-4">
          {Object.entries(lights).map(([key, val]) => (
            <div key={key} className="flex justify-between items-center p-4 bg-white/5 border border-white/5 rounded-sm">
              <span className="text-[10px] font-headline uppercase tracking-widest text-muted-foreground">{key}</span>
              <Switch 
                checked={val} 
                onCheckedChange={() => setLights({...lights, [key]: !val})}
              />
            </div>
          ))}
        </div>
      </div>

      {/* BANDEJA DE ENTRADA CRÍTICA */}
      <div className="col-span-12 lg:col-span-3 space-y-6">
        <div className="glass-panel p-6 flex flex-col gap-4 neon-border-gradient">
          <div className="flex justify-between items-center">
             <Mail className="size-6 text-secondary" />
             <div className="text-3xl font-code text-secondary">08</div>
          </div>
          <div className="text-[10px] font-headline uppercase tracking-widest text-muted-foreground">Comunicaciones Pendientes</div>
        </div>

        <div className="glass-panel p-6 flex flex-col gap-4 neon-border-gradient border-destructive/20">
          <div className="flex justify-between items-center">
             <Bell className="size-6 text-destructive animate-pulse" />
             <div className="text-3xl font-code text-destructive">03</div>
          </div>
          <div className="text-[10px] font-headline uppercase tracking-widest text-destructive">Avisos de Sistema Críticos</div>
        </div>
      </div>
    </div>
  );
}