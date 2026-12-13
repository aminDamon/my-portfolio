"use client";

/* eslint-disable react-hooks/immutability -- the render loop updates GPU buffers imperatively by design (R3F useFrame). */

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { sceneState } from "@/lib/scene-state";
import { useMediaQuery } from "@/lib/use-media-query";

const BONE = "#efece6";
const ACCENT = "#ff5a1f";
const PACKETS = 18;

/** Deterministic PRNG so the network looks identical on every load. */
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function buildNetwork(count: number) {
  const rand = mulberry32(11);
  const golden = Math.PI * (3 - Math.sqrt(5));
  const nodes: THREE.Vector3[] = [];

  for (let i = 0; i < count; i++) {
    const y = 1 - (i / (count - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const theta = i * golden;
    const radius = 3.1 * (0.72 + rand() * 0.55);
    nodes.push(new THREE.Vector3(Math.cos(theta) * r, y, Math.sin(theta) * r).multiplyScalar(radius));
  }

  // Link each node to its two nearest neighbours.
  const edgeKeys = new Set<string>();
  const edges: [number, number][] = [];
  nodes.forEach((node, i) => {
    const nearest = nodes
      .map((other, j) => ({ j, d: node.distanceToSquared(other) }))
      .filter((c) => c.j !== i)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2);
    for (const { j } of nearest) {
      const key = i < j ? `${i}-${j}` : `${j}-${i}`;
      if (!edgeKeys.has(key)) {
        edgeKeys.add(key);
        edges.push([i, j]);
      }
    }
  });

  const nodePositions = new Float32Array(count * 3);
  const accentPositions: number[] = [];
  nodes.forEach((n, i) => {
    nodePositions.set([n.x, n.y, n.z], i * 3);
    if (i % 11 === 0) accentPositions.push(n.x, n.y, n.z);
  });

  const linePositions = new Float32Array(edges.length * 6);
  edges.forEach(([a, b], i) => {
    linePositions.set([nodes[a].x, nodes[a].y, nodes[a].z, nodes[b].x, nodes[b].y, nodes[b].z], i * 6);
  });

  const packets = Array.from({ length: PACKETS }, () => ({
    edge: Math.floor(rand() * edges.length),
    t: rand(),
    speed: 0.25 + rand() * 0.4,
  }));

  return {
    nodes,
    edges,
    packets,
    nodePositions,
    linePositions,
    accentPositions: new Float32Array(accentPositions),
    packetPositions: new Float32Array(PACKETS * 3),
  };
}

function Network({ count }: { count: number }) {
  const group = useRef<THREE.Group>(null);
  const core = useRef<THREE.Mesh>(null);
  const packetAttr = useRef<THREE.BufferAttribute>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const width = useThree((s) => s.size.width);
  const [net] = useState(() => buildNetwork(count));

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove);
    return () => window.removeEventListener("pointermove", onMove);
  }, []);

  useFrame((state, delta) => {
    const g = group.current;
    if (!g) return;
    const p = sceneState.progress;
    const baseX = width > 900 ? 2.5 : 0;

    g.rotation.y += delta * 0.075;
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, pointer.current.y * 0.22 + p * 0.7, 3, delta);
    g.position.x = THREE.MathUtils.damp(g.position.x, baseX + pointer.current.x * 0.35, 3, delta);
    g.position.y = THREE.MathUtils.damp(g.position.y, p * 2.4, 4, delta);
    state.camera.position.z = THREE.MathUtils.damp(state.camera.position.z, 9 + p * 4.5, 3, delta);

    if (core.current) {
      core.current.rotation.x += delta * 0.18;
      core.current.rotation.y -= delta * 0.12;
    }

    // Data packets travelling along random links.
    for (let i = 0; i < net.packets.length; i++) {
      const pk = net.packets[i];
      pk.t += delta * pk.speed;
      if (pk.t > 1) {
        pk.t = 0;
        pk.edge = Math.floor(Math.random() * net.edges.length);
      }
      const [a, b] = net.edges[pk.edge];
      net.packetPositions[i * 3] = THREE.MathUtils.lerp(net.nodes[a].x, net.nodes[b].x, pk.t);
      net.packetPositions[i * 3 + 1] = THREE.MathUtils.lerp(net.nodes[a].y, net.nodes[b].y, pk.t);
      net.packetPositions[i * 3 + 2] = THREE.MathUtils.lerp(net.nodes[a].z, net.nodes[b].z, pk.t);
    }
    if (packetAttr.current) packetAttr.current.needsUpdate = true;
  });

  return (
    <group ref={group}>
      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[net.nodePositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color={BONE} size={0.045} sizeAttenuation transparent opacity={0.85} depthWrite={false} />
      </points>

      <points>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[net.accentPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color={ACCENT} size={0.12} sizeAttenuation transparent opacity={0.95} depthWrite={false} />
      </points>

      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[net.linePositions, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color={BONE} transparent opacity={0.13} depthWrite={false} />
      </lineSegments>

      <points>
        <bufferGeometry>
          <bufferAttribute ref={packetAttr} attach="attributes-position" args={[net.packetPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial color={ACCENT} size={0.09} sizeAttenuation transparent opacity={1} depthWrite={false} />
      </points>

      <mesh ref={core}>
        <icosahedronGeometry args={[1.05, 1]} />
        <meshBasicMaterial color={ACCENT} wireframe transparent opacity={0.45} />
      </mesh>
    </group>
  );
}

export default function HeroScene() {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const small = useMediaQuery("(max-width: 768px)");
  const reduce = useMediaQuery("(prefers-reduced-motion: reduce)");

  // Stop rendering once the hero has scrolled out of view.
  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        frameloop={visible && !reduce ? "always" : "demand"}
        dpr={[1, 1.6]}
        camera={{ position: [0, 0, 9], fov: 45 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <fog attach="fog" args={["#08080a", 8, 17]} />
        <Network key={small ? "s" : "l"} count={small ? 90 : 170} />
      </Canvas>
    </div>
  );
}
