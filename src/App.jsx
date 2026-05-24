
import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { EffectComposer, Bloom } from '@react-three/postprocessing';
import { Text, Float, Stars, OrbitControls } from '@react-three/drei';
import { motion, AnimatePresence } from 'framer-motion';
import * as THREE from 'three';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from '@studio-freight/lenis';

gsap.registerPlugin(ScrollTrigger);

// ============================================================
// HELIOS PORTFOLIO - COMPLETE APPLICATION
// ============================================================

// --- LOADING SCREEN COMPONENT ---
function LoadingScreen({ onComplete }) {
  const [progress, setProgress] = useState(0);
  const canvasRef = useRef(null);
  const ringRef = useRef(null);

  useEffect(() => {
    let startTime = Date.now();
    const duration = 3500; // 3.5 seconds loading

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const pct = Math.min((elapsed / duration) * 100, 100);
      setProgress(Math.floor(pct));

      if (pct < 100) {
        requestAnimationFrame(animate);
      } else {
        setTimeout(onComplete, 500);
      }
    };

    requestAnimationFrame(animate);
  }, [onComplete]);

  // Draw progress ring on canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const size = 200;
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    canvas.style.width = size + 'px';
    canvas.style.height = size + 'px';
    ctx.scale(dpr, dpr);

    const center = size / 2;
    const radius = 80;
    const startAngle = -Math.PI / 2;
    const endAngle = startAngle + (progress / 100) * Math.PI * 2;

    ctx.clearRect(0, 0, size, size);

    // Background ring (faint)
    ctx.beginPath();
    ctx.arc(center, center, radius, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0, 255, 128, 0.1)';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Progress ring (glowing green)
    ctx.beginPath();
    ctx.arc(center, center, radius, startAngle, endAngle);
    ctx.strokeStyle = '#00ff80';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.shadowColor = '#00ff80';
    ctx.shadowBlur = 20;
    ctx.stroke();

    // Percentage text
    ctx.fillStyle = '#00ff80';
    ctx.font = 'bold 28px "Courier New", monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.shadowBlur = 10;
    ctx.fillText(progress + '%', center, center);
  }, [progress]);

  return (
    <motion.div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black"
      exit={{ opacity: 0, scale: 1.5, filter: 'blur(20px)' }}
      transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="flex flex-col items-center gap-8">
        <canvas ref={canvasRef} />
        <motion.p
          className="text-[#00ff80] font-mono text-xs tracking-[0.3em] uppercase"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 2, repeat: Infinity }}
        >
          Initializing Helios Core...
        </motion.p>
      </div>
    </motion.div>
  );
}

// --- PARTICLE VORTEX (HERO) ---
function ParticleVortex({ mousePosition }) {
  const pointsRef = useRef();
  const count = 8000;

  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const vel = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const angle = Math.random() * Math.PI * 2;
      const radius = Math.random() * 15 + 2;
      const height = (Math.random() - 0.5) * 4;

      pos[i3] = Math.cos(angle) * radius;
      pos[i3 + 1] = height;
      pos[i3 + 2] = Math.sin(angle) * radius;

      vel[i3] = (Math.random() - 0.5) * 0.01;
      vel[i3 + 1] = (Math.random() - 0.5) * 0.005;
      vel[i3 + 2] = (Math.random() - 0.5) * 0.01;
    }

    return [pos, vel];
  }, []);

  const colors = useMemo(() => {
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const isGreen = Math.random() > 0.3;
      if (isGreen) {
        col[i3] = 0;
        col[i3 + 1] = 0.8 + Math.random() * 0.2;
        col[i3 + 2] = 0.2 + Math.random() * 0.3;
      } else {
        const grey = 0.5 + Math.random() * 0.5;
        col[i3] = grey;
        col[i3 + 1] = grey;
        col[i3 + 2] = grey;
      }
    }
    return col;
  }, []);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.elapsedTime;
    const posArray = pointsRef.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const x = posArray[i3];
      const z = posArray[i3 + 2];
      const y = posArray[i3 + 1];

      const dist = Math.sqrt(x * x + z * z);
      const angle = Math.atan2(z, x);
      const rotationSpeed = 0.3 / (dist * 0.3 + 1);

      const newAngle = angle + rotationSpeed * 0.016;

      // Mouse influence
      const mouseX = mousePosition.current.x * 8;
      const mouseY = -mousePosition.current.y * 4;
      const dx = x - mouseX;
      const dz = z - mouseY;
      const mouseDist = Math.sqrt(dx * dx + dz * dz);
      const mouseInfluence = Math.max(0, 1 - mouseDist / 8) * 0.3;

      posArray[i3] = Math.cos(newAngle) * dist + dx * mouseInfluence * 0.01;
      posArray[i3 + 2] = Math.sin(newAngle) * dist + dz * mouseInfluence * 0.01;
      posArray[i3 + 1] = y + Math.sin(time * 0.5 + dist * 0.3) * 0.002;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
        <bufferAttribute
          attach="attributes-color"
          count={count}
          array={colors}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        vertexColors
        transparent
        opacity={0.9}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
        depthWrite={false}
      />
    </points>
  );
}

// --- CONSTELLATION NODE ---
function ConstellationNode({ position, label, description, onClick, isHovered, onHover }) {
  const meshRef = useRef();
  const textRef = useRef();

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    meshRef.current.rotation.y = time * 0.5;
    meshRef.current.rotation.x = time * 0.3;

    const scale = isHovered ? 1.8 : 1;
    meshRef.current.scale.lerp(new THREE.Vector3(scale, scale, scale), 0.1);
  });

  return (
    <group position={position}>
      {/* Orbital ring */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.5, 1.55, 64]} />
        <meshBasicMaterial color="#00ff80" transparent opacity={0.3} side={THREE.DoubleSide} />
      </mesh>

      {/* Core node */}
      <mesh ref={meshRef} onClick={onClick} onPointerOver={onHover} onPointerOut={() => onHover(null)}>
        <octahedronGeometry args={[0.3, 0]} />
        <meshBasicMaterial color="#00ff80" />
      </mesh>

      {/* Glow sphere */}
      <mesh>
        <sphereGeometry args={[0.5, 16, 16]} />
        <meshBasicMaterial color="#00ff80" transparent opacity={0.1} />
      </mesh>

      {/* Label */}
      <Text
        ref={textRef}
        position={[0, -1.2, 0]}
        fontSize={0.35}
        color={isHovered ? "#ffffff" : "#00ff80"}
        anchorX="center"
        anchorY="middle"
        font="https://fonts.gstatic.com/s/inter/v12/UcCO3FwrK3iLTeHuS_fvQtMwCp50KnMw2boKoduKmMEVuLyfAZ9hiJ-Ek-_EeA.woff2"
      >
        {label}
      </Text>

      {isHovered && (
        <Text
          position={[0, -1.7, 0]}
          fontSize={0.15}
          color="#888888"
          anchorX="center"
          anchorY="middle"
          maxWidth={4}
        >
          {description}
        </Text>
      )}
    </group>
  );
}

// --- CONSTELLATION SYSTEM ---
function ConstellationSystem({ onNodeClick }) {
  const [hoveredNode, setHoveredNode] = useState(null);
  const groupRef = useRef();

  const nodes = [
    { id: 'diagnosis', label: 'DIAGNOSIS', description: 'Problem analysis & research methodology', position: [0, 0, 0], isCore: true },
    { id: 'system', label: 'SYSTEM', description: 'Architecture & technical implementation', position: [5, 2, -2] },
    { id: 'outcome', label: 'OUTCOME', description: 'Results, metrics & impact analysis', position: [4, -3, 1] },
    { id: 'console', label: 'CONSOLE', description: 'Interactive dashboards & interfaces', position: [-4, -2, 2] },
    { id: 'discovery', label: 'DISCOVERY', description: 'User research & exploratory insights', position: [-5, 3, -1] },
  ];

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = state.clock.elapsedTime * 0.05;
  });

  // Draw connecting lines
  const linePositions = useMemo(() => {
    const positions = [];
    const core = nodes[0].position;
    for (let i = 1; i < nodes.length; i++) {
      positions.push(...core, ...nodes[i].position);
    }
    return new Float32Array(positions);
  }, []);

  return (
    <group ref={groupRef}>
      {/* Connecting lines */}
      <line>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={linePositions.length / 3}
            array={linePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color="#00ff80" transparent opacity={0.2} />
      </line>

      {/* Nodes */}
      {nodes.map((node) => (
        <ConstellationNode
          key={node.id}
          position={node.position}
          label={node.label}
          description={node.description}
          isHovered={hoveredNode === node.id}
          onHover={(id) => setHoveredNode(id || null)}
          onClick={() => onNodeClick(node.id)}
        />
      ))}

      {/* Ambient particles around constellation */}
      <Stars radius={20} depth={50} count={2000} factor={2} saturation={0} fade speed={0.5} />
    </group>
  );
}

// --- TERRAIN PARTICLES (CASE STUDY) ---
function TerrainParticles() {
  const meshRef = useRef();
  const count = 5000;

  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = (Math.random() - 0.5) * 20;
      pos[i3 + 1] = (Math.random() - 0.5) * 10;
      pos[i3 + 2] = (Math.random() - 0.5) * 20;
    }
    return pos;
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;
    const time = state.clock.elapsedTime;
    const posArray = meshRef.current.geometry.attributes.position.array;

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const x = posArray[i3];
      const z = posArray[i3 + 2];

      posArray[i3 + 1] = Math.sin(x * 0.5 + time) * Math.cos(z * 0.5 + time * 0.7) * 2;
    }

    meshRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={meshRef}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={count}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.03}
        color="#00ff80"
        transparent
        opacity={0.6}
        sizeAttenuation
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// --- CAMERA CONTROLLER ---
function CameraController({ view }) {
  const { camera } = useThree();

  useEffect(() => {
    const targetPos = view === 'hero' ? [0, 0, 12] : 
                      view === 'constellation' ? [0, 0, 18] : 
                      view === 'case-study' ? [8, 2, 8] : [0, 0, 12];

    gsap.to(camera.position, {
      x: targetPos[0],
      y: targetPos[1],
      z: targetPos[2],
      duration: 2,
      ease: "power3.inOut"
    });
  }, [view, camera]);

  return null;
}

// --- AUDIO TOGGLE ---
function AudioToggle() {
  const [muted, setMuted] = useState(true);

  return (
    <button
      onClick={() => setMuted(!muted)}
      className="fixed top-6 right-6 z-40 flex items-center gap-2 px-4 py-2 rounded-full border border-[#00ff80]/30 bg-black/50 backdrop-blur-sm text-[#00ff80] font-mono text-xs tracking-wider hover:bg-[#00ff80]/10 transition-all"
    >
      <span className={`w-2 h-2 rounded-full ${muted ? 'bg-red-500' : 'bg-[#00ff80] animate-pulse'}`} />
      {muted ? 'AUDIO OFF' : 'AUDIO ON'}
    </button>
  );
}

// --- HERO SECTION UI ---
function HeroUI({ onExplore }) {
  return (
    <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-10">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.5, delay: 0.5 }}
        className="text-center"
      >
        <h1 
          className="text-[80px] md:text-[120px] font-bold tracking-[0.2em] text-white"
          style={{
            textShadow: '0 0 40px rgba(0, 255, 128, 0.5), 0 0 80px rgba(0, 255, 128, 0.3), 0 0 120px rgba(0, 255, 128, 0.1)',
            fontFamily: "'Inter', 'Courier New', monospace"
          }}
        >
          HELIOS
        </h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2, duration: 1 }}
          className="mt-4 text-[#00ff80]/80 font-mono text-sm md:text-base tracking-[0.15em]"
        >
          Designing the controls made for a better tomorrow
        </motion.p>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5, duration: 1 }}
          className="mt-2 text-white/40 font-mono text-xs tracking-wider"
        >
          Mohammed Awais Hussain A — Creative Developer
        </motion.p>
      </motion.div>

      <motion.button
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 2, duration: 0.8 }}
        onClick={onExplore}
        className="pointer-events-auto mt-16 px-8 py-4 rounded-full border border-[#00ff80]/50 bg-transparent text-[#00ff80] font-mono text-sm tracking-[0.2em] uppercase hover:bg-[#00ff80]/10 hover:shadow-[0_0_30px_rgba(0,255,128,0.3)] transition-all duration-500 group"
      >
        <span className="group-hover:tracking-[0.3em] transition-all duration-500">
          Explore System ↓
        </span>
      </motion.button>
    </div>
  );
}

// --- CONSTELLATION UI ---
function ConstellationUI() {
  return (
    <div className="absolute top-8 left-8 z-10">
      <motion.div
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 1 }}
      >
        <p className="text-[#00ff80] font-mono text-xs tracking-[0.3em] uppercase">Navigation Grid</p>
        <p className="text-white/40 font-mono text-[10px] mt-1 tracking-wider">Select a node to explore</p>
      </motion.div>
    </div>
  );
}

// --- CASE STUDY SECTION ---
function CaseStudySection({ onBack }) {
  const sectionRef = useRef(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.case-tag', { opacity: 0, y: 20, duration: 0.8, delay: 0.3 });
      gsap.from('.case-title', { opacity: 0, y: 30, filter: 'blur(10px)', duration: 1, delay: 0.5 });
      gsap.from('.case-body', { opacity: 0, y: 20, duration: 0.8, delay: 0.8 });
      gsap.from('.case-secondary', { opacity: 0, y: 15, duration: 0.8, delay: 1.1 });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <div ref={sectionRef} className="absolute inset-0 flex z-10">
      {/* Left: Text Content */}
      <div className="w-full md:w-1/2 flex flex-col justify-center px-8 md:px-16 lg:px-24 bg-gradient-to-r from-black via-black/95 to-transparent">
        <motion.button
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          onClick={onBack}
          className="mb-8 text-[#00ff80]/60 font-mono text-xs tracking-wider hover:text-[#00ff80] transition-colors flex items-center gap-2 w-fit"
        >
          ← RETURN TO GRID
        </motion.button>

        <p className="case-tag text-[#00ff80] font-mono text-xs tracking-[0.3em] uppercase mb-4">
          01 / CALIBRATION
        </p>

        <h2 
          className="case-title text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6"
          style={{ fontFamily: "'Inter', sans-serif" }}
        >
          Two weeks in the<br />control room
        </h2>

        <p className="case-body text-white/60 font-mono text-sm leading-relaxed max-w-lg mb-6">
          We simulated operational data during intense test phases—tracking what worked, 
          optimizing user layouts, and testing visual ergonomics across the new Helios framework. 
          This case study explores the iterative design process behind building responsive, 
          data-driven interfaces for mission-critical systems.
        </p>

        <p className="case-secondary text-[#00ff80]/80 font-mono text-sm tracking-wider">
          Three views. One console. On the clock.
        </p>

        <div className="mt-8 flex gap-4">
          <div className="px-4 py-2 border border-[#00ff80]/20 rounded text-[#00ff80]/60 font-mono text-xs">
            React Three Fiber
          </div>
          <div className="px-4 py-2 border border-[#00ff80]/20 rounded text-[#00ff80]/60 font-mono text-xs">
            GSAP
          </div>
          <div className="px-4 py-2 border border-[#00ff80]/20 rounded text-[#00ff80]/60 font-mono text-xs">
            WebGL
          </div>
        </div>
      </div>

      {/* Right: 3D Terrain */}
      <div className="hidden md:block w-1/2 relative">
        <Canvas camera={{ position: [5, 3, 5], fov: 60 }}>
          <TerrainParticles />
          <ambientLight intensity={0.2} />
          <EffectComposer>
            <Bloom intensity={0.5} luminanceThreshold={0.2} />
          </EffectComposer>
        </Canvas>
      </div>
    </div>
  );
}

// --- ABOUT SECTION (RESUME CONTENT) ---
function AboutSection() {
  const skills = [
    'React', 'Three.js', 'TypeScript', 'Node.js', 'Python',
    'WebGL', 'GSAP', 'Tailwind CSS', 'Framer Motion', 'Next.js'
  ];

  return (
    <div className="min-h-screen bg-black relative overflow-hidden py-24 px-8 md:px-16">
      {/* Background particles */}
      <div className="absolute inset-0 opacity-20">
        <Canvas>
          <Stars radius={50} depth={100} count={3000} factor={3} saturation={0} fade />
        </Canvas>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-[#00ff80] font-mono text-xs tracking-[0.3em] uppercase mb-4">02 / PROFILE</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-8">Mohammed Awais Hussain A</h2>

          <div className="grid md:grid-cols-2 gap-12">
            <div>
              <p className="text-white/70 font-mono text-sm leading-relaxed mb-6">
                Creative developer specializing in immersive web experiences, interactive 3D interfaces, 
                and futuristic UI/UX design. Based in Bengaluru, Karnataka. Currently pursuing BE in 
                Computer Science & Engineering at Presidency University.
              </p>

              <div className="space-y-4">
                <div>
                  <p className="text-[#00ff80] font-mono text-xs tracking-wider mb-2">EDUCATION</p>
                  <p className="text-white font-mono text-sm">BE — Computer Science & Engineering</p>
                  <p className="text-white/40 font-mono text-xs">Presidency University, Bengaluru | 2024 — 2028</p>
                </div>

                <div>
                  <p className="text-[#00ff80] font-mono text-xs tracking-wider mb-2">EXPERIENCE</p>
                  <p className="text-white font-mono text-sm">Web Development Intern — PreserveX</p>
                  <p className="text-white/40 font-mono text-xs">April 2026 — Present | Remote</p>
                  <p className="text-white font-mono text-sm mt-2">Freelance Web Developer</p>
                  <p className="text-white/40 font-mono text-xs">2025 — Present | Bengaluru</p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-[#00ff80] font-mono text-xs tracking-wider mb-4">TECH STACK</p>
              <div className="flex flex-wrap gap-2">
                {skills.map((skill) => (
                  <span 
                    key={skill}
                    className="px-3 py-1.5 border border-[#00ff80]/30 rounded text-[#00ff80]/80 font-mono text-xs hover:bg-[#00ff80]/10 transition-colors cursor-default"
                  >
                    {skill}
                  </span>
                ))}
              </div>

              <div className="mt-8">
                <p className="text-[#00ff80] font-mono text-xs tracking-wider mb-4">ACHIEVEMENTS</p>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-[#00ff80] font-mono text-xs mt-0.5">🏆</span>
                    <div>
                      <p className="text-white font-mono text-sm">3rd Place — PROTONEX 2026</p>
                      <p className="text-white/40 font-mono text-xs">National Level Hackathon | IEEE ECE</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <span className="text-[#00ff80] font-mono text-xs mt-0.5">🥈</span>
                    <div>
                      <p className="text-white font-mono text-sm">2nd Place — Innovatex 4.0</p>
                      <p className="text-white/40 font-mono text-xs">International Tech Fest | Presidency University</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-8 flex gap-4">
                <a 
                  href="mailto:mdawaisah@gmail.com" 
                  className="px-6 py-3 bg-[#00ff80]/10 border border-[#00ff80]/50 rounded text-[#00ff80] font-mono text-xs tracking-wider hover:bg-[#00ff80]/20 transition-all"
                >
                  CONTACT
                </a>
                <a 
                  href="https://github.com/Awais-17" 
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 border border-white/20 rounded text-white/60 font-mono text-xs tracking-wider hover:border-[#00ff80]/50 hover:text-[#00ff80] transition-all"
                >
                  GITHUB
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// --- PROJECTS GRID ---
function ProjectsGrid() {
  const projects = [
    {
      title: 'CareAI',
      subtitle: 'Personal Health Companion App',
      description: 'AI-powered health companion with symptom triage, lab report summarization, and medicine information features.',
      tags: ['React', 'AI Integration', 'Healthcare'],
      award: '3rd Place — PROTONEX 2026'
    },
    {
      title: 'Spot Flaw',
      subtitle: 'Code Bug Detection System',
      description: 'Real-time code analysis and debugging platform for rapid error detection and fixing.',
      tags: ['Python', 'AST Analysis', 'Debugging'],
      award: '2nd Place — Innovatex 4.0'
    },
    {
      title: 'Hotel Website',
      subtitle: 'Restaurant Client Project',
      description: 'Full-featured restaurant website with menu, gallery, and Google Maps integration.',
      tags: ['HTML/CSS', 'JavaScript', 'Responsive'],
      award: null
    }
  ];

  return (
    <div className="min-h-screen bg-black py-24 px-8 md:px-16">
      <div className="max-w-6xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <p className="text-[#00ff80] font-mono text-xs tracking-[0.3em] uppercase mb-4">03 / PROJECTS</p>
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-12">Selected Works</h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project, i) => (
              <motion.div
                key={project.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.6, delay: i * 0.1 }}
                className="group relative p-6 border border-white/10 rounded-lg hover:border-[#00ff80]/50 transition-all duration-500 bg-white/[0.02] hover:bg-[#00ff80]/[0.02]"
              >
                {project.award && (
                  <div className="absolute -top-3 right-4 px-3 py-1 bg-[#00ff80]/20 border border-[#00ff80]/50 rounded text-[#00ff80] font-mono text-[10px] tracking-wider">
                    {project.award}
                  </div>
                )}

                <h3 className="text-xl font-bold text-white mb-1 group-hover:text-[#00ff80] transition-colors">
                  {project.title}
                </h3>
                <p className="text-white/40 font-mono text-xs mb-4">{project.subtitle}</p>
                <p className="text-white/60 font-mono text-sm leading-relaxed mb-4">
                  {project.description}
                </p>

                <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span key={tag} className="px-2 py-1 bg-white/5 rounded text-white/40 font-mono text-[10px]">
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="absolute bottom-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-[#00ff80]/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
              </motion.div>
            ))}
          </div>
        </motion.div>
      </div>
    </div>
  );
}

// --- FOOTER ---
function Footer() {
  return (
    <footer className="bg-black border-t border-white/5 py-12 px-8 md:px-16">
      <div className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
        <div>
          <p className="text-white font-bold text-lg tracking-wider">HELIOS</p>
          <p className="text-white/30 font-mono text-xs mt-1">Mohammed Awais Hussain A — Creative Developer</p>
        </div>

        <div className="flex gap-6">
          <a href="https://linkedin.com/in/mohammed-awais-hussain" target="_blank" rel="noopener noreferrer" className="text-white/40 hover:text-[#00ff80] font-mono text-xs transition-colors">
            LINKEDIN
          </a>
          <a href="https://github.com/Awais-17" target="_blank" rel="noopener noreferrer" className="text-white/40 hover:text-[#00ff80] font-mono text-xs transition-colors">
            GITHUB
          </a>
          <a href="mailto:mdawaisah@gmail.com" className="text-white/40 hover:text-[#00ff80] font-mono text-xs transition-colors">
            EMAIL
          </a>
        </div>

        <p className="text-white/20 font-mono text-[10px]">
          © 2026 HELIOS. All systems operational.
        </p>
      </div>
    </footer>
  );
}

// --- MAIN APP ---
export default function HeliosApp() {
  const [loading, setLoading] = useState(true);
  const [view, setView] = useState('hero'); // hero, constellation, case-study
  const mousePosition = useRef({ x: 0, y: 0 });
  const containerRef = useRef(null);

  // Track mouse for parallax
  useEffect(() => {
    const handleMouseMove = (e) => {
      mousePosition.current = {
        x: (e.clientX / window.innerWidth) * 2 - 1,
        y: (e.clientY / window.innerHeight) * 2 - 1
      };
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Initialize Lenis smooth scroll
  useEffect(() => {
    if (loading) return;
    const lenis = new Lenis({ duration: 1.2, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => lenis.destroy();
  }, [loading]);

  const handleExplore = () => {
    setView('constellation');
  };

  const handleNodeClick = (nodeId) => {
    if (nodeId === 'console') {
      setView('case-study');
    }
  };

  const handleBack = () => {
    setView('constellation');
  };

  return (
    <div ref={containerRef} className="bg-black min-h-screen text-white overflow-x-hidden">
      <AnimatePresence>
        {loading && <LoadingScreen onComplete={() => setLoading(false)} />}
      </AnimatePresence>

      {!loading && (
        <>
          <AudioToggle />

          {/* Navigation */}
          <nav className="fixed top-6 left-6 z-40 flex items-center gap-6">
            <button 
              onClick={() => setView('hero')}
              className="text-[#00ff80] font-mono text-xs tracking-[0.2em] hover:opacity-70 transition-opacity"
            >
              HELIOS
            </button>
            <div className="hidden md:flex gap-4">
              <button onClick={() => setView('constellation')} className="text-white/40 hover:text-[#00ff80] font-mono text-[10px] tracking-wider transition-colors">
                NAVIGATE
              </button>
            </div>
          </nav>

          {/* Main 3D Canvas */}
          <div className="fixed inset-0 z-0">
            <Canvas
              camera={{ position: [0, 0, 12], fov: 60 }}
              dpr={[1, 1.5]}
              gl={{ antialias: true, alpha: true }}
            >
              <CameraController view={view} />

              {view === 'hero' && <ParticleVortex mousePosition={mousePosition} />}
              {view === 'constellation' && <ConstellationSystem onNodeClick={handleNodeClick} />}
              {view === 'case-study' && <TerrainParticles />}

              <ambientLight intensity={0.1} />

              <EffectComposer>
                <Bloom 
                  intensity={0.8} 
                  luminanceThreshold={0.2}
                  luminanceSmoothing={0.9}
                />
              </EffectComposer>
            </Canvas>
          </div>

          {/* UI Overlays */}
          <AnimatePresence mode="wait">
            {view === 'hero' && (
              <motion.div key="hero" exit={{ opacity: 0 }} transition={{ duration: 0.8 }}>
                <HeroUI onExplore={handleExplore} />
              </motion.div>
            )}

            {view === 'constellation' && (
              <motion.div 
                key="constellation" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
              >
                <ConstellationUI />
              </motion.div>
            )}

            {view === 'case-study' && (
              <motion.div 
                key="case-study" 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }}
                transition={{ duration: 0.8 }}
              >
                <CaseStudySection onBack={handleBack} />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Scrollable Content (only visible on hero view scroll down) */}
          {view === 'hero' && (
            <div className="relative z-20">
              <div className="h-screen" /> {/* Spacer for hero */}
              <AboutSection />
              <ProjectsGrid />
              <Footer />
            </div>
          )}
        </>
      )}
    </div>
  );
}
