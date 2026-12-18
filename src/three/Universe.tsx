"use client";

/**
 * The universe hub (v9): an open clear capsule with five beads drifting out of it, one bead per
 * world, in the capsule bead colours. "Five parts of one formula." Loaded only on /universe, inside
 * <Stage>, and only on the "full" and "lite" tiers; every other tier sees the SVG twin (CapsuleMap).
 */

import { useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { useRef, useState } from "react";
import * as THREE from "three";
import type { Tier } from "@/lib/quality";
import { WORLDS, type WorldId } from "@/data/universe";

const R = 0.34; // capsule radius
const L = 0.55; // half-shell straight length

/** One half of the capsule: an open tube with a rounded cap at its outer end. */
function HalfShell({ side, colour }: { side: 1 | -1; colour: string }) {
  return (
    <group position={[side * 0.62, 0, 0]} rotation={[0, 0, side === 1 ? -Math.PI / 2 : Math.PI / 2]}>
      <mesh position={[0, L / 2, 0]}>
        <cylinderGeometry args={[R, R, L, 48, 1, true]} />
        <meshStandardMaterial color={colour} transparent opacity={0.16} roughness={0.1} metalness={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      <mesh position={[0, L, 0]}>
        <sphereGeometry args={[R, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={colour} transparent opacity={0.16} roughness={0.1} metalness={0} side={THREE.DoubleSide} depthWrite={false} />
      </mesh>
      {/* Rim, so the open edge reads at a glance. */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[R, 0.008, 8, 64]} />
        <meshStandardMaterial color="#9DB4D6" roughness={0.4} />
      </mesh>
    </group>
  );
}

// Beads sit in a gentle arc in the gap between the two halves.
const SLOTS: [number, number, number][] = [
  [-0.36, 0.3, 0.12],
  [-0.18, -0.2, 0.3],
  [0, 0.36, -0.08],
  [0.2, -0.12, 0.26],
  [0.38, 0.22, 0.02],
];

export function UniverseCapsule({ tier, active, onSelect }: { tier: Tier; active: WorldId | null; onSelect: (id: WorldId) => void }) {
  const group = useRef<THREE.Group>(null);
  const beads = useRef<(THREE.Mesh | null)[]>([]);
  const [hover, setHover] = useState<WorldId | null>(null);
  useFrame((state, dt) => {
    if (tier !== "full") return;
    const t = state.clock.elapsedTime;
    if (group.current && !hover) group.current.rotation.y += dt * 0.08;
    beads.current.forEach((b, i) => {
      if (b) b.position.y = SLOTS[i][1] + Math.sin(t * 0.8 + i * 1.3) * 0.03;
    });
  });
  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[2, 3, 2]} intensity={1.3} castShadow={tier === "full"} />
      <directionalLight position={[-2, -1, 1]} intensity={0.35} />
      <group ref={group} rotation={[0.18, -0.35, 0.08]}>
        <HalfShell side={-1} colour="#DCE7F7" />
        <HalfShell side={1} colour="#DCE7F7" />
        {WORLDS.map((w, i) => {
          const on = active === w.id || hover === w.id;
          return (
            <mesh
              key={w.id}
              ref={(m) => {
                beads.current[i] = m;
              }}
              position={SLOTS[i]}
              scale={on ? 1.25 : 1}
              onClick={(e) => (e.stopPropagation(), onSelect(w.id))}
              onPointerOver={(e) => (e.stopPropagation(), setHover(w.id), (document.body.style.cursor = "pointer"))}
              onPointerOut={() => (setHover(null), (document.body.style.cursor = ""))}
            >
              <sphereGeometry args={[0.105, 32, 32]} />
              <meshStandardMaterial color={w.colour} roughness={0.32} emissive={w.colour} emissiveIntensity={on ? 0.35 : 0.06} />
              <Html center position={[0, 0.17, 0]} distanceFactor={3.2} style={{ pointerEvents: "none" }} zIndexRange={[10, 0]}>
                <span className={`rounded-full px-2 py-0.5 text-[12px] font-medium whitespace-nowrap ${on ? "bg-charcoal text-snow" : "bg-snow/90 text-charcoal"}`}>{w.name}</span>
              </Html>
            </mesh>
          );
        })}
      </group>
      <OrbitControls enablePan={false} enableZoom={false} minPolarAngle={Math.PI * 0.3} maxPolarAngle={Math.PI * 0.7} />
    </>
  );
}
