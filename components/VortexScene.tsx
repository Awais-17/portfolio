"use client";

import React, { useRef, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";

// ─── HELPERS ────────────────────────────────────────────────────────
/** Box-Muller Gaussian random (mean=0, std=1) */
function gaussRand(): number {
  let u = 0, v = 0;
  while (u === 0) u = Math.random();
  while (v === 0) v = Math.random();
  return Math.sqrt(-2.0 * Math.log(u)) * Math.cos(2.0 * Math.PI * v);
}

/** Wrap angle difference to [-PI, PI] */
function wrapAngle(a: number): number {
  return ((a % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI;
}
// ────────────────────────────────────────────────────────────────────

// ─── CONFIG ────────────────────────────────────────────────────────
const PARTICLE_COUNT = 150000; // increased for higher volume
const GALAXY_TILT_X = 16 * Math.PI / 180;  // 16° X tilt
const GALAXY_TILT_Y = 14 * Math.PI / 180;  // 14° Y tilt
const GALAXY_RADIUS = 6.0;
const SPIRAL_ARMS = 2;
const ROTATION_BASE = 0.057;

// Realistic spiral structure
const SPIRAL_WINDING = 3.0;          // Logarithmic spiral tightness
const SPIRAL_CORE = 0.2;             // Core radius for log spiral formula
const ARM_SIGMA = 0.42;              // Wider arms for reduced gaps
const SCALE_LENGTH = 1.6;            // Slightly tighter exponential disk for more outer particles
const DISK_HEIGHT = 0.065;           // Gaussian vertical scale height at center
const DISK_FLARE = 0.02;             // Scale height increase per unit radius
const INTERARM_FRAC = 0.10;          // Fewer inter-arm stars for denser arms

// Black-hole constants
const BH_PULL_RADIUS = 1.05;
const BH_STRENGTH = 0.16;
const BH_EVENT_HORIZON = 0.16;

// Companion galaxy center
const COMP_X = 3.6;
const COMP_Y = 0.3;
const COMP_Z = -2.4;
// ────────────────────────────────────────────────────────────────────

// ─── REALISTIC COLOR PALETTE ───────────────────────────────────────
// Core: warm old star population
const C_CORE_W  = [1.0, 0.97, 0.88];   // Cream white
const C_CORE_Y  = [1.0, 0.88, 0.58];   // Golden yellow
const C_CORE_O  = [0.95, 0.68, 0.28];  // Deep amber

// Left arm: warm nebulae (HII regions, star formation)
const C_PINK    = [1.0, 0.18, 0.55];   // Bright HII pink
const C_MAGENTA = [0.88, 0.08, 0.65];  // Hot magenta
const C_PURPLE  = [0.52, 0.05, 0.78];  // Deep purple
const C_SPINK   = [1.0, 0.55, 0.65];   // Soft rose nebulae
const C_RED     = [0.95, 0.18, 0.15];  // Red giant / HII

// Right arm: cool nebulae (young blue stars, reflection nebulae)
const C_CYAN    = [0.0, 0.85, 1.0];    // Bright cyan
const C_BLUE    = [0.2, 0.5, 1.0];     // Young blue stars
const C_DKBLUE  = [0.06, 0.12, 0.48];  // Deep blue
const C_GREEN   = [0.15, 0.92, 0.45];  // Emission nebulae (rare)

// Universal
const C_WHITE   = [0.95, 0.96, 1.0];   // Hot white stars

// Inter-arm: dim older population
const C_IWARM   = [0.55, 0.45, 0.32];  // Warm dim
const C_IDIM    = [0.38, 0.32, 0.25];  // Very dim
const C_OUTER   = [0.32, 0.36, 0.52];  // Faint blue-gray
// ────────────────────────────────────────────────────────────────────

// ─── CUSTOM GLOW SHADER ─────────────────────────────────────────────
const vertexShader = `
  attribute float aSize;
  varying vec3 vColor;
  void main() {
    vColor = color;
    vec4 mvPosition = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mvPosition;
    gl_PointSize = aSize * (440.0 / -mvPosition.z);
  }
`;

const fragmentShader = `
  varying vec3 vColor;
  void main() {
    float r = distance(gl_PointCoord, vec2(0.5));
    if (r > 0.5) discard;
    float strength = 1.0 - (r * 2.0);
    // Bright core + soft halo for photographic star look
    strength = pow(strength, 1.3);
    gl_FragColor = vec4(vColor, strength);
  }
`;
// ────────────────────────────────────────────────────────────────────

interface VortexParticlesProps {
  mouseRef: React.RefObject<{ x: number; y: number }>;
}

/**
 * Realistic galaxy particle system:
 * - Logarithmic spiral arms with Gaussian concentration
 * - Exponential radial density profile (dense core, smooth falloff)
 * - Thin Gaussian disk with flaring at edges
 * - Arm-interarm brightness contrast (dark lanes between arms)
 * - Dust modulation for natural asymmetry
 * - Bright star-forming knots scattered along arms
 * - Sub-arm spurs for organic structure
 * - M51-style companion galaxy and tidal bridge
 */
function VortexParticles({ mouseRef }: VortexParticlesProps) {
  const groupRef = useRef<THREE.Group>(null);
  const pointsRef = useRef<THREE.Points>(null);

  const initialData = useMemo(() => {
    const radii = new Float32Array(PARTICLE_COUNT);
    const initialAngles = new Float32Array(PARTICLE_COUNT);
    const yPositions = new Float32Array(PARTICLE_COUNT);
    const noises = new Float32Array(PARTICLE_COUNT * 2);
    const speedFactors = new Float32Array(PARTICLE_COUNT);
    const particleTypes = new Uint8Array(PARTICLE_COUNT);

    const mainCount = Math.floor(PARTICLE_COUNT * 0.85);
    const bridgeCutoff = Math.floor(mainCount * 0.08);

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      if (i < mainCount) {
        // ─── MAIN GALAXY DISK ────────────────────────────────
        const isBridge = i < bridgeCutoff;

        // Exponential radial distribution: most particles near center
        const u = Math.random();
        let radius = -SCALE_LENGTH * Math.log(1 - u * 0.96);
        if (radius > GALAXY_RADIUS) radius = Math.random() * GALAXY_RADIUS;
        radius = Math.max(0.08, radius);

        const t = radius / GALAXY_RADIUS;

        // Determine arm vs inter-arm placement
        const isInterArm = Math.random() < INTERARM_FRAC;

        let angle: number;
        if (isInterArm) {
          // Inter-arm: uniform random angle (fills dark lanes)
          angle = Math.random() * Math.PI * 2;
        } else {
          // Arm particle: logarithmic spiral with Gaussian scatter
          const arm = Math.floor(Math.random() * SPIRAL_ARMS);
          const armBase = (arm / SPIRAL_ARMS) * Math.PI * 2;
          const spiralOffset = SPIRAL_WINDING * Math.log(1 + radius / SPIRAL_CORE);
          const scatter = gaussRand() * ARM_SIGMA * (1 + t * 0.25);
          angle = armBase + spiralOffset + scatter;

          // 5% chance of sub-arm spur (organic branching structure)
          if (Math.random() < 0.05 && t > 0.25 && t < 0.75) {
            angle += (Math.random() > 0.5 ? 1 : -1) * (0.25 + Math.random() * 0.35);
          }
        }

        // Thin Gaussian vertical profile (flares slightly at edges)
        const scaleHeight = DISK_HEIGHT + radius * DISK_FLARE;
        const y = gaussRand() * scaleHeight;

        // Bridge particles: connect main galaxy arm to companion
        if (isBridge && !isInterArm && t > 0.5) {
          const blend = (t - 0.5) / 0.5;
          const bx = Math.cos(angle) * radius;
          const bz = Math.sin(angle) * radius;
          const bridgedX = THREE.MathUtils.lerp(bx, COMP_X, blend * 0.55);
          const bridgedZ = THREE.MathUtils.lerp(bz, COMP_Z, blend * 0.55);

          radii[i] = Math.sqrt(bridgedX * bridgedX + bridgedZ * bridgedZ);
          initialAngles[i] = Math.atan2(bridgedZ, bridgedX);
          yPositions[i] = THREE.MathUtils.lerp(y, COMP_Y, blend * 0.35);
          noises[i * 2] = gaussRand() * 0.1;
          noises[i * 2 + 1] = gaussRand() * 0.1;
          speedFactors[i] = 1.0 / (radii[i] * 0.45 + 0.3);
          particleTypes[i] = 2;
        } else {
          radii[i] = radius;
          initialAngles[i] = angle;
          yPositions[i] = y;
          // Small Gaussian noise offsets (tighter near center, looser at edges)
          const noiseScale = 0.06 + t * 0.10;
          noises[i * 2] = gaussRand() * noiseScale;
          noises[i * 2 + 1] = gaussRand() * noiseScale;
          speedFactors[i] = 1.0 / (radius * 0.45 + 0.3);
          particleTypes[i] = 0;
        }

      } else {
        // ─── COMPANION GALAXY ──────────────────────────────────
        particleTypes[i] = 1;
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = Math.pow(Math.random(), 1.4) * 1.3;

        const dx = Math.sin(phi) * Math.cos(theta) * r;
        const dy = Math.cos(phi) * r * 0.35;
        const dz = Math.sin(phi) * Math.sin(theta) * r;

        radii[i] = Math.sqrt(dx * dx + dz * dz);
        initialAngles[i] = Math.atan2(dz, dx);
        yPositions[i] = COMP_Y + dy;
        noises[i * 2] = COMP_X;
        noises[i * 2 + 1] = COMP_Z;
        speedFactors[i] = 0.52 / (r * 0.5 + 0.35);
      }
    }
    return { radii, initialAngles, yPositions, noises, speedFactors, particleTypes };
  }, []);

  const [positions, colors, sizes] = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const col = new Float32Array(PARTICLE_COUNT * 3);
    const sz = new Float32Array(PARTICLE_COUNT);

    const { radii, initialAngles, particleTypes } = initialData;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const type = particleTypes[i];

      if (type === 0 || type === 2) {
        // ─── MAIN GALAXY & BRIDGE ──────────────────────────
        const radius = radii[i];
        const angle = initialAngles[i];
        const t = radius / GALAXY_RADIUS;

        // Compute arm proximity: how close is this particle to the nearest arm center?
        let minArmDist = Infinity;
        for (let a = 0; a < SPIRAL_ARMS; a++) {
          const armBase = (a / SPIRAL_ARMS) * Math.PI * 2;
          const armCenter = armBase + SPIRAL_WINDING * Math.log(1 + radius / SPIRAL_CORE);
          const diff = Math.abs(wrapAngle(angle - armCenter));
          if (diff < minArmDist) minArmDist = diff;
        }
        const armProx = Math.exp(-minArmDist * minArmDist / (2 * ARM_SIGMA * ARM_SIGMA));

        // Brightness: bright in arms, dim between, exponential radial fade
        const armBright = 0.28 + armProx * 0.72;
        const radialFade = Math.exp(-t * 0.5) * 0.75 + 0.25;
        // Dust modulation: subtle angular brightness variation (simulates patchy dust)
        const dustMod = 0.88 + 0.12 * Math.sin(angle * 3.5 + radius * 0.7);
        let brightness = armBright * radialFade * dustMod;

        // Rare bright star-forming knots along arms
        const isBrightStar = armProx > 0.5 && Math.random() < 0.025;
        if (isBrightStar) brightness = Math.min(1.0, brightness * 1.6);

        // Color assignment: realistic gradient from warm core to vibrant arms
        let cr: number, cg: number, cb: number;
        const rnd = Math.random();
        const restX = Math.cos(angle) * radius;

        if (t < 0.10) {
          // ── Deep core: warm cream white / golden yellow ──
          const c = rnd > 0.4 ? C_CORE_W : C_CORE_Y;
          cr = c[0]; cg = c[1]; cb = c[2];
        } else if (t < 0.22) {
          // ── Inner bulge: yellow-orange gradient ──
          if (rnd > 0.55)      { cr = C_CORE_Y[0]; cg = C_CORE_Y[1]; cb = C_CORE_Y[2]; }
          else if (rnd > 0.2)  { cr = C_CORE_O[0]; cg = C_CORE_O[1]; cb = C_CORE_O[2]; }
          else                 { cr = C_CORE_W[0]; cg = C_CORE_W[1]; cb = C_CORE_W[2]; }
        } else if (armProx > 0.25) {
          // ── In or near spiral arms: vibrant star-forming colors ──
          if (restX < -0.2) {
            // Left arms: pink / magenta / purple nebulae
            if (rnd > 0.62)      { cr = C_PINK[0];    cg = C_PINK[1];    cb = C_PINK[2]; }
            else if (rnd > 0.38) { cr = C_MAGENTA[0]; cg = C_MAGENTA[1]; cb = C_MAGENTA[2]; }
            else if (rnd > 0.20) { cr = C_PURPLE[0];  cg = C_PURPLE[1];  cb = C_PURPLE[2]; }
            else if (rnd > 0.10) { cr = C_SPINK[0];   cg = C_SPINK[1];   cb = C_SPINK[2]; }
            else if (rnd > 0.04) { cr = C_WHITE[0];   cg = C_WHITE[1];   cb = C_WHITE[2]; }
            else                 { cr = C_RED[0];     cg = C_RED[1];     cb = C_RED[2]; }
          } else if (restX > 0.2) {
            // Right arms: cyan / blue / dark blue nebulae
            if (rnd > 0.58)      { cr = C_CYAN[0];    cg = C_CYAN[1];    cb = C_CYAN[2]; }
            else if (rnd > 0.33) { cr = C_BLUE[0];    cg = C_BLUE[1];    cb = C_BLUE[2]; }
            else if (rnd > 0.16) { cr = C_DKBLUE[0];  cg = C_DKBLUE[1];  cb = C_DKBLUE[2]; }
            else if (rnd > 0.07) { cr = C_WHITE[0];   cg = C_WHITE[1];   cb = C_WHITE[2]; }
            else if (rnd > 0.03) { cr = C_GREEN[0];   cg = C_GREEN[1];   cb = C_GREEN[2]; }
            else                 { cr = C_CORE_W[0];  cg = C_CORE_W[1];  cb = C_CORE_W[2]; }
          } else {
            // Center transition zone: mix of warm and cool
            if (rnd > 0.5)       { cr = C_WHITE[0];   cg = C_WHITE[1];   cb = C_WHITE[2]; }
            else if (rnd > 0.25) { cr = C_CORE_Y[0];  cg = C_CORE_Y[1];  cb = C_CORE_Y[2]; }
            else                 { cr = C_SPINK[0];   cg = C_SPINK[1];   cb = C_SPINK[2]; }
          }
        } else {
          // ── Inter-arm: dim older star population ──
          if (t > 0.7) {
            // Outer inter-arm: very faint blue-gray
            if (rnd > 0.6) { cr = C_OUTER[0]; cg = C_OUTER[1]; cb = C_OUTER[2]; }
            else           { cr = C_IDIM[0];  cg = C_IDIM[1];  cb = C_IDIM[2]; }
          } else {
            if (rnd > 0.55)      { cr = C_IWARM[0]; cg = C_IWARM[1]; cb = C_IWARM[2]; }
            else if (rnd > 0.2)  { cr = C_IDIM[0];  cg = C_IDIM[1];  cb = C_IDIM[2]; }
            else                 { cr = C_OUTER[0]; cg = C_OUTER[1]; cb = C_OUTER[2]; }
          }
        }

        // Apply brightness modulation to color
        col[i3]     = cr * brightness;
        col[i3 + 1] = cg * brightness;
        col[i3 + 2] = cb * brightness;

        // Size: power law distribution with arm and core boosts
        let size = 0.002 + Math.pow(Math.random(), 4.5) * 0.038;
        size *= (0.55 + armProx * 0.55);        // Arm boost
        if (t < 0.12) size *= 1.3;              // Core boost
        if (isBrightStar) size *= 2.0;           // Star-forming knot boost
        size *= (0.8 + (1 - t) * 0.3);          // Edge dimming
        sz[i] = size;

      } else {
        // ─── COMPANION GALAXY ──────────────────────────────
        const r = radii[i];
        const distRatio = r / 1.3;
        const rnd = Math.random();

        // Brightness fades with distance from companion center
        const compBright = Math.exp(-distRatio * 0.8) * 0.6 + 0.4;

        if (distRatio < 0.2) {
          col[i3] = C_CORE_W[0] * compBright;
          col[i3 + 1] = C_CORE_W[1] * compBright;
          col[i3 + 2] = C_CORE_W[2] * compBright;
        } else {
          let cr: number, cg: number, cb: number;
          if (rnd > 0.5)       { cr = C_CYAN[0];    cg = C_CYAN[1];    cb = C_CYAN[2]; }
          else if (rnd > 0.2)  { cr = C_BLUE[0];    cg = C_BLUE[1];    cb = C_BLUE[2]; }
          else                 { cr = C_DKBLUE[0];  cg = C_DKBLUE[1];  cb = C_DKBLUE[2]; }
          col[i3]     = cr * compBright;
          col[i3 + 1] = cg * compBright;
          col[i3 + 2] = cb * compBright;
        }

        sz[i] = 0.003 + Math.pow(Math.random(), 4) * 0.022;
      }
    }
    return [pos, col, sz];
  }, [initialData]);

  useFrame((state) => {
    if (!pointsRef.current) return;
    const time = state.clock.elapsedTime;
    const posArray = pointsRef.current.geometry.attributes.position.array as Float32Array;
    const mouse = mouseRef.current || { x: 0, y: 0 };

    const bhX = mouse.x * 3.5;
    const bhZ = -mouse.y * 2.0;

    const { radii, initialAngles, yPositions, noises, speedFactors, particleTypes } = initialData;

    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const i2 = i * 2;
      const type = particleTypes[i];

      let rx = 0, ry = 0, rz = 0;

      if (type === 0 || type === 2) {
        const radius = radii[i];
        const speedFactor = speedFactors[i];
        const currentAngle = initialAngles[i] + time * ROTATION_BASE * speedFactor;

        if (type === 2) {
          // Bridge particles: blend between main spiral and companion
          const t = Math.max(0, Math.min(1, (radius - 0.08) / GALAXY_RADIUS));
          const blend = Math.max(0, (t - 0.5) / 0.5);

          const origX = Math.cos(currentAngle) * radius;
          const origZ = Math.sin(currentAngle) * radius;

          rx = THREE.MathUtils.lerp(origX, COMP_X, blend * 0.55) + noises[i2];
          rz = THREE.MathUtils.lerp(origZ, COMP_Z, blend * 0.55) + noises[i2 + 1];
          ry = THREE.MathUtils.lerp(yPositions[i], COMP_Y, blend * 0.35);
        } else {
          rx = Math.cos(currentAngle) * radius + noises[i2];
          rz = Math.sin(currentAngle) * radius + noises[i2 + 1];
          ry = yPositions[i];
        }

      } else {
        // Companion galaxy
        const r = radii[i];
        const speedFactor = speedFactors[i];
        const currentAngle = initialAngles[i] + time * 0.075 * speedFactor;
        rx = noises[i2] + Math.cos(currentAngle) * r;
        rz = noises[i2 + 1] + Math.sin(currentAngle) * r;
        ry = yPositions[i];
      }

      // Current position
      let x = posArray[i3];
      let y = posArray[i3 + 1];
      let z = posArray[i3 + 2];

      // Black hole pull (cursor interaction)
      const dx = rx - bhX;
      const dz = rz - bhZ;
      const bhDist = Math.sqrt(dx * dx + dz * dz) + 0.001;

      let fx = 0, fz = 0, fy = 0;

      if (bhDist < BH_PULL_RADIUS) {
        const gravity = BH_STRENGTH / (bhDist * bhDist + 0.15);

        fx = -(dx / bhDist) * gravity;
        fz = -(dz / bhDist) * gravity;

        const tangentialStrength = gravity * 0.85;
        fx += -(dz / bhDist) * tangentialStrength;
        fz +=  (dx / bhDist) * tangentialStrength;

        if (bhDist < BH_EVENT_HORIZON) {
          const collapse = (BH_EVENT_HORIZON - bhDist) / BH_EVENT_HORIZON;
          fy = Math.sin(time * 12 + i * 0.15) * collapse * 0.25;
          fx *= 4.0;
          fz *= 4.0;
        }
      }

      const targetX = rx + fx;
      const targetY = ry + fy;
      const targetZ = rz + fz;

      const lerpStr = 0.085;
      posArray[i3]     += (targetX - x) * lerpStr;
      posArray[i3 + 1] += (targetY - y) * lerpStr * 0.5;
      posArray[i3 + 2] += (targetZ - z) * lerpStr;

      // Subtle vertical breathing
      posArray[i3 + 1] += Math.sin(time * 0.45 + radii[i] * 0.6) * 0.0003;
    }

    pointsRef.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <group ref={groupRef} rotation={[GALAXY_TILT_X, GALAXY_TILT_Y, 0]}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
            count={PARTICLE_COUNT}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
            count={PARTICLE_COUNT}
            array={colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aSize"
            args={[sizes, 1]}
            count={PARTICLE_COUNT}
            array={sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexColors
        />
      </points>
    </group>
  );
}

/**
 * Dense galactic cores for both galaxies.
 * Higher concentration than disk particles for a bright central region.
 */
function GalacticCore() {
  const coreRef = useRef<THREE.Points>(null);
  const mainCount = 15000;
  const companionCount = 5000;
  const totalCount = mainCount + companionCount;

  const [positions, colors, sizes] = useMemo(() => {
    const pos = new Float32Array(totalCount * 3);
    const col = new Float32Array(totalCount * 3);
    const sz = new Float32Array(totalCount);

    // --- Main Core: warm, dense, concentrated ---
    for (let i = 0; i < mainCount; i++) {
      const i3 = i * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.pow(Math.random(), 2.0) * 0.9;

      pos[i3]     = Math.sin(phi) * Math.cos(theta) * r;
      pos[i3 + 1] = Math.cos(phi) * r * 0.28;  // Flattened bulge
      pos[i3 + 2] = Math.sin(phi) * Math.sin(theta) * r;

      sz[i] = 0.004 + Math.random() * 0.022;

      // Brightness gradient: brightest at center
      const distFromCenter = r / 0.9;
      const brightness = 0.6 + (1 - distFromCenter) * 0.4;
      const rnd = Math.random();

      if (rnd > 0.5) {
        col[i3] = C_CORE_W[0] * brightness;
        col[i3 + 1] = C_CORE_W[1] * brightness;
        col[i3 + 2] = C_CORE_W[2] * brightness;
      } else if (rnd > 0.15) {
        col[i3] = C_CORE_Y[0] * brightness;
        col[i3 + 1] = C_CORE_Y[1] * brightness;
        col[i3 + 2] = C_CORE_Y[2] * brightness;
      } else {
        col[i3] = C_CORE_O[0] * brightness;
        col[i3 + 1] = C_CORE_O[1] * brightness;
        col[i3 + 2] = C_CORE_O[2] * brightness;
      }
    }

    // --- Companion Core ---
    for (let i = 0; i < companionCount; i++) {
      const i3 = (mainCount + i) * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = Math.pow(Math.random(), 1.8) * 0.55;

      pos[i3]     = COMP_X + Math.sin(phi) * Math.cos(theta) * r;
      pos[i3 + 1] = COMP_Y + Math.cos(phi) * r * 0.32;
      pos[i3 + 2] = COMP_Z + Math.sin(phi) * Math.sin(theta) * r;

      sz[mainCount + i] = 0.004 + Math.random() * 0.020;

      const brightness = 0.65 + (1 - r / 0.55) * 0.35;
      col[i3]     = C_CORE_W[0] * brightness;
      col[i3 + 1] = C_CORE_W[1] * brightness;
      col[i3 + 2] = C_CORE_W[2] * brightness;
    }

    return [pos, col, sz];
  }, []);

  useFrame((state) => {
    if (!coreRef.current) return;
    coreRef.current.rotation.y = state.clock.elapsedTime * 0.12;
  });

  return (
    <group rotation={[GALAXY_TILT_X, GALAXY_TILT_Y, 0]}>
      <points ref={coreRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
            count={totalCount}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
            count={totalCount}
            array={colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aSize"
            args={[sizes, 1]}
            count={totalCount}
            array={sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexColors
        />
      </points>
    </group>
  );
}

/**
 * Sparse, dim stellar halo wrapping both galaxies.
 * Provides a subtle glow envelope without cluttering the field.
 */
function GalacticHalo() {
  const haloRef = useRef<THREE.Points>(null);
  const mainCount = 2500;
  const companionCount = 1000;
  const totalCount = mainCount + companionCount;

  const [positions, colors, sizes] = useMemo(() => {
    const pos = new Float32Array(totalCount * 3);
    const col = new Float32Array(totalCount * 3);
    const sz = new Float32Array(totalCount);

    // --- Main Halo: sparse, dim, spheroidal ---
    for (let i = 0; i < mainCount; i++) {
      const i3 = i * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 5.0 + Math.random() * 4.0;

      pos[i3]     = Math.sin(phi) * Math.cos(theta) * r;
      pos[i3 + 1] = Math.cos(phi) * r * 0.5;   // More spheroidal than disk
      pos[i3 + 2] = Math.sin(phi) * Math.sin(theta) * r;

      sz[i] = 0.002 + Math.random() * 0.008;

      // Very dim colors, matching galaxy side
      const restX = Math.sin(phi) * Math.cos(theta) * r;
      const dimFactor = 0.22;
      if (restX < 0) {
        col[i3]     = C_PINK[0] * dimFactor;
        col[i3 + 1] = C_PINK[1] * dimFactor;
        col[i3 + 2] = C_PINK[2] * dimFactor;
      } else {
        col[i3]     = C_CYAN[0] * dimFactor;
        col[i3 + 1] = C_CYAN[1] * dimFactor;
        col[i3 + 2] = C_CYAN[2] * dimFactor;
      }
    }

    // --- Companion Halo ---
    for (let i = 0; i < companionCount; i++) {
      const i3 = (mainCount + i) * 3;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 0.8 + Math.random() * 1.6;

      pos[i3]     = COMP_X + Math.sin(phi) * Math.cos(theta) * r;
      pos[i3 + 1] = COMP_Y + Math.cos(phi) * r * 0.45;
      pos[i3 + 2] = COMP_Z + Math.sin(phi) * Math.sin(theta) * r;

      sz[mainCount + i] = 0.002 + Math.random() * 0.008;

      const dimFactor = 0.18;
      col[i3]     = C_CYAN[0] * dimFactor;
      col[i3 + 1] = C_CYAN[1] * dimFactor;
      col[i3 + 2] = C_CYAN[2] * dimFactor;
    }

    return [pos, col, sz];
  }, []);

  useFrame((state) => {
    if (!haloRef.current) return;
    haloRef.current.rotation.y = state.clock.elapsedTime * 0.015;
  });

  return (
    <group rotation={[GALAXY_TILT_X, GALAXY_TILT_Y, 0]}>
      <points ref={haloRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
            count={totalCount}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
            count={totalCount}
            array={colors}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-aSize"
            args={[sizes, 1]}
            count={totalCount}
            array={sizes}
            itemSize={1}
          />
        </bufferGeometry>
        <shaderMaterial
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          vertexColors
        />
      </points>
    </group>
  );
}

/**
 * Camera controller with zoom-in warp effect.
 */
interface CameraControllerProps {
  zoomPhase: string;
}

function CameraController({ zoomPhase }: CameraControllerProps) {
  const { camera } = useThree();

  useFrame(() => {
    if (zoomPhase === "warp") {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.03);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 0.5, 0.03);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, 0.5, 0.025);
    } else if (zoomPhase === "reset") {
      camera.position.x = THREE.MathUtils.lerp(camera.position.x, 0, 0.04);
      camera.position.y = THREE.MathUtils.lerp(camera.position.y, 3.0, 0.04);
      camera.position.z = THREE.MathUtils.lerp(camera.position.z, 5.0, 0.04);
    }
    camera.lookAt(0, 0, 0);
  });

  return null;
}

interface VortexSceneProps {
  mouseRef: React.RefObject<{ x: number; y: number }>;
  zoomPhase: string;
}

export default function VortexScene({ mouseRef, zoomPhase }: VortexSceneProps) {
  return (
    <>
      <ambientLight intensity={0.08} />
      <VortexParticles mouseRef={mouseRef} />
      <GalacticCore />
      <GalacticHalo />
      <CameraController zoomPhase={zoomPhase} />
      <EffectComposer>
        <Bloom
          intensity={2.2}
          luminanceThreshold={0.02}
          luminanceSmoothing={0.92}
        />
      </EffectComposer>
    </>
  );
}
