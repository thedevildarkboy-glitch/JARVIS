"use client";

import { useState, useEffect, useRef } from "react";

export function useTelemetry() {
  const [battery, setBattery] = useState<number | null>(null);
  const [ping, setPing] = useState(0);
  const [fps, setFps] = useState(60);
  const frameCount = useRef(0);
  const lastTime = useRef(performance.now());

  useEffect(() => {
    // Battery Telemetry
    if ('getBattery' in navigator) {
      (navigator as any).getBattery().then((bat: any) => {
        setBattery(bat.level);
        bat.onlevelchange = () => setBattery(bat.level);
      });
    }

    // Ping Telemetry
    const checkPing = async () => {
      const start = performance.now();
      try {
        await fetch('/api/hello', { cache: 'no-store' }).catch(() => {});
        setPing(Math.round(performance.now() - start));
      } catch {
        setPing(0);
      }
    };
    const pingInterval = setInterval(checkPing, 5000);
    checkPing();

    // FPS Telemetry
    const calcFps = (time: number) => {
      frameCount.current++;
      if (time > lastTime.current + 1000) {
        setFps(Math.round((frameCount.current * 1000) / (time - lastTime.current)));
        frameCount.current = 0;
        lastTime.current = time;
      }
      requestAnimationFrame(calcFps);
    };
    const fpsId = requestAnimationFrame(calcFps);

    return () => {
      clearInterval(pingInterval);
      cancelAnimationFrame(fpsId);
    };
  }, []);

  return { battery, ping, fps };
}
