"use client";

import React, { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import TerrainWave from "./TerrainWave";
import { COLORS, RESUME, NODES } from "@/lib/data";
import type { NodeId } from "@/lib/data";

interface CaseStudySectionProps {
  nodeId: NodeId;
  onBack: () => void;
}

export default function CaseStudySection({ nodeId, onBack }: CaseStudySectionProps) {
  const sectionRef = useRef<HTMLElement>(null);

  const caseStudies: Record<NodeId, {
    tag: string;
    title: string;
    body: string;
    secondary: string;
    details: { name: string; desc: string; tech?: readonly string[] };
  }> = {
    DIAGNOSIS: {
      tag: "01 / CALIBRATION",
      title: "Two weeks in the control room",
      body: "Simulated operational data during intense test phases—tracking what worked, optimizing user layouts, and testing visual ergonomics across the new Awais framework. This case study explores the iterative design process behind responsive, data-driven interfaces.",
      secondary: "Three views. One console. On the clock.",
      details: {
        name: "CareAI — Health Companion",
        desc: RESUME.projects[1].desc,
        tech: RESUME.projects[1].tech,
      },
    },
    SYSTEM: {
      tag: "02 / ARCHITECTURE",
      title: "Building the neural backbone",
      body: "Engineered a scalable system architecture capable of handling real-time data streams across multiple reactor cells. Implemented fault-tolerant protocols and redundant data pathways for maximum uptime and reliability.",
      secondary: "Live across fourteen reactor cells.",
      details: {
        name: "PreserveX Internship",
        desc: "Web development projects for a broker company. Building and maintaining web-based applications with modern tech stack.",
        tech: ["React", "Node.js", "TypeScript", "PostgreSQL"],
      },
    },
    OUTCOME: {
      tag: "03 / VALIDATION",
      title: "Results from the field",
      body: "Delivered measurable outcomes across all test metrics. User engagement increased significantly, system latency reduced, and zero critical failures during stress testing phases. Every project delivered on spec.",
      secondary: "Zero failures. Maximum output.",
      details: {
        name: "Achievements & Awards",
        desc: RESUME.achievements.join(" | "),
      },
    },
    CONSOLE: {
      tag: "04 / INTERFACE",
      title: "The operator's lens",
      body: "Designed and built the primary control interface using React, Three.js, and real-time WebGL rendering. The console provides a unified view of all system metrics with sub-second refresh rates and zero lag.",
      secondary: "Three views. One console. One clock.",
      details: {
        name: "Hotel Website — Restaurant Client",
        desc: RESUME.projects[0].desc,
        tech: RESUME.projects[0].tech,
      },
    },
    DISCOVERY: {
      tag: "05 / RESEARCH",
      title: "Mapping the unknown",
      body: "Conducted extensive research into emerging web technologies, AI integration patterns, and next-generation UI paradigms. Documented findings informed the entire Awais design system and future project directions.",
      secondary: "Every discovery leads to innovation.",
      details: {
        name: "Skills & Technologies",
        desc: Object.entries(RESUME.skills).map(([k, v]) => `${k}: ${v}`).join(" | "),
      },
    },
  };

  const study = caseStudies[nodeId] || caseStudies.DIAGNOSIS;
  const currentIndex = NODES.findIndex((n) => n.id === nodeId);

  useEffect(() => {
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ delay: 0.2 });
      tl.fromTo(".case-tag", { opacity: 0, y: 20, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.7, ease: "power3.out" })
        .fromTo(".case-title", { opacity: 0, y: 35, filter: "blur(14px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 1, ease: "power3.out" }, "-=0.5")
        .fromTo(".case-body", { opacity: 0, y: 20, filter: "blur(8px)" }, { opacity: 1, y: 0, filter: "blur(0px)", duration: 0.8, ease: "power3.out" }, "-=0.5")
        .fromTo(".case-secondary", { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6, ease: "power3.out" }, "-=0.3")
        .fromTo(".case-details", { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: "power3.out" }, "-=0.3");
    }, sectionRef);
    return () => ctx.revert();
  }, [nodeId]);

  return (
    <section
      ref={sectionRef}
      className="relative w-full min-h-screen flex overflow-hidden"
      style={{ backgroundColor: COLORS.black }}
    >
      {/* Left content pane */}
      <div className="relative z-10 w-full lg:w-1/2 flex flex-col justify-center px-6 md:px-12 lg:px-20 py-24">
        {/* Back button */}
        <motion.button
          onClick={onBack}
          id="back-to-network"
          className="mb-10 md:mb-14 flex items-center gap-2 text-[0.65rem] font-mono tracking-[0.2em] uppercase transition-all duration-300 w-fit"
          style={{ color: "rgba(0,255,65,0.6)" }}
          whileHover={{ x: -5, color: COLORS.neonGreen } as any}
        >
          <span style={{ fontSize: "0.8rem" }}>←</span>
          Return to Network
        </motion.button>

        {/* Node navigation dots */}
        <div className="flex items-center gap-2 mb-6">
          {NODES.map((node, i) => (
            <div
              key={node.id}
              className="w-1 h-1 rounded-full transition-all duration-300"
              style={{
                backgroundColor: i === currentIndex ? COLORS.neonGreen : "rgba(136,136,136,0.2)",
                width: i === currentIndex ? "16px" : "4px",
                borderRadius: "2px",
                boxShadow: i === currentIndex ? `0 0 6px ${COLORS.neonGreen}` : "none",
              }}
            />
          ))}
        </div>

        <span
          className="case-tag text-[0.6rem] font-mono tracking-[0.35em] uppercase mb-5 md:mb-7"
          style={{ color: COLORS.neonGreen }}
        >
          {study.tag}
        </span>

        <h2
          className="case-title font-bold tracking-[0.04em] leading-tight mb-6 md:mb-8"
          style={{
            fontSize: "clamp(2rem, 5vw, 3.5rem)",
            color: COLORS.white,
            textShadow: `0 0 30px rgba(0,255,65,0.15)`,
            fontFamily: "'Space Mono', monospace",
          }}
        >
          {study.title}
        </h2>

        <p
          className="case-body font-mono leading-relaxed max-w-lg mb-4 md:mb-5"
          style={{
            fontSize: "clamp(0.75rem, 1.5vw, 0.9rem)",
            color: "rgba(136,136,136,0.85)",
            lineHeight: 1.9,
          }}
        >
          {study.body}
        </p>

        <p
          className="case-secondary text-[0.65rem] font-mono tracking-[0.12em] mb-8 md:mb-12"
          style={{ color: COLORS.neonGreenDim }}
        >
          {study.secondary}
        </p>

        {/* Details card */}
        <div
          className="case-details p-4 md:p-5 rounded-lg border"
          style={{
            borderColor: "rgba(0, 255, 65, 0.15)",
            backgroundColor: "rgba(0, 255, 65, 0.025)",
          }}
        >
          <div className="flex items-start justify-between gap-3 mb-3">
            <h3
              className="text-[0.65rem] md:text-xs font-mono font-bold tracking-[0.15em] uppercase"
              style={{ color: COLORS.neonGreen }}
            >
              {study.details.name}
            </h3>
            <div
              className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-0.5"
              style={{
                backgroundColor: COLORS.neonGreen,
                boxShadow: `0 0 6px ${COLORS.neonGreen}`,
                animation: "nodePulse 2s ease infinite",
              }}
            />
          </div>
          <p
            className="text-[0.65rem] md:text-xs font-mono leading-relaxed mb-4"
            style={{ color: "rgba(136,136,136,0.7)" }}
          >
            {study.details.desc}
          </p>
          {study.details.tech && (
            <div className="flex flex-wrap gap-1.5">
              {study.details.tech.map((t) => (
                <span
                  key={t}
                  className="px-2 py-0.5 text-[0.5rem] font-mono tracking-wider uppercase rounded"
                  style={{
                    borderColor: "rgba(0,255,65,0.25)",
                    border: "1px solid",
                    color: "rgba(0,255,65,0.7)",
                    backgroundColor: "rgba(0,255,65,0.03)",
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Right: Terrain Wave visual */}
      <div className="hidden lg:block relative w-1/2">
        <TerrainWave />
        <div
          className="absolute inset-y-0 left-0 w-40"
          style={{ background: "linear-gradient(to right, #000000, transparent)" }}
        />
      </div>

      {/* Mobile terrain (bottom strip) */}
      <div className="lg:hidden absolute bottom-0 left-0 right-0 h-40">
        <TerrainWave />
        <div className="absolute inset-x-0 top-0 h-16" style={{ background: "linear-gradient(to bottom, #000000, transparent)" }} />
      </div>

      {/* HUD corner decorations */}
      <div className="absolute top-20 right-4 hidden lg:flex flex-col items-end gap-1 pointer-events-none">
        <p className="text-[0.5rem] font-mono tracking-[0.2em] uppercase" style={{ color: "rgba(0,255,65,0.2)" }}>
          NODE {String(currentIndex + 1).padStart(2, "0")} / 05
        </p>
        <p className="text-[0.5rem] font-mono tracking-[0.2em] uppercase" style={{ color: "rgba(0,255,65,0.15)" }}>
          {nodeId} // ACTIVE
        </p>
      </div>
    </section>
  );
}
