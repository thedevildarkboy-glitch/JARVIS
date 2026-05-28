
"use client";

import React, { useEffect, useRef } from 'react';

interface VisualizerProps {
  audioElement: HTMLAudioElement | null;
  themeColor?: string;
  isActive: boolean;
}

export function VoiceVisualizerCore({ 
  audioElement, 
  themeColor = 'rgba(168, 85, 247, 0.85)', // Usando el color primary del tema por defecto
  isActive
}: VisualizerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animationRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);

  useEffect(() => {
    if (!audioElement || !canvasRef.current) return;

    // 1. Inicializar el contexto de audio de forma segura
    if (!audioContextRef.current) {
      const AudioContextClass = (window as any).AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
      analyserRef.current = audioContextRef.current.createAnalyser();
      analyserRef.current.fftSize = 256; 
      
      try {
        sourceRef.current = audioContextRef.current.createMediaElementSource(audioElement);
        sourceRef.current.connect(analyserRef.current);
        analyserRef.current.connect(audioContextRef.current.destination);
      } catch (e) {
        console.warn("Audio source already connected or failed to connect");
      }
    }

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const analyser = analyserRef.current!;
    const bufferLength = analyser.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const dibujarOndaFluidica = () => {
      animationRef.current = requestAnimationFrame(dibujarOndaFluidica);
      analyser.getByteFrequencyData(dataArray);

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      const centerX = canvas.width / 2;
      const centerY = canvas.height / 2;
      
      let sumaFrecuencias = 0;
      for (let i = 0; i < bufferLength; i++) {
        sumaFrecuencias += dataArray[i];
      }
      const volumenPromedio = sumaFrecuencias / bufferLength;
      
      // Radio base que pulsa con el volumen
      const radioBase = isActive ? 30 + (volumenPromedio * 0.2) : 25;

      // Dibujar resplandor exterior
      const gradient = ctx.createRadialGradient(centerX, centerY, 0, centerX, centerY, radioBase * 2);
      gradient.addColorStop(0, themeColor.replace('0.85', '0.2'));
      gradient.addColorStop(1, 'transparent');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radioBase * 2, 0, Math.PI * 2);
      ctx.fill();

      // Dibujar ondas de frecuencia
      ctx.beginPath();
      for (let i = 0; i < bufferLength; i++) {
        const valorFrecuencia = dataArray[i];
        const angulo = (i / bufferLength) * Math.PI * 2;
        
        const desplazamiento = isActive ? (valorFrecuencia / 255) * 30 : 2;
        const x = centerX + Math.cos(angulo) * (radioBase + desplazamiento);
        const y = centerY + Math.sin(angulo) * (radioBase + desplazamiento);

        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();

      ctx.strokeStyle = themeColor;
      ctx.lineWidth = 2;
      ctx.shadowBlur = isActive ? 15 : 5;
      ctx.shadowColor = themeColor;
      ctx.stroke();

      // Núcleo central
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.arc(centerX, centerY, radioBase * 0.6, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.1)';
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
      ctx.stroke();
    };

    dibujarOndaFluidica();

    return () => {
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, [audioElement, themeColor, isActive]);

  return (
    <div className="flex items-center justify-center p-2 backdrop-blur-md bg-white/5 rounded-full border border-white/10 shadow-2xl overflow-hidden" style={{ width: '120px', height: '120px' }}>
      <canvas 
        ref={canvasRef} 
        width={110} 
        height={110} 
        className="w-full h-full transition-all duration-500"
      />
    </div>
  );
}
