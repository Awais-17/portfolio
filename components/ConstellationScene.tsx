"use client";

import React, { useRef, useMemo, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { EffectComposer, Bloom } from "@react-three/postprocessing";
import * as THREE from "three";
import { COLORS, NODES } from "@/lib/data";
// Galaxy palette for topology elements
const TOPOLOGY_PALETTE = ["#ff1e8c","#00d5ff","#27e85c","#fffa00","#ffffff"];
import type { NodeId } from "@/lib/data";

interface ConstellationNodeProps {
  node: typeof NODES[number];
  index: number;
  isHovered: boolean;
  onHover: (id: NodeId | null) => void;
  onSelect: (id: NodeId) => void;
}

function ConstellationNode({ node, index, isHovered, onHover, onSelect }: ConstellationNodeProps) {
  const groupRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);
  const orbitRadius = 2.5;
  const nodeColor = useMemo(() => TOPOLOGY_PALETTE[index % TOPOLOGY_PALETTE.length], [index]);

  const position = useMemo(() => {
    return new THREE.Vector3(
      Math.cos(node.angle) * orbitRadius,
      Math.sin(node.angle) * orbitRadius,
      0
    );
  }, [node.angle]);

  const nodeParticles = useMemo(() => {
    const count = isHovered ? 150 : 50;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r = Math.random() * 0.4 + 0.1;
      const a = Math.random() * Math.PI * 2;
      pos[i3] = Math.cos(a) * r;
      pos[i3 + 1] = Math.sin(a) * r;
      pos[i3 + 2] = (Math.random() - 0.5) * 0.2;
    }
    return pos;
  }, [isHovered]);

  useFrame((state) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;
    groupRef.current.position.copy(position);
    groupRef.current.rotation.z = time * 0.3;

    if (particlesRef.current) {
      particlesRef.current.rotation.z = -time * 0.5;
    }
  });

  return (
    <group
      ref={groupRef}
      onPointerOver={() => onHover(node.id)}
      onPointerOut={() => onHover(null)}
      onClick={() => onSelect(node.id)}
    >
      <mesh>
        <sphereGeometry args={[isHovered ? 0.12 : 0.08, 16, 16]} />
        <meshBasicMaterial color={nodeColor} transparent opacity={0.9} />
      </mesh>
      <mesh>
        <ringGeometry args={[0.15, 0.17, 32]} />
        <meshBasicMaterial
          color={nodeColor}
          transparent
          opacity={0.4}
          side={THREE.DoubleSide}
        />
      </mesh>
      <points ref={particlesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[nodeParticles, 3]}
            count={nodeParticles.length / 3}
            array={nodeParticles}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.02}
          color={nodeColor}
          transparent
          opacity={0.6}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

interface ConstellationCoreProps {
  onSelectNode: (id: NodeId) => void;
  hoveredNode: NodeId | null;
  onHover: (id: NodeId | null) => void;
}

function ConstellationCore({ onSelectNode, hoveredNode, onHover }: ConstellationCoreProps) {
  const coreRef = useRef<THREE.Group>(null);
  const linesRef = useRef<THREE.LineSegments>(null);
  const orbitRadius = 2.5;

  const coreParticles = useMemo(() => {
    const count = 300;
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const r = Math.random() * 0.3;
      const a = Math.random() * Math.PI * 2;
      pos[i3] = Math.cos(a) * r;
      pos[i3 + 1] = Math.sin(a) * r;
      pos[i3 + 2] = (Math.random() - 0.5) * 0.1;
    }
    return pos;
  }, []);

  const linePositions = useMemo(() => {
    const positions: number[] = [];
    NODES.forEach((node) => {
      const x = Math.cos(node.angle) * orbitRadius;
      const y = Math.sin(node.angle) * orbitRadius;
      positions.push(0, 0, 0, x, y, 0);
    });
    return new Float32Array(positions);
  }, []);

  useFrame((state) => {
    if (coreRef.current) {
      coreRef.current.rotation.z = state.clock.elapsedTime * 0.2;
    }
  });

  return (
    <>
      <ambientLight intensity={0.2} />
      <group ref={coreRef}>
        <mesh>
          <sphereGeometry args={[0.15, 32, 32]} />
          <meshBasicMaterial color={COLORS.neonGreen} transparent opacity={0.8} />
        </mesh>
        <points>
          <bufferGeometry>
            <bufferAttribute
              attach="attributes-position"
              args={[coreParticles, 3]}
              count={coreParticles.length / 3}
              array={coreParticles}
              itemSize={3}
            />
          </bufferGeometry>
          <pointsMaterial
            size={0.025}
            color={COLORS.neonGreen}
            transparent
            opacity={0.7}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </points>
      </group>
      <lineSegments ref={linesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[linePositions, 3]}
            count={linePositions.length / 3}
            array={linePositions}
            itemSize={3}
          />
        </bufferGeometry>
        <lineBasicMaterial color={TOPOLOGY_PALETTE[0]} transparent opacity={0.2} />
      </lineSegments>
      {NODES.map((node, i) => (
        <ConstellationNode
          key={node.id}
          node={node}
          index={i}
          onSelect={onSelectNode}
          isHovered={hoveredNode === node.id}
          onHover={onHover}
        />
      ))}
      <EffectComposer>
        <Bloom intensity={2} luminanceThreshold={0.1} luminanceSmoothing={0.9} />
      </EffectComposer>
    </>
  );
}

interface ConstellationSceneProps {
  onSelectNode: (id: NodeId) => void;
}

export default function ConstellationScene({ onSelectNode }: ConstellationSceneProps) {
  const [hoveredNode, setHoveredNode] = useState<NodeId | null>(null);

  return (
    <Canvas
      camera={{ position: [0, 0, 6], fov: 60 }}
      gl={{ antialias: true, alpha: true }}
      dpr={[1, 2]}
    >
      <ConstellationCore
        onSelectNode={onSelectNode}
        hoveredNode={hoveredNode}
        onHover={setHoveredNode}
      />
    </Canvas>
  );
}
