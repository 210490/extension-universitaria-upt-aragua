"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Environment, Float, Lightformer, Sparkles } from "@react-three/drei";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

/**
 * Hero3D — Representación abstracta de la conexión universidad-comunidad.
 * Red de nodos interconectados + emblema geométrico institucional.
 * Paleta: azul profundo (#0A2540), azul eléctrico (#1D4ED8) y blanco.
 */

const NAVY = "#0A2540";
const BLUE = "#1D4ED8";
const LIGHT_BLUE = "#93C5FD";

function useNodeNetwork(radius = 2.05, detail = 1, threshold = 1.62) {
  return useMemo(() => {
    const base = new THREE.IcosahedronGeometry(radius, detail);
    const positions = base.getAttribute("position");
    const unique: THREE.Vector3[] = [];
    for (let i = 0; i < positions.count; i += 1) {
      const point = new THREE.Vector3().fromBufferAttribute(positions, i);
      if (!unique.some((candidate) => candidate.distanceTo(point) < 0.18)) {
        unique.push(point);
      }
    }
    base.dispose();

    const segments: number[] = [];
    for (let i = 0; i < unique.length; i += 1) {
      for (let j = i + 1; j < unique.length; j += 1) {
        if (unique[i].distanceTo(unique[j]) < threshold) {
          segments.push(...unique[i].toArray(), ...unique[j].toArray());
        }
      }
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(segments, 3));

    return { nodes: unique, geometry };
  }, [radius, detail, threshold]);
}

function NodeNetwork({ animate }: { animate: boolean }) {
  const group = useRef<THREE.Group>(null);
  const { nodes, geometry } = useNodeNetwork();

  useFrame((_state, delta) => {
    if (!animate || !group.current) return;
    group.current.rotation.y += delta * 0.055;
    group.current.rotation.z = Math.sin(Date.now() * 0.00018) * 0.08;
  });

  return (
    <group ref={group}>
      <lineSegments geometry={geometry}>
        <lineBasicMaterial color={BLUE} transparent opacity={0.24} depthWrite={false} />
      </lineSegments>

      {nodes.map((node, index) => (
        <mesh key={index} position={node.toArray()} scale={1}>
          <sphereGeometry args={[index % 7 === 0 ? 0.062 : 0.036, 12, 12]} />
          <meshStandardMaterial
            color={index % 7 === 0 ? LIGHT_BLUE : "#FFFFFF"}
            emissive={index % 7 === 0 ? BLUE : "#BFDBFE"}
            emissiveIntensity={index % 7 === 0 ? 1.4 : 0.35}
            metalness={0.8}
            roughness={0.2}
          />
        </mesh>
      ))}

      <mesh>
        <icosahedronGeometry args={[2.28, 2]} />
        <meshBasicMaterial color="#8FB0EE" wireframe transparent opacity={0.07} />
      </mesh>
    </group>
  );
}

function Emblem({ animate }: { animate: boolean }) {
  const outer = useRef<THREE.Group>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);

  useFrame((_state, delta) => {
    if (!animate) return;
    if (outer.current) outer.current.rotation.y -= delta * 0.18;
    if (ringA.current) ringA.current.rotation.z += delta * 0.12;
    if (ringB.current) ringB.current.rotation.z -= delta * 0.09;
  });

  return (
    <group>
      <Float speed={animate ? 1.15 : 0} rotationIntensity={animate ? 0.3 : 0} floatIntensity={animate ? 0.55 : 0}>
        <group ref={outer}>
          {/* Núcleo metálico */}
          <mesh castShadow>
            <icosahedronGeometry args={[0.92, 0]} />
            <meshStandardMaterial color={NAVY} metalness={0.98} roughness={0.16} envMapIntensity={1.6} />
          </mesh>

          {/* Aristas del emblema */}
          <mesh scale={1.45}>
            <icosahedronGeometry args={[0.92, 1]} />
            <meshBasicMaterial color={BLUE} wireframe transparent opacity={0.42} />
          </mesh>
          <mesh scale={1.72}>
            <icosahedronGeometry args={[0.92, 0]} />
            <meshBasicMaterial color="#FFFFFF" wireframe transparent opacity={0.16} />
          </mesh>

          {/* Núcleo luminoso */}
          <mesh scale={0.42}>
            <sphereGeometry args={[1, 24, 24]} />
            <meshBasicMaterial color={LIGHT_BLUE} transparent opacity={0.9} />
          </mesh>
          <pointLight color={BLUE} intensity={4.5} distance={4.5} />
        </group>
      </Float>

      {/* Anillos orbitales */}
      <mesh ref={ringA} rotation={[Math.PI / 2.35, 0, 0]}>
        <torusGeometry args={[1.92, 0.007, 12, 160]} />
        <meshBasicMaterial color={BLUE} transparent opacity={0.5} />
      </mesh>
      <mesh ref={ringB} rotation={[Math.PI / 1.65, Math.PI / 5, 0]}>
        <torusGeometry args={[2.12, 0.005, 12, 180]} />
        <meshBasicMaterial color="#7FA4F0" transparent opacity={0.35} />
      </mesh>

      {/* Esfera cristalina */}
      <mesh scale={2.62}>
        <sphereGeometry args={[1, 48, 48]} />
        <meshPhysicalMaterial
          color="#DCEBFF"
          transparent
          opacity={0.075}
          roughness={0.06}
          metalness={0.05}
          clearcoat={1}
          clearcoatRoughness={0.08}
          envMapIntensity={1.2}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}

function Scene({ animate }: { animate: boolean }) {
  const root = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (!animate || !root.current) return;
    const targetY = state.pointer.x * 0.42;
    const targetX = -state.pointer.y * 0.3;
    root.current.rotation.y = THREE.MathUtils.damp(root.current.rotation.y, targetY, 2.4, delta);
    root.current.rotation.x = THREE.MathUtils.damp(root.current.rotation.x, targetX, 2.4, delta);
  });

  return (
    <group ref={root}>
      <Emblem animate={animate} />
      <NodeNetwork animate={animate} />
      <Sparkles count={65} scale={7.5} size={2.2} speed={animate ? 0.22 : 0} color={BLUE} opacity={0.35} />

      <ambientLight intensity={0.55} />
      <directionalLight position={[4, 7, 5]} intensity={2.4} color="#FFFFFF" />
      <directionalLight position={[-5, -3, -4]} intensity={1.1} color="#3B82F6" />
      <pointLight position={[0, -3.5, 2.5]} intensity={2} color="#60A5FA" distance={9} />

      <Environment resolution={128} frames={1}>
        <Lightformer intensity={3} position={[0, 5, 5]} scale={[10, 10, 1]} color="#FFFFFF" />
        <Lightformer intensity={1.6} position={[-6, 1, 3]} scale={[8, 8, 1]} color="#DBEAFE" />
        <Lightformer intensity={1.1} position={[6, -2, -3]} scale={[8, 8, 1]} color="#1D4ED8" />
        <Lightformer form="ring" intensity={2} position={[3, 3, -5]} scale={4} color="#60A5FA" />
      </Environment>
    </group>
  );
}

export default function Hero3D() {
  const reduced = useReducedMotion();
  const animate = !reduced;

  return (
    <div className="absolute inset-0 h-full w-full" aria-hidden="true">
      <Canvas
        dpr={[1, 1.75]}
        camera={{ position: [0, 0, 6.6], fov: 42 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
        fallback={
          <div className="flex h-full w-full items-center justify-center">
            <div className="h-56 w-56 rounded-full bg-gradient-to-br from-electrico/20 to-institucional-700/10 blur-2xl" />
          </div>
        }
      >
        <Suspense fallback={null}>
          <Scene animate={animate} />
        </Suspense>
      </Canvas>
    </div>
  );
}
