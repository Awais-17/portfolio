"use client";

import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { motion } from "framer-motion";
import { COLORS, RESUME } from "@/lib/data";

const UI_PALETTE = ["#ff1e8c","#00d5ff","#27e85c","#fffa00","#ffffff"];
function getColor(index: number) { return UI_PALETTE[index % UI_PALETTE.length]; }

gsap.registerPlugin(ScrollTrigger);

export default function AboutSection() {
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from(".about-item", {
        scrollTrigger: {
          trigger: sectionRef.current,
          start: "top 80%",
          toggleActions: "play none none reverse",
        },
        opacity: 0,
        y: 30,
        stagger: 0.1,
        duration: 0.8,
        ease: "power3.out",
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <section
      ref={sectionRef}
      id="about"
      className="relative w-full py-24 md:py-32 px-6 md:px-16 overflow-hidden"
      style={{ backgroundColor: COLORS.black }}
    >
      {/* Top divider */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "linear-gradient(to right, transparent, rgba(0,255,65,0.12) 20%, rgba(0,255,65,0.12) 80%, transparent)" }} />

      <div className="relative z-10 max-w-6xl mx-auto">
        {/* Header */}
        <div className="about-item mb-14 md:mb-20">
          <p className="text-xs font-mono tracking-[0.4em] uppercase mb-4" style={{ color: COLORS.neonGreen }}>
            04 / System Operator
          </p>
          <h2
            className="font-bold tracking-[0.06em] uppercase leading-tight mb-2"
            style={{
              fontSize: "clamp(2.5rem, 6vw, 4.5rem)",
              color: COLORS.white,
              fontFamily: "'Space Mono', monospace",
            }}
          >
            {RESUME.name}
          </h2>
          <p className="text-base font-mono" style={{ color: "rgba(255,255,255,0.7)" }}>
            {RESUME.location} // Creative Developer & AI Enthusiast
          </p>
          <div className="mt-6 h-px w-full" style={{ background: "linear-gradient(to right, rgba(0,255,65,0.25), transparent)" }} />
        </div>

        {/* Main grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
          {/* Education */}
          <motion.div
            className="about-item group p-6 md:p-8 rounded-xl border flex flex-col gap-3 transition-colors duration-500"
            style={{ borderColor: "rgba(255,255,255,0.1)", backgroundColor: "rgba(255,255,255,0.02)" }}
            whileHover={{ borderColor: getColor(0), backgroundColor: "rgba(255,255,255,0.05)" }}
          >
            <h3 className="text-sm font-mono font-bold tracking-[0.25em] uppercase group-hover:text-white transition-colors" style={{ color: COLORS.neonGreen }}>
              Education
            </h3>
            <div>
              <p className="text-base md:text-lg font-mono font-bold" style={{ color: COLORS.white }}>
                {RESUME.education.degree}
              </p>
              <p className="text-sm font-mono mt-1" style={{ color: "rgba(255,255,255,0.8)" }}>
                {RESUME.education.university}
              </p>
              <p className="text-xs font-mono mt-2" style={{ color: "rgba(255,255,255,0.5)" }}>
                {RESUME.education.period}
              </p>
            </div>
            <div className="mt-2 pt-4 border-t" style={{ borderColor: "rgba(255,255,255,0.1)" }}>
              <p className="text-sm font-mono leading-relaxed" style={{ color: "rgba(255,255,255,0.65)" }}>
                {RESUME.education.coursework}
              </p>
            </div>
          </motion.div>

          {/* Experience */}
          <div className="about-item">
            {RESUME.experience.map((exp, i) => {
              const color = getColor(i);
              return (
                <motion.div
                  key={i}
                  className="relative p-6 rounded-xl border transition-all duration-300 overflow-hidden group mb-4"
                  style={{
                    borderColor: "rgba(255,255,255,0.08)",
                    backgroundColor: "rgba(255,255,255,0.02)",
                  }}
                  whileHover={{
                    borderColor: color,
                    backgroundColor: "rgba(255,255,255,0.05)",
                  }}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                >
                  <div className="absolute top-0 left-0 bottom-0 w-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: color }} />
                  <h4 className="text-sm font-bold tracking-wider uppercase mb-1" style={{ color: COLORS.white }}>{exp.title}</h4>
                  <p className="text-xs font-mono text-white/50">{exp.company}</p>
                </motion.div>
              );
            })}
          </div>

          {/* Achievements */}
          <motion.div
            className="about-item group p-6 md:p-8 rounded-xl border flex flex-col gap-3 transition-colors duration-500"
            style={{ borderColor: "rgba(255,255,255,0.1)", backgroundColor: "rgba(255,255,255,0.02)" }}
          >
            <h3 className="text-sm font-mono font-bold tracking-[0.25em] uppercase group-hover:text-white transition-colors" style={{ color: COLORS.neonGreen }}>
              Achievements
              {RESUME.achievements.map((ach, i) => {
                const color = getColor(i + 3);
                return (
                  <motion.li
                    key={i}
                    className="p-4 mt-4 rounded-lg border flex items-start gap-3 group transition-colors duration-300 list-none"
                    style={{
                      borderColor: "rgba(255,255,255,0.05)",
                      backgroundColor: "rgba(255,255,255,0.01)",
                    }}
                    whileHover={{
                      borderColor: color,
                      backgroundColor: "rgba(255,255,255,0.03)",
                    }}
                  >
                    <span className="text-[0.65rem] opacity-50 transition-opacity group-hover:opacity-100" style={{ color: color }}>0{i + 1}</span>
                    <span className="text-sm font-mono leading-relaxed" style={{ color: "rgba(255,255,255,0.85)" }}>{ach}</span>
                  </motion.li>
                );
              })}
            </h3>
          </motion.div>
        </div>

        {/* Tech Stack */}
        <motion.div
          className="about-item mt-6 p-6 md:p-8 rounded-xl border group transition-colors duration-500 relative"
          style={{ borderColor: "rgba(255,255,255,0.1)", backgroundColor: "rgba(255,255,255,0.02)" }}
        >
          <h3 className="text-sm font-mono font-bold tracking-[0.25em] uppercase mb-6 group-hover:text-white transition-colors" style={{ color: COLORS.neonGreen }}>
            Tech Stack
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {Object.entries(RESUME.skills).map(([key, val]) => (
              <motion.div
                key={key}
                className="relative p-6 rounded-xl border group transition-all duration-300 overflow-hidden"
                style={{
                  borderColor: "rgba(255,255,255,0.08)",
                  backgroundColor: "rgba(255,255,255,0.02)",
                }}
                whileHover={{
                  borderColor: getColor(2),
                  backgroundColor: "rgba(255,255,255,0.05)",
                }}
                initial={{ opacity: 0, x: 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
              >
                <div className="absolute top-0 left-0 bottom-0 w-1 opacity-0 group-hover:opacity-100 transition-opacity" style={{ backgroundColor: getColor(2) }} />
                <p className="text-xs font-mono uppercase tracking-[0.2em] mb-2" style={{ color: "rgba(255,255,255,0.5)" }}>
                  {key}
                </p>
                <p className="text-sm font-mono leading-relaxed" style={{ color: "rgba(255,255,255,0.85)" }}>
                  {val}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Footer / Connect */}
        <div className="about-item mt-20 pt-10 border-t border-white/10 flex flex-col items-center">
          <h3 className="text-lg font-mono font-bold tracking-[0.2em] uppercase mb-8" style={{ color: COLORS.white }}>Initialize Connection</h3>
          <div className="flex flex-wrap justify-center gap-4">
            <motion.a
              href={`mailto:${RESUME.email}`}
              className="px-6 py-3 rounded-full border text-sm font-mono tracking-widest uppercase transition-colors"
              style={{ borderColor: "rgba(255,255,255,0.2)", color: COLORS.white }}
              whileHover={{ borderColor: getColor(0), backgroundColor: `${getColor(0)}1a`, scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              Email
            </motion.a>
            <motion.a
              href={`https://${RESUME.github}`}
              target="_blank"
              className="relative group px-5 py-2.5 text-[0.7rem] font-mono tracking-[0.15em] uppercase rounded-full border transition-all duration-300 overflow-hidden"
              style={{ borderColor: "rgba(255,255,255,0.2)", color: "rgba(255,255,255,0.8)" }}
              whileHover={{ borderColor: getColor(1), backgroundColor: "rgba(255,255,255,0.05)", scale: 1.05 }}
            >
              <span className="relative z-10 group-hover:text-white transition-colors">GitHub</span>
            </motion.a>
            <motion.a
              href={`mailto:${RESUME.email}`}
              className="relative group px-6 py-2.5 text-[0.7rem] font-mono tracking-[0.15em] uppercase rounded-full border transition-all duration-300"
              style={{ borderColor: "rgba(0,255,65,0.5)", color: COLORS.neonGreen, backgroundColor: "rgba(0,255,65,0.08)" }}
              whileHover={{ backgroundColor: "rgba(0,255,65,0.15)", scale: 1.05, boxShadow: `0 0 15px rgba(0,255,65,0.2)` }}
            >
              <span className="relative z-10 group-hover:text-white transition-colors">Contact</span>
            </motion.a>
          </div>
        </div>

        {/* Footer text */}
        <div className="about-item mt-12 text-center">
          <p
            className="text-[0.6rem] md:text-xs font-mono tracking-[0.35em] uppercase"
            style={{ color: "rgba(255,255,255,0.3)" }}
          >
            © 2026 AWAIS SYSTEMS // {RESUME.name} // ALL SYSTEMS OPERATIONAL
          </p>
        </div>
      </div>
    </section>
  );
}
