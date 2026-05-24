"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { COLORS } from "@/lib/data";

const UI_PALETTE = ["#ff1e8c","#00d5ff","#27e85c","#fffa00","#ffffff"];
const getColor = (index: number) => UI_PALETTE[index % UI_PALETTE.length];

interface NavbarProps {
  audioMuted: boolean;
  onToggleAudio: () => void;
  onNavigate: (target: string) => void;
  currentView: string;
}

export default function Navbar({ audioMuted, onToggleAudio, onNavigate, currentView }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { id: "hero", label: "HOME", num: "01" },
    { id: "network", label: "NETWORK", num: "02" },
    { id: "case-study", label: "PROJECTS", num: "03" },
  ];

  return (
    <>
      <motion.nav
        className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-5 md:px-8 py-4 md:py-5"
        style={{
          background: "linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, transparent 100%)",
          backdropFilter: "blur(0px)",
        }}
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Logo */}
        <button
          onClick={() => onNavigate("hero")}
          className="flex items-center gap-2.5 group"
          id="nav-logo"
        >
          <div
            className="w-2 h-2 rounded-full flex-shrink-0"
            style={{
              backgroundColor: COLORS.neonGreen,
              boxShadow: `0 0 8px ${COLORS.neonGreen}, 0 0 16px ${COLORS.neonGreen}`,
              animation: "nodePulse 2s ease infinite",
            }}
          />
          <span
            className="text-xs font-mono font-bold tracking-[0.25em] uppercase group-hover:text-green-400 transition-colors"
            style={{ color: COLORS.white }}
          >
            AWAIS
          </span>
        </button>

        {/* Desktop Nav Links */}
        <div className="hidden md:flex items-center gap-2">
          {navItems.map((item, i) => {
            const isActive = currentView === item.id ||
              (item.id === "case-study" && currentView === "case-study");
            const itemColor = getColor(i);
            return (
              <motion.button
                key={item.id}
                id={`nav-${item.id}`}
                onClick={() => onNavigate(item.id)}
                className="relative px-5 py-2.5 flex items-center gap-3 group rounded-full transition-colors"
                whileHover={{ backgroundColor: "rgba(255,255,255,0.05)" }}
              >
                <span
                  className="text-xs font-mono transition-colors"
                  style={{ color: isActive ? COLORS.white : "rgba(255,255,255,0.4)" }}
                >
                  {item.num}
                </span>
                <span
                  className="text-sm font-mono tracking-[0.15em] uppercase transition-all duration-300 group-hover:text-white"
                  style={{
                    color: isActive ? COLORS.white : "rgba(255,255,255,0.6)",
                    textShadow: isActive ? `0 0 12px rgba(255,255,255,0.5)` : "none",
                  }}
                >
                  {item.label}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="nav-indicator"
                    className="absolute bottom-0 left-4 right-4 h-1 rounded-full"
                    style={{ backgroundColor: itemColor, boxShadow: `0 0 8px ${itemColor}` }}
                  />
                )}
                {/* Tooltip */}
                <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none px-3 py-1 bg-black/90 border rounded text-[0.65rem] font-mono text-white whitespace-nowrap z-50 shadow-lg" style={{ borderColor: itemColor }}>
                  Navigate to {item.label}
                </div>
              </motion.button>
            );
          })}
        </div>

        {/* Right side: Audio + mobile menu */}
        <div className="flex items-center gap-4">
          <motion.button
            id="audio-toggle"
            onClick={onToggleAudio}
            className="group relative flex items-center gap-2 px-4 py-2 rounded-full border transition-all duration-300"
            style={{
              borderColor: audioMuted ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.6)",
              color: audioMuted ? "rgba(255,255,255,0.5)" : COLORS.white,
              fontSize: "0.7rem",
              fontFamily: "monospace",
              letterSpacing: "0.1em",
              backgroundColor: audioMuted ? "transparent" : "rgba(255,255,255,0.1)",
            }}
            whileHover={{ borderColor: getColor(3), scale: 1.05 }}
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0 transition-colors"
              style={{
                backgroundColor: audioMuted ? "#444" : getColor(3),
                boxShadow: audioMuted ? "none" : `0 0 8px ${getColor(3)}`,
              }}
            />
            <span className="hidden sm:inline">{audioMuted ? "AUDIO OFF" : "AUDIO ON"}</span>
            <span className="sm:hidden">{audioMuted ? "OFF" : "ON"}</span>
            
            {/* Tooltip */}
            <div className="absolute -bottom-10 right-0 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none px-3 py-1 bg-black/90 border rounded text-[0.65rem] font-mono text-white whitespace-nowrap z-50 shadow-lg" style={{ borderColor: getColor(3) }}>
              Toggle ambient sound
            </div>
          </motion.button>

          {/* Mobile menu toggle */}
          <button
            className="md:hidden flex flex-col gap-1 p-1"
            onClick={() => setMobileOpen(!mobileOpen)}
            style={{ color: COLORS.gray }}
          >
            <span className="block w-4 h-px" style={{ backgroundColor: mobileOpen ? COLORS.neonGreen : COLORS.gray }} />
            <span className="block w-3 h-px" style={{ backgroundColor: mobileOpen ? COLORS.neonGreen : COLORS.gray }} />
            <span className="block w-4 h-px" style={{ backgroundColor: mobileOpen ? COLORS.neonGreen : COLORS.gray }} />
          </button>
        </div>
      </motion.nav>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-14 left-0 right-0 z-30 px-5 py-4 flex flex-col gap-2"
            style={{ backgroundColor: "rgba(0,0,0,0.95)", borderBottom: "1px solid rgba(0,255,65,0.1)" }}
          >
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { onNavigate(item.id); setMobileOpen(false); }}
                className="flex items-center gap-3 py-2.5 text-left"
              >
                <span className="text-[0.55rem] font-mono" style={{ color: "rgba(0,255,65,0.4)" }}>{item.num}</span>
                <span className="text-xs font-mono tracking-[0.15em] uppercase" style={{ color: currentView === item.id ? COLORS.neonGreen : COLORS.gray }}>
                  {item.label}
                </span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
