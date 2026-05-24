"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import gsap from "gsap";
import { COLORS } from "@/lib/data";
// Galaxy palette colors for loading particles (approximate hex strings)
const LOADING_PALETTE = [
  "#ff1e8c", // pink
  "#e018a5", // magenta
  "#842db5", // purple
  "#00d5ff", // cyan
  "#3399ff", // blue
  "#102060", // dark blue
  "#27e85c", // green
  "#ffffff", // white
];

interface LoadingScreenProps {
  onComplete: () => void;
}

const BOOT_MESSAGES = [
  "INITIALIZING AWAIS CORE...",
  "LOADING PARTICLE SYSTEMS...",
  "CALIBRATING VORTEX ENGINE...",
  "ESTABLISHING NEURAL NETWORK...",
  "MOUNTING CONSTELLATION GRID...",
  "ALL SYSTEMS OPERATIONAL",
];

export default function LoadingScreen({ onComplete }: LoadingScreenProps) {
  const [progress, setProgress] = useState(0);
  const [currentMsg, setCurrentMsg] = useState(0);
  const [chars, setChars] = useState<string[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const AWAIS = "AWAIS";

  // Particle canvas background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: { x: number; y: number; vx: number; vy: number; alpha: number; size: number }[] = [];
    for (let i = 0; i < 80; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.3,
        vy: (Math.random() - 0.5) * 0.3,
        alpha: Math.random() * 0.5 + 0.1,
        size: Math.random() * 1.5 + 0.5,
      });
    }

    let animId: number;
    const draw = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      particles.forEach((p) => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = canvas.width;
        if (p.x > canvas.width) p.x = 0;
        if (p.y < 0) p.y = canvas.height;
        if (p.y > canvas.height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        const color = LOADING_PALETTE[Math.floor(Math.random() * LOADING_PALETTE.length)];
        ctx.fillStyle = `${color}${Math.floor(p.alpha * 255).toString(16).padStart(2, '0')}`; // add alpha channel
        ctx.fill();
      });
      animId = requestAnimationFrame(draw);
        // Use additive blending for bright particle effect
        ctx.globalCompositeOperation = "lighter";
    };
    draw();
    return () => cancelAnimationFrame(animId);
  }, []);

  // Progress counter
  useEffect(() => {
    const duration = 3000;
    const startTime = Date.now();

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min(100, Math.floor((elapsed / duration) * 100));
      setProgress(pct);

      const msgIndex = Math.floor((pct / 100) * BOOT_MESSAGES.length);
      setCurrentMsg(Math.min(msgIndex, BOOT_MESSAGES.length - 1));

      if (pct >= 100) {
        // Exit animation
        gsap.to(containerRef.current, {
          opacity: 0,
          scale: 1.08,
          duration: 1.0,
          ease: "power2.inOut",
          onComplete,
        });
      } else {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  }, [onComplete]);

  // Character-by-character AWAIS reveal
  useEffect(() => {
    let i = 0;
    const interval = setInterval(() => {
      if (i < AWAIS.length) {
        setChars((prev) => [...prev, AWAIS[i]]);
        i++;
      } else {
        clearInterval(interval);
      }
    }, 160);
    return () => clearInterval(interval);
  }, []);

  const circumference = 2 * Math.PI * 45;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <div
      ref={containerRef}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden"
      style={{ backgroundColor: COLORS.black }}
    >
      {/* Particle canvas */}
      <canvas ref={canvasRef} className="absolute inset-0 opacity-20 pointer-events-none" />

      {/* HUD corners */}
      <div className="absolute inset-4 pointer-events-none">
        <div className="hud-corner hud-corner-tl" />
        <div className="hud-corner hud-corner-tr" />
        <div className="hud-corner hud-corner-bl" />
        <div className="hud-corner hud-corner-br" />
      </div>

      {/* Top label */}
      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="absolute top-8 left-1/2 -translate-x-1/2 text-[0.6rem] font-mono tracking-[0.5em] uppercase"
        style={{ color: "rgba(0,255,65,0.4)" }}
      >
        AWAIS / SYSTEM BOOT
      </motion.p>

      {/* Main center content */}
      <div className="relative flex flex-col items-center gap-10">
        {/* AWAIS letter reveal */}
        <div className="flex items-center gap-1 md:gap-2">
          {AWAIS.split("").map((letter, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: -20, filter: "blur(8px)" }}
              animate={
                i < chars.length
                  ? { opacity: 1, y: 0, filter: "blur(0px)" }
                  : { opacity: 0, y: -20, filter: "blur(8px)" }
              }
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="text-5xl md:text-7xl font-bold tracking-[0.15em]"
              style={{
                borderColor: "rgba(255,30,140,0.4)",
                color: "#ff1e8c",
                backgroundColor: "rgba(255,30,140,0.05)",
                fontSize: "0.65rem",
                letterSpacing: "0.25em",
                boxShadow: `0 0 20px rgba(255,30,140,0.6), inset 0 0 20px rgba(255,30,140,0.3), 0 0 60px rgba(255,255,255,0.3)`,
                fontFamily: "'Space Mono', monospace",
              }}
            >
              {letter}
            </motion.span>
          ))}
          {chars.length < AWAIS.length && (
            <span
              className="text-5xl md:text-7xl font-bold"
              style={{ color: COLORS.neonGreen, opacity: 0.7 }}
            >
              _
            </span>
          )}
        </div>

        {/* Progress ring */}
        <div className="relative w-28 h-28 md:w-32 md:h-32">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            {/* Background ring */}
            <circle cx="50" cy="50" r="45" fill="none" stroke="rgba(0,255,65,0.08)" strokeWidth="1.5" />
            {/* Progress arc */}
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke={COLORS.neonGreen}
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={offset}
              style={{
                filter: `drop-shadow(0 0 6px ${COLORS.neonGreen}) drop-shadow(0 0 12px ${COLORS.neonGreen})`,
                transition: "stroke-dashoffset 0.05s linear",
              }}
            />
            {/* Inner tick marks */}
            {[...Array(12)].map((_, i) => {
              const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
              const x1 = (50 + Math.cos(a) * 38).toFixed(3);
              const y1 = (50 + Math.sin(a) * 38).toFixed(3);
              const x2 = (50 + Math.cos(a) * 42).toFixed(3);
              const y2 = (50 + Math.sin(a) * 42).toFixed(3);
              return (
                <line
                  key={i}
                  x1={x1} y1={y1} x2={x2} y2={y2}
                  stroke="rgba(0,255,65,0.2)"
                  strokeWidth="1"
                />
              );
            })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <span
              className="text-xl md:text-2xl font-mono font-bold"
              style={{
                color: COLORS.neonGreen,
                textShadow: `0 0 10px ${COLORS.neonGreen}`,
              }}
            >
              {String(progress).padStart(3, "0")}
            </span>
            <span className="text-[0.5rem] font-mono tracking-[0.3em]" style={{ color: "rgba(0,255,65,0.4)" }}>
              %
            </span>
          </div>
        </div>

        {/* Boot messages */}
        <div className="flex flex-col items-center gap-1 min-h-[48px]">
          <AnimatePresence mode="wait">
            <motion.p
              key={currentMsg}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.3 }}
              className="text-[0.6rem] md:text-[0.65rem] font-mono tracking-[0.25em] uppercase"
              style={{ color: "rgba(0,255,65,0.6)" }}
            >
              {BOOT_MESSAGES[currentMsg]}
            </motion.p>
          </AnimatePresence>
          <div className="flex items-center gap-2 mt-1">
            {BOOT_MESSAGES.map((_, i) => (
              <div
                key={i}
                className="w-1 h-1 rounded-full"
                style={{
                  backgroundColor: i <= currentMsg ? COLORS.neonGreen : "rgba(0,255,65,0.15)",
                  boxShadow: i <= currentMsg ? `0 0 4px ${COLORS.neonGreen}` : "none",
                }}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Bottom status bar */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
        className="absolute bottom-8 left-8 right-8 flex justify-between items-center"
      >
        <p className="text-[0.55rem] font-mono tracking-[0.25em] uppercase" style={{ color: "rgba(0,255,65,0.25)" }}>
          AWAIS / v2.0.26
        </p>
        <p className="text-[0.55rem] font-mono tracking-[0.25em] uppercase" style={{ color: "rgba(0,255,65,0.25)" }}>
          MDAWAIS // BLR
        </p>
      </motion.div>
    </div>
  );
}
