"use client";

import React, { useRef, useEffect } from "react";
import { motion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { COLORS, RESUME } from "@/lib/data";
// UI palette for project cards (galaxy‑inspired)
const UI_PALETTE = ["#ff1e8c","#00d5ff","#27e85c","#fffa00","#ffffff"]; // pink, cyan, green, gold, white
function getUIColor(index: number) { return UI_PALETTE[index % UI_PALETTE.length]; }

gsap.registerPlugin(ScrollTrigger);

const PROJECTS = [
  {
    id: "careai",
    num: "01",
    name: "CareAI",
    subtitle: "Personal Health Companion App",
    description: "AI-powered health companion with symptom triage, lab report summarization, and medicine information features. Presented at national-level hackathon.",
    tech: ["React", "Python", "AI/ML", "FastAPI"],
    award: "3rd Place — PROTONEX 2026",
    awardType: "gold",
    year: "2026",
    status: "DEPLOYED",
    link: null,
  },
  {
    id: "spotflaw",
    num: "02",
    name: "Spot Flaw",
    subtitle: "Code Bug & Error Detection",
    description: "Real-time code analysis and debugging platform that identifies and fixes bugs through rapid static analysis and AST parsing.",
    tech: ["Python", "AST Parsing", "Static Analysis"],
    award: "2nd Place — Innovatex 4.0",
    awardType: "silver",
    year: "2026",
    status: "DEPLOYED",
    link: null,
  },
  {
    id: "hotel",
    num: "03",
    name: "Hotel Website",
    subtitle: "Restaurant Client Project",
    description: "Full-featured restaurant website with menu section, image gallery, Google Maps integration, and fully responsive design. Delivered end-to-end.",
    tech: ["HTML5", "CSS3", "JavaScript", "Google Maps API"],
    award: null,
    awardType: null,
    year: "2025",
    status: "LIVE",
    link: null,
  },
];

const awardColors = {
  gold: { border: "rgba(255, 200, 0, 0.5)", text: "#ffc800", bg: "rgba(255, 200, 0, 0.08)", glow: "rgba(255,200,0,0.2)" },
  silver: { border: "rgba(200, 200, 200, 0.5)", text: "#d0d0d0", bg: "rgba(200, 200, 200, 0.08)", glow: "rgba(200,200,200,0.15)" },
};

export default function ProjectsSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Header animation remains
      gsap.from(".projects-header", {
        scrollTrigger: { trigger: sectionRef.current, start: "top 80%", toggleActions: "play none none reverse" },
        opacity: 0, y: 30, filter: "blur(10px)", duration: 0.9, ease: "power3.out",
      });
      // Remove global .project-card animation – we'll use Framer Motion per‑card
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="projects"
      className="relative w-full py-24 md:py-32 px-6 md:px-16 overflow-hidden"
      style={{ backgroundColor: COLORS.black }}
    >
      {/* Subtle grid background */}
      <div className="absolute inset-0 grid-bg opacity-30" />

      {/* Top divider */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "linear-gradient(to right, transparent, rgba(0,255,65,0.15) 20%, rgba(0,255,65,0.15) 80%, transparent)" }} />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <div className="projects-header mb-14 md:mb-20">
          <p className="text-xs font-mono tracking-[0.4em] uppercase mb-4" style={{ color: COLORS.neonGreen }}>
            03 / Selected Works
          </p>
          <div className="flex items-end justify-between gap-4">
            <h2
              className="font-bold tracking-[0.06em] uppercase leading-tight"
              style={{
                fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
                color: COLORS.white,
                textShadow: `0 0 20px rgba(0,255,65,0.15)`,
                fontFamily: "'Space Mono', monospace",
              }}
            >
              Projects
            </h2>
            <p className="text-sm font-mono hidden md:block" style={{ color: "rgba(255,255,255,0.5)", paddingBottom: "0.4rem" }}>
              {PROJECTS.length} projects
            </p>
          </div>
          <div className="mt-6 h-px w-full" style={{ background: "linear-gradient(to right, rgba(0,255,65,0.3), transparent)" }} />
        </div>

        {/* Projects grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {PROJECTS.map((project, i) => {
            // Determine which template to use (1,2,3) based on index
            const template = i % 3; // 0 = template A, 1 = template B, 2 = template C (enhanced)
            const color = getUIColor(i);
            const baseStyle = {
              borderColor: "rgba(255,255,255,0.06)",
              backgroundColor: "rgba(255,255,255,0.01)",
            };
            const hoverStyle = {
              borderColor: color,
              backgroundColor: `${color}0d`, // semi‑transparent UI color
            };

            // Common badge JSX
            const awardBadge = project.award && project.awardType && (
              <div
                className="absolute top-4 right-4 md:top-6 md:right-6 px-3 py-1.5 text-[0.65rem] font-mono tracking-[0.12em] uppercase rounded border"
                style={{
                  borderColor: awardColors[project.awardType as keyof typeof awardColors].border,
                  color: awardColors[project.awardType as keyof typeof awardColors].text,
                  backgroundColor: awardColors[project.awardType as keyof typeof awardColors].bg,
                  boxShadow: `0 4px 16px ${awardColors[project.awardType as keyof typeof awardColors].glow}`,
                  zIndex: 10,
                }}
              >
                {project.award}
              </div>
            );

            // Template C – a larger full‑width card with background overlay and scroll reveal
            if (template === 2) {
              return (
                <motion.div
                  key={project.id}
                  className="project-card group relative flex flex-col md:flex-row p-8 md:p-10 rounded-2xl border overflow-hidden"
                  style={baseStyle}
                  whileHover={hoverStyle}
                  initial={{ opacity: 0, y: 50 }}
                  whileInView={{ opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }}
                  viewport={{ once: true, amount: 0.2 }}
                >
                  {awardBadge}
                  {/* Left side – visual placeholder */}
                  <div className="flex-1 md:w-1/2 mb-6 md:mb-0 md:mr-10 min-h-[200px]" style={{
                    background: `linear-gradient(135deg, ${color}33, ${color}66)`,
                    borderRadius: "0.75rem",
                  }} />
                  {/* Right side – content */}
                  <div className="flex-1 flex flex-col justify-center">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-sm font-mono tracking-[0.3em]" style={{ color: color }}>{project.num}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }} />
                        <span className="text-xs font-mono tracking-[0.2em] uppercase" style={{ color: color }}>{project.status}</span>
                      </div>
                    </div>
                    <h3 className="text-2xl md:text-3xl font-bold mb-3" style={{ color: COLORS.white, fontFamily: "'Space Mono', monospace" }}>{project.name}</h3>
                    <p className="text-sm font-mono mb-4" style={{ color: "rgba(255,255,255,0.7)" }}>{project.subtitle}</p>
                    <p className="text-base font-mono mb-6" style={{ color: "rgba(255,255,255,0.85)", lineHeight: 1.8 }}>{project.description}</p>
                    <div className="flex flex-wrap gap-2 mt-auto">
                      {project.tech.map((t) => (
                        <span key={t} className="px-3 py-1 text-xs font-mono uppercase rounded-full" style={{
                          border: "1px solid",
                          borderColor: color,
                          color: color,
                          backgroundColor: `${color}1a`,
                        }}>{t}</span>
                      ))}
                    </div>
                    <p className="absolute bottom-6 right-8 text-xs font-mono" style={{ color: "rgba(255,255,255,0.3)" }}>{project.year}</p>
                  </div>
                </motion.div>
              );
            }

            // Templates A & B – original layout but with UI palette hover colors and Framer Motion scroll reveal
            return (
              <motion.div
                key={project.id}
                className="project-card group relative flex flex-col p-6 md:p-8 rounded-xl border transition-all duration-500 cursor-default overflow-hidden"
                style={baseStyle}
                whileHover={hoverStyle}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }}
                viewport={{ once: true, amount: 0.2 }}
              >
                {awardBadge}
                {/* Top row: num + status */}
                <div className="flex items-center justify-between mb-6">
                  <span className="text-sm font-mono tracking-[0.3em]" style={{ color: color }}>{project.num}</span>
                  <div className="flex items-center gap-2">
                    <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}`, animation: "nodePulse 2s ease infinite" }} />
                    <span className="text-xs font-mono tracking-[0.2em] uppercase" style={{ color: color }}>{project.status}</span>
                  </div>
                </div>
                {/* Title */}
                <h3 className="text-xl md:text-2xl font-bold mb-2" style={{ color: COLORS.white, fontFamily: "'Space Mono', monospace" }}>{project.name}</h3>
                <p className="text-sm font-mono tracking-[0.1em] mb-4" style={{ color: "rgba(255,255,255,0.7)" }}>{project.subtitle}</p>
                {/* Description */}
                <p className="text-base font-mono leading-relaxed mb-6 flex-1" style={{ color: "rgba(255,255,255,0.85)", lineHeight: 1.85 }}>{project.description}</p>
                {/* Tech stack */}
                <div className="flex flex-wrap gap-2 mt-auto">
                  {project.tech.map((t) => (
                    <span key={t} className="px-3 py-1 text-xs font-mono uppercase rounded-full" style={{
                      border: "1px solid",
                      borderColor: color,
                      color: color,
                      backgroundColor: `${color}1a`,
                    }}>{t}</span>
                  ))}
                </div>
                {/* Bottom gradient line on hover */}
                <div className="absolute bottom-0 left-0 right-0 h-1 opacity-0 group-hover:opacity-100 transition-opacity duration-500" style={{ background: `linear-gradient(to right, transparent, ${color}, transparent)`, boxShadow: `0 0 12px ${color}` }} />
                {/* Year */}
                <p className="absolute bottom-6 right-6 text-xs font-mono" style={{ color: "rgba(255,255,255,0.3)" }}>{project.year}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
