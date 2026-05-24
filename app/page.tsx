"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ReactLenis } from "lenis/react";
import LoadingScreen from "@/components/LoadingScreen";
import Navbar from "@/components/Navbar";
import HeroSection from "@/components/HeroSection";
import NetworkSection from "@/components/NetworkSection";
import CaseStudySection from "@/components/CaseStudySection";
import ProjectsSection from "@/components/ProjectsSection";
import AboutSection from "@/components/AboutSection";
import { useAudio, useMousePosition } from "@/lib/hooks";
import type { NodeId } from "@/lib/data";

export default function HeliosApp() {
  const [loading, setLoading] = useState(true);
  const [currentView, setCurrentView] = useState("hero");
  const [selectedNode, setSelectedNode] = useState<NodeId | null>(null);
  const [zoomPhase, setZoomPhase] = useState("idle");
  const { muted, toggle } = useAudio();
  const mouseRef = useMousePosition();
  const heroRef = useRef<HTMLDivElement>(null);
  const networkRef = useRef<HTMLDivElement>(null);
  const caseStudyRef = useRef<HTMLDivElement>(null);
  const projectsRef = useRef<HTMLDivElement>(null);
  const aboutRef = useRef<HTMLDivElement>(null);

  const handleLoadingComplete = useCallback(() => {
    setLoading(false);
    setCurrentView("hero");
  }, []);

  const handleExplore = useCallback(() => {
    setZoomPhase("warp");
    setTimeout(() => {
      setCurrentView("network");
      setZoomPhase("reset");
      networkRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 1200);
  }, []);

  const handleSelectNode = useCallback((nodeId: NodeId) => {
    setSelectedNode(nodeId);
    setCurrentView("case-study");
    setTimeout(() => {
      caseStudyRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, []);

  const handleBackToNetwork = useCallback(() => {
    setCurrentView("network");
    setSelectedNode(null);
    setTimeout(() => {
      networkRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  }, []);

  const handleNavigate = useCallback(
    (target: string) => {
      if (target === "hero") {
        setCurrentView("hero");
        heroRef.current?.scrollIntoView({ behavior: "smooth" });
      } else if (target === "network") {
        setCurrentView("network");
        networkRef.current?.scrollIntoView({ behavior: "smooth" });
      } else if (target === "case-study") {
        if (!selectedNode) handleSelectNode("DIAGNOSIS");
        else caseStudyRef.current?.scrollIntoView({ behavior: "smooth" });
      }
    },
    [selectedNode, handleSelectNode]
  );

  return (
    <ReactLenis root options={{ lerp: 0.08, duration: 1.2, syncTouch: true }}>
      <div
        className="relative min-h-screen overflow-x-hidden"
        style={{ backgroundColor: "#000000", color: "#ffffff" }}
      >
        {/* Loading screen */}
        <AnimatePresence>
          {loading && <LoadingScreen onComplete={handleLoadingComplete} />}
        </AnimatePresence>

        {/* Main content */}
        {!loading && (
          <>
            <Navbar
              audioMuted={muted}
              onToggleAudio={toggle}
              onNavigate={handleNavigate}
              currentView={currentView}
            />

            {/* Hero */}
            <div ref={heroRef}>
              <HeroSection
                onExplore={handleExplore}
                mouseRef={mouseRef}
                zoomPhase={zoomPhase}
              />
            </div>

            {/* Network / Constellation */}
            <div ref={networkRef}>
              <NetworkSection onSelectNode={handleSelectNode} />
            </div>

            {/* Case Study — slides in when a node is selected */}
            <AnimatePresence mode="wait">
              {currentView === "case-study" && selectedNode && (
                <motion.div
                  ref={caseStudyRef}
                  key={selectedNode}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.6 }}
                >
                  <CaseStudySection
                    nodeId={selectedNode}
                    onBack={handleBackToNetwork}
                  />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Projects grid */}
            <div ref={projectsRef}>
              <ProjectsSection />
            </div>

            {/* About / Profile */}
            <div ref={aboutRef}>
              <AboutSection />
            </div>
          </>
        )}
      </div>
    </ReactLenis>
  );
}
