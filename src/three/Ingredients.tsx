"use client";

/**
 * Floating ingredient visualisation (Module 8). Each active is a sphere sized by the log of its
 * daily amount and coloured by category, orbiting slowly; tap one to see its dose, form, source
 * and why it's there. The same data renders as a list for every other tier.
 */

import { useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import type { FormulaLine } from "@/data/truth/graph";
import { CATEGORY_COLOUR, NUTRIENTS } from "@/data/truth/nutrients";


export function IngredientOrbit({ lines, selected, onSelect }: { lines: FormulaLine[]; selected: number | null; onSelect: (i: number) => void }) {
  const group = useRef<THREE.Group>(null);
  const [hover, setHover] = useState<number | null>(null);
  const items = useMemo(
    () =>
      lines.map((l, i) => {
        const a = (i / lines.length) * Math.PI * 2;
        const ring = i % 2 ? 0.95 : 0.7;
        const amount = l.unit === "CFU" ? Math.log10(l.amount ?? 1e9) * 40 : l.amount ?? 50;
        const r = 0.05 + Math.min(0.14, Math.log10(Math.max(2, amount)) * 0.03);
        return { pos: [Math.cos(a) * ring, Math.sin(i * 1.7) * 0.35, Math.sin(a) * ring] as [number, number, number], r, colour: CATEGORY_COLOUR[NUTRIENTS[l.nutrient].category] ?? "#ccc" };
      }),
    [lines],
  );
  useFrame((_, dt) => {
    if (group.current && selected == null) group.current.rotation.y += dt * 0.15;
  });
  return (
    <>
      <ambientLight intensity={0.8} />
      <directionalLight position={[2, 3, 2]} intensity={1.2} />
      <group ref={group}>
        {items.map((it, i) => (
          <mesh
            key={i}
            position={it.pos}
            onClick={(e) => (e.stopPropagation(), onSelect(i))}
            onPointerOver={(e) => (e.stopPropagation(), setHover(i))}
            onPointerOut={() => setHover(null)}
            scale={selected === i || hover === i ? 1.3 : 1}
          >
            <sphereGeometry args={[it.r, 24, 24]} />
            <meshStandardMaterial color={it.colour} roughness={0.35} emissive={selected === i ? it.colour : "#000"} emissiveIntensity={selected === i ? 0.4 : 0} />
            {(hover === i || selected === i) && (
              <Html center distanceFactor={4} style={{ pointerEvents: "none" }}>
                <span className="rounded-full bg-charcoal px-2 py-1 text-[11px] whitespace-nowrap text-snow">{lines[i].name.split(/[,(]/)[0]}</span>
              </Html>
            )}
          </mesh>
        ))}
        <mesh>
          <sphereGeometry args={[0.16, 32, 32]} />
          <meshStandardMaterial color="#5e9ff2" roughness={0.3} />
        </mesh>
      </group>
      <OrbitControls enablePan={false} enableZoom={false} />
    </>
  );
}
