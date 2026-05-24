"use client";

import React, { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Canvas } from "@react-three/fiber";
import gsap from "gsap";
import VortexScene from "./VortexScene";
import { COLORS, RESUME } from "@/lib/data";

interface HeroSectionProps {
  onExplore: () => void;
  mouseRef: React.RefObject<{ x: number; y: number }>;
  zoomPhase: string;
}

export default function HeroSection({ onExplore, mouseRef, zoomPhase }: HeroSectionProps) {
  const titleRef = useRef<HTMLHeadingElement>(null);
  const subtitleRef = useRef<HTMLParagraphElement>(null);
  const ctaRef = useRef<HTMLButtonElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const [time, setTime] = useState("");

  // Live clock for HUD
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false,
        })
      );
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const tl = gsap.timeline({ delay: 0.3 });
    tl.fromTo(
      hudRef.current,
      { opacity: 0 },
      { opacity: 1, duration: 1.5, ease: "power2.out" }
    ).fromTo(
      titleRef.current,
      { opacity: 0, y: 40, filter: "blur(20px)" },
      { opacity: 1, y: 0, filter: "blur(0px)", duration: 1.4, ease: "power3.out" },
      "-=1.0"
    )
      .fromTo(
        subtitleRef.current,
        { opacity: 0, y: 20, filter: "blur(8px)" },
        { opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.out" },
        "-=0.7"
      )
      .fromTo(
        ctaRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" },
        "-=0.4"
      );
    return () => { tl.kill(); };
  }, []);

  return (
    <section className="relative w-full h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Background Image behind the Canvas */}
      <div 
        className="absolute inset-0 pointer-events-none select-none"
        style={{
          backgroundImage: "url('/Dark Galaxy Wallpaper 4K Trick.jpg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          opacity: 0.45,
          zIndex: 0,
        }}
      />

      {/* Three.js Canvas Background */}
      <div className="absolute inset-0 z-10">
        <Canvas
          camera={{ position: [0, 3, 5], fov: 58 }}
          gl={{ antialias: true, alpha: true }}
          dpr={[1, 2]}
        >
          <VortexScene mouseRef={mouseRef} zoomPhase={zoomPhase} />
        </Canvas>
      </div>

      {/* HUD overlay */}
      <div ref={hudRef} className="absolute inset-0 pointer-events-none opacity-0">
        {/* HUD corners */}
        <div className="absolute top-20 left-4 md:left-8 flex flex-col gap-1">
          <p className="text-[0.55rem] font-mono tracking-[0.2em] uppercase" style={{ color: "rgba(0,229,255,0.35)" }}>
            COORD // 12°58′N 77°37′E
          </p>
          <p className="text-[0.55rem] font-mono tracking-[0.2em] uppercase" style={{ color: "rgba(0,229,255,0.25)" }}>
            STATUS // ACTIVE
          </p>
        </div>
        <div className="absolute top-20 right-4 md:right-8 flex flex-col items-end gap-1">
          <p className="text-[0.55rem] font-mono tracking-[0.2em] tabular-nums" style={{ color: "rgba(0,229,255,0.35)" }}>
            {time}
          </p>
          <p className="text-[0.55rem] font-mono tracking-[0.2em] uppercase" style={{ color: "rgba(0,229,255,0.25)" }}>
            AWAIS / SYS
          </p>
        </div>

        {/* Bottom-left info */}
        <div className="absolute bottom-16 left-4 md:left-8 flex flex-col gap-1">
          <p className="text-[0.55rem] font-mono tracking-[0.2em] uppercase" style={{ color: "rgba(0,229,255,0.3)" }}>
            BLR // KA // INDIA
          </p>
          <p className="text-[0.55rem] font-mono tracking-[0.2em]" style={{ color: "rgba(0,229,255,0.2)" }}>
            {RESUME.email}
          </p>
        </div>

        {/* Bottom-right info */}
        <div className="absolute bottom-16 right-4 md:right-8 flex flex-col items-end gap-1">
          <p className="text-[0.55rem] font-mono tracking-[0.2em] uppercase" style={{ color: "rgba(0,229,255,0.3)" }}>
            CREATIVE DEV // v2.0
          </p>
          <p className="text-[0.55rem] font-mono tracking-[0.2em]" style={{ color: "rgba(0,229,255,0.2)" }}>
            AWAIS-17 // GH
          </p>
        </div>

        {/* Horizontal grid lines */}
        <div className="absolute top-1/2 left-0 right-0 h-px" style={{ background: "linear-gradient(to right, transparent, rgba(0,229,255,0.06) 20%, rgba(0,229,255,0.06) 80%, transparent)" }} />
        <div className="absolute top-1/2 left-1/2 w-px h-16 -translate-y-1/2 -translate-x-1/2" style={{ background: "linear-gradient(to bottom, transparent, rgba(0,229,255,0.08), transparent)" }} />
      </div>

      {/* Content Overlay */}
      <div className="relative z-10 flex flex-col items-center text-center px-4">
        {/* Eyebrow */}
        <motion.p
          initial={{ opacity: 0, letterSpacing: "0.5em" }}
          animate={{ opacity: 1, letterSpacing: "0.35em" }}
          transition={{ delay: 0.8, duration: 1.2 }}
          className="mb-4 text-[0.6rem] font-mono uppercase"
          style={{ color: "rgba(0,229,255,0.7)" }}
        >
          System Operator // Creative Developer
        </motion.p>

        <h1
          ref={titleRef}
          className="font-bold tracking-[0.15em] uppercase opacity-0 select-none"
          data-text="AWAIS"
          style={{
            fontSize: "clamp(4rem, 15vw, 10rem)",
            color: COLORS.white,
            textShadow: `0 0 30px rgba(0,229,255,0.7), 0 0 60px rgba(255,121,0,0.35), 0 0 120px rgba(255,255,255,0.15)`,
            fontFamily: "'Space Mono', 'Courier New', monospace",
            lineHeight: 1,
          }}
        >
          AWAIS
        </h1>

        <p
          ref={subtitleRef}
          className="mt-4 md:mt-6 font-mono tracking-[0.15em] uppercase max-w-lg opacity-0 px-4"
          style={{
            fontSize: "clamp(0.65rem, 2vw, 0.85rem)",
            color: "rgba(136,136,136,0.9)",
            lineHeight: 2,
          }}
        >
          Designing the controls made for a better tomorrow
        </p>

        {/* Name */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 1 }}
          className="mt-2 font-mono tracking-[0.1em]"
          style={{ fontSize: "0.7rem", color: "rgba(255,255,255,0.25)" }}
        >
          Mohammed Awais Hussain A
        </motion.p>

        <motion.button
          ref={ctaRef as any}
          onClick={onExplore}
          id="explore-button"
          className="mt-10 md:mt-14 px-7 py-3.5 md:px-9 md:py-4 rounded-full border font-mono uppercase transition-all duration-500 opacity-0 group relative overflow-hidden"
          style={{
            borderColor: "rgba(255,121,0,0.5)",
            color: "#00e5ff",
            backgroundColor: "rgba(255,121,0,0.04)",
            fontSize: "0.65rem",
            letterSpacing: "0.25em",
            boxShadow: `0 0 20px rgba(0,229,255,0.08), inset 0 0 20px rgba(0,229,255,0.04)`,
          }}
          whileHover={{
            scale: 1.04,
            boxShadow: `0 0 30px rgba(0,229,255,0.25), inset 0 0 30px rgba(0,229,255,0.08)`,
            borderColor: "rgba(255,121,0,0.9)",
          }}
          whileTap={{ scale: 0.97 }}
        >
          <span className="relative z-10 group-hover:tracking-[0.3em] transition-all duration-500">
            Explore System ↓
          </span>
        </motion.button>
      </div>

      {/* Scroll indicator */}
      <motion.div
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        animate={{ y: [0, 8, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: "easeInOut" }}
      >
        <span
          className="font-mono tracking-[0.35em] uppercase"
          style={{ fontSize: "0.55rem", color: "rgba(136,136,136,0.5)" }}
        >
          Scroll to enter
        </span>
        <div
          className="w-px h-8 md:h-10"
          style={{
            background: `linear-gradient(to bottom, #00e5ff, transparent)`,
          }}
        />
      </motion.div>
    </section>
  );
}
