"use client";

import React, { useEffect, useRef } from "react";

interface TerrainWaveProps {
  className?: string;
}

export default function TerrainWave({ className = "" }: TerrainWaveProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let animationId: number;

    const resize = () => {
      const parent = canvas.parentElement;
      if (parent) {
        canvas.width = parent.clientWidth;
        canvas.height = parent.clientHeight;
      }
    };
    resize();
    window.addEventListener("resize", resize);

    let time = 0;

    const animate = () => {
      time += 0.006;

      // Very dark fade for trails
      ctx.fillStyle = "rgba(0, 0, 0, 0.15)";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      const w = canvas.width;
      const h = canvas.height;

      // Draw grid lines (perspective effect)
      const gridLines = 12;
      for (let g = 0; g < gridLines; g++) {
        const progress = g / (gridLines - 1);
        const yBase = h * 0.4 + progress * h * 0.6;
        const alpha = 0.05 + progress * 0.12;

        // Horizontal grid line with wave deformation
        ctx.beginPath();
        for (let x = 0; x <= w; x += 3) {
          const waveY = yBase
            + Math.sin(x * 0.008 + time + g * 0.3) * (20 + g * 8)
            + Math.sin(x * 0.015 - time * 1.2 + g * 0.5) * (10 + g * 4);
          if (x === 0) ctx.moveTo(x, waveY);
          else ctx.lineTo(x, waveY);
        }
        ctx.strokeStyle = `rgba(0, 255, 65, ${alpha})`;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Vertical perspective lines
      const vLines = 10;
      for (let v = 0; v <= vLines; v++) {
        const xBase = (v / vLines) * w;
        ctx.beginPath();
        ctx.moveTo(xBase, 0);

        for (let y = 0; y <= h; y += 4) {
          const progress = y / h;
          const spread = progress * (w * 0.6);
          const xOff = Math.sin(y * 0.01 + time) * 3 * progress;
          ctx.lineTo(xBase + xOff, y);
        }

        const lineAlpha = Math.abs(v - vLines / 2) / vLines * 0.08;
        ctx.strokeStyle = `rgba(0, 255, 65, ${lineAlpha})`;
        ctx.lineWidth = 0.5;
        ctx.stroke();
      }

      // Wave layers (filled)
      for (let layer = 0; layer < 5; layer++) {
        ctx.beginPath();
        const baseY = h * 0.55 + layer * 28;
        const amplitude = 35 + layer * 12;
        const frequency = 0.004 + layer * 0.0008;
        const layerSpeed = time * (0.8 + layer * 0.25);

        for (let x = 0; x <= w; x += 2) {
          const y =
            baseY
            + Math.sin(x * frequency + layerSpeed) * amplitude
            + Math.sin(x * frequency * 2.2 + layerSpeed * 1.4) * (amplitude * 0.45)
            + Math.sin(x * frequency * 0.5 + layerSpeed * 0.7) * (amplitude * 0.25);
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }

        ctx.lineTo(w, h);
        ctx.lineTo(0, h);
        ctx.closePath();

        const fillAlpha = 0.12 - layer * 0.02;
        ctx.fillStyle = `rgba(0, 255, 65, ${fillAlpha})`;
        ctx.fill();

        ctx.strokeStyle = `rgba(0, 255, 65, ${0.25 - layer * 0.04})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Glowing particles on wave peaks
      for (let i = 0; i < 60; i++) {
        const px = ((Math.sin(time * 0.4 + i * 1.8) * 0.5 + 0.5) * w);
        const layerI = i % 5;
        const baseY = h * 0.55 + layerI * 28;
        const py = baseY
          + Math.sin(px * (0.004 + layerI * 0.0008) + time * (0.8 + layerI * 0.25)) * (35 + layerI * 12);

        const pAlpha = 0.4 + Math.sin(time * 1.5 + i) * 0.3;
        const pSize = 1 + Math.random() * 0.8;

        ctx.beginPath();
        ctx.arc(px, py, pSize, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(0, 255, 65, ${pAlpha})`;
        ctx.shadowColor = "rgba(0, 255, 65, 0.8)";
        ctx.shadowBlur = 6;
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      animationId = requestAnimationFrame(animate);
    };
    animationId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`absolute inset-0 w-full h-full pointer-events-none ${className}`}
    />
  );
}
