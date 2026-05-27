"use client";

import React from "react";
import { Shield, Activity, Cpu, Database, Network } from "lucide-react";
import { MetricBar } from "./MetricBar";

export function StatusDashboard({ metrics }: { metrics: any }) {
  return (
    <div className="grid grid-cols-2 gap-6 w-full h-full p-6">
      <div className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-xs font-headline tracking-[0.2em] text-primary uppercase flex items-center gap-2">
            <Activity className="size-3" /> System Vitals
          </h3>
          <MetricBar label="Processor Load" value={metrics.cpu} />
          <MetricBar label="Memory Allocation" value={metrics.ram} colorClass="bg-secondary" />
          <MetricBar label="Bandwidth Flux" value={metrics.net} />
        </div>

        <div className="p-4 border border-primary/10 bg-primary/5 rounded-sm">
          <div className="flex items-center justify-between mb-4">
            <span className="text-[10px] uppercase tracking-widest text-muted-foreground">Encryption Status</span>
            <span className="text-[10px] text-secondary font-bold">AES-512 ACTIVE</span>
          </div>
          <div className="grid grid-cols-8 gap-1">
            {Array.from({ length: 32 }).map((_, i) => (
              <div
                key={i}
                className={`h-4 rounded-[1px] ${Math.random() > 0.2 ? 'bg-primary/30' : 'bg-primary/10 animate-pulse'}`}
              />
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-rows-2 gap-4">
        <div className="border border-primary/10 p-4 rounded-sm bg-card/40">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
            <Network className="size-3 text-secondary" /> Node Connectivity
          </h4>
          <div className="space-y-2">
            {[
              { label: 'Primary Core', status: 'Online', latency: '4ms' },
              { label: 'Neural Relay', status: 'Online', latency: '12ms' },
              { label: 'Cloud Gateway', status: 'Standby', latency: '---' },
            ].map((node, idx) => (
              <div key={idx} className="flex justify-between items-center text-[11px] font-code border-b border-white/5 pb-1">
                <span>{node.label}</span>
                <span className="text-secondary opacity-80">{node.status}</span>
                <span className="text-muted-foreground">{node.latency}</span>
              </div>
            ))}
          </div>
        </div>
        <div className="border border-primary/10 p-4 rounded-sm bg-card/40 relative overflow-hidden">
          <h4 className="text-[10px] uppercase tracking-widest text-muted-foreground mb-3 flex items-center gap-2">
            <Shield className="size-3 text-destructive" /> Threat Matrix
          </h4>
          <div className="absolute inset-x-0 bottom-0 h-1/2 flex items-end justify-center px-4 pb-4">
             <div className="w-full flex justify-between gap-1 h-full items-end">
               {Array.from({length: 24}).map((_, i) => (
                 <div key={i} className="flex-1 bg-destructive/20 border-t border-destructive/50" style={{ height: `${Math.random()*100}%` }} />
               ))}
             </div>
          </div>
          <p className="text-[10px] text-muted-foreground relative z-10">NO ACTIVE THREATS DETECTED</p>
        </div>
      </div>
    </div>
  );
}