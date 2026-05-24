"use client";

import React, { useRef, useEffect, useState } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import ConstellationScene from "./ConstellationScene";
import Starfield from "./Starfield";
import { COLORS, NODES } from "@/lib/data";
import type { NodeId } from "@/lib/data";

gsap.registerPlugin(ScrollTrigger);

interface NetworkSectionProps {
  onSelectNode: (id: NodeId) => void;
}

export default function NetworkSection({ onSelectNode }: NetworkSectionProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredNode, setHoveredNode] = useState<NodeId | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".network-eyebrow", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%", toggleActions: "play none none reverse" },
        opacity: 0, y: 30, filter: "blur(8px)", duration: 0.8, ease: "power3.out",
      });
      gsap.from(".network-title", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 75%", toggleActions: "play none none reverse" },
        opacity: 0, y: 40, filter: "blur(12px)", duration: 1.0, ease: "power3.out", delay: 0.15,
      });
      gsap.from(".network-sub", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 70%", toggleActions: "play none none reverse" },
        opacity: 0, y: 20, duration: 0.8, ease: "power3.out", delay: 0.3,
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  const nodeDescriptions: Record<NodeId, { index: string; short: string }> = {
    DIAGNOSIS: { index: "01", short: "Problem Analysis" },
    SYSTEM: { index: "02", short: "Architecture" },
    OUTCOME: { index: "03", short: "Results & Impact" },
    CONSOLE: { index: "04", short: "Dev Tools" },
    DISCOVERY: { index: "05", short: "Research" },
  };

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen flex flex-col items-center justify-center overflow-hidden py-20"
      style={{ backgroundColor: COLORS.black }}
    >
      {/* Starfield */}
      <div className="absolute inset-0 opacity-25">
        <Starfield count={150} speed={0.15} />
      </div>

      {/* Three.js Constellation */}
      <div className="absolute inset-0">
        <ConstellationScene onSelectNode={onSelectNode} />
      </div>

      {/* Top label */}
      <div className="absolute top-8 left-0 right-0 flex justify-center pointer-events-none">
        <p
          className="network-eyebrow text-[0.6rem] font-mono tracking-[0.5em] uppercase"
          style={{ color: "rgba(0,255,65,0.5)" }}
        >
          02 / Network Topology
        </p>
      </div>

      {/* Overlay Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-4 pointer-events-none">
        <h2
          className="network-title font-bold tracking-[0.1em] uppercase"
          style={{
            fontSize: "clamp(2rem, 6vw, 4rem)",
            color: COLORS.white,
            textShadow: `0 0 20px rgba(0,255,65,0.25)`,
            fontFamily: "'Space Mono', monospace",
          }}
        >
          The AWAIS Unit
        </h2>
        <p
          className="network-sub mt-4 font-mono tracking-[0.12em] max-w-sm"
          style={{
            fontSize: "clamp(0.65rem, 2vw, 0.8rem)",
            color: "rgba(136,136,136,0.7)",
          }}
        >
          Select a node to deep-dive into the portfolio
        </p>

        {/* Pulsing hint */}
        <motion.div
          className="mt-6 flex items-center gap-2"
          animate={{ opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 2.5, repeat: Infinity }}
        >
          <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: COLORS.neonGreen, boxShadow: `0 0 6px ${COLORS.neonGreen}` }} />
          <span className="text-[0.55rem] font-mono tracking-[0.25em] uppercase" style={{ color: "rgba(0,255,65,0.5)" }}>
            5 nodes active
          </span>
        </motion.div>
      </div>

      {/* Node Labels (HTML overlay) */}
      <div className="absolute inset-0 z-20 pointer-events-none">
        {NODES.map((node) => {
          const angle = node.angle;
          const radius = 33;
          const x = 50 + Math.cos(angle) * radius;
          const y = 50 + Math.sin(angle) * radius;
          const isHovered = hoveredNode === node.id;
          const info = nodeDescriptions[node.id];

          return (
            <motion.div
              key={node.id}
              className="absolute pointer-events-auto cursor-pointer"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                transform: "translate(-50%, -50%)",
              }}
              onMouseEnter={() => setHoveredNode(node.id)}
              onMouseLeave={() => setHoveredNode(null)}
              onClick={() => onSelectNode(node.id)}
              whileHover={{ scale: 1.08 }}
            >
              <div className="flex flex-col items-center gap-1 group">
                {/* Number */}
                <span
                  className="text-[0.5rem] font-mono transition-all duration-300"
                  style={{
                    color: isHovered ? "rgba(0,255,65,0.6)" : "rgba(136,136,136,0.3)",
                  }}
                >
                  {info.index}
                </span>
                {/* Label */}
                <span
                  className="text-[0.65rem] sm:text-[0.7rem] font-mono font-bold tracking-[0.15em] uppercase transition-all duration-300"
                  style={{
                    color: isHovered ? COLORS.neonGreen : COLORS.white,
                    textShadow: isHovered ? `0 0 12px ${COLORS.neonGreen}` : "none",
                  }}
                >
                  {node.label}
                </span>
                {/* Description — show on hover */}
                <motion.span
                  initial={false}
                  animate={{ opacity: isHovered ? 1 : 0, y: isHovered ? 0 : -4 }}
                  transition={{ duration: 0.2 }}
                  className="text-[0.5rem] font-mono tracking-[0.1em] text-center"
                  style={{ color: "rgba(136,136,136,0.7)", maxWidth: "90px" }}
                >
                  {info.short}
                </motion.span>

                {/* Hover line indicator */}
                <motion.div
                  initial={false}
                  animate={{ scaleX: isHovered ? 1 : 0, opacity: isHovered ? 1 : 0 }}
                  transition={{ duration: 0.2 }}
                  className="h-px w-8"
                  style={{ backgroundColor: COLORS.neonGreen, boxShadow: `0 0 4px ${COLORS.neonGreen}`, originX: "center" }}
                />
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Bottom hint */}
      <div className="absolute bottom-8 left-0 right-0 flex justify-center pointer-events-none">
        <p className="text-[0.55rem] font-mono tracking-[0.3em] uppercase" style={{ color: "rgba(136,136,136,0.25)" }}>
          Click a node to explore
        </p>
      </div>
    </section>
  );
}
