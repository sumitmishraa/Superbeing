"use client";

/**
 * Live product digital twin (Module 6). Procedural pack geometry (carton, stick, melt, bottle, tub)
 * with labels printed onto canvas textures from the catalogue (front: name and need colour; back:
 * every dose). Modes: rotate, front/back, open, tear/pour into a glass, actual size beside a ₹10 coin,
 * and the serving size of water. Pinch / wheel zooms; drag rotates.
 */

import { useFrame } from "@react-three/fiber";
import { OrbitControls, RoundedBox } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { NEED_BY_ID, type Product } from "@/data/products";
import { ROUTINE_META } from "@/data/truth/graph";
import type { Tier } from "@/lib/quality";

/** v9 adds "exploded" (lid, seal and capsules lifted apart) and "usage" (one serving beside water). */
export type TwinMode = "spin" | "front" | "back" | "open" | "pour" | "size" | "serve" | "exploded" | "usage";

function labelTexture(p: Product, side: "front" | "back", w: number, h: number) {
  const scale = 512 / Math.max(w, h);
  const c = document.createElement("canvas");
  c.width = Math.round(w * scale);
  c.height = Math.round(h * scale);
  const g = c.getContext("2d")!;
  const need = NEED_BY_ID[p.need];
  g.fillStyle = "#fbfafb";
  g.fillRect(0, 0, c.width, c.height);
  const pad = c.width * 0.08;
  if (side === "front") {
    g.fillStyle = need.colour;
    g.fillRect(0, 0, c.width, c.height * 0.3);
    g.fillStyle = need.ink;
    g.font = `700 ${c.width * 0.07}px Oswald, 'Arial Narrow', sans-serif`;
    g.fillText("SUPERBEING", pad, c.height * 0.1);
    g.font = `500 ${c.width * 0.05}px Inter, sans-serif`;
    g.fillText(need.short.toUpperCase(), pad, c.height * 0.24);
    g.fillStyle = "#1e1e1e";
    g.font = `700 ${c.width * 0.1}px Oswald, 'Arial Narrow', sans-serif`;
    wrapText(g, p.name.replace(/™|²/g, "").toUpperCase(), pad, c.height * 0.42, c.width - pad * 2, c.width * 0.11);
    g.font = `400 ${c.width * 0.045}px Inter, sans-serif`;
    g.fillStyle = "#4a4a4a";
    g.fillText(p.packCount, pad, c.height * 0.86);
    g.fillStyle = p.diet === "non-veg" ? "#7a3e1d" : "#1e8a3a";
    g.strokeStyle = g.fillStyle;
    g.lineWidth = c.width * 0.008;
    const s = c.width * 0.07;
    g.strokeRect(c.width - pad - s, c.height * 0.82, s, s);
    g.beginPath();
    g.arc(c.width - pad - s / 2, c.height * 0.82 + s / 2, s * 0.25, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = "#f2a13a";
    g.fillRect(0, c.height * 0.94, c.width, c.height * 0.06);
  } else {
    g.fillStyle = "#1e1e1e";
    g.font = `700 ${c.width * 0.06}px Oswald, 'Arial Narrow', sans-serif`;
    g.fillText("EVERY DOSE ON THE LABEL", pad, c.height * 0.08);
    g.font = `400 ${Math.max(9, c.width * 0.032)}px Inter, sans-serif`;
    let y = c.height * 0.14;
    const lh = Math.max(11, c.width * 0.042);
    for (const grp of p.formula) {
      for (const it of grp.items) {
        if (y > c.height * 0.9) break;
        g.fillStyle = "#4a4a4a";
        const name = it.name.length > 34 ? it.name.slice(0, 33) + "…" : it.name;
        g.fillText(name, pad, y);
        g.fillStyle = "#1e1e1e";
        const dw = g.measureText(it.dose).width;
        g.fillText(it.dose, c.width - pad - dw, y);
        y += lh;
      }
    }
    g.fillStyle = need.colour;
    g.fillRect(0, c.height * 0.95, c.width, c.height * 0.05);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function wrapText(g: CanvasRenderingContext2D, text: string, x: number, y: number, max: number, lh: number) {
  let line = "";
  for (const w of text.split(" ")) {
    const t = line ? `${line} ${w}` : w;
    if (g.measureText(t).width > max && line) {
      g.fillText(line, x, y);
      y += lh;
      line = w;
    } else line = t;
  }
  g.fillText(line, x, y);
}

const DIMS: Record<Product["shape"], [number, number, number]> = {
  carton: [0.8, 1.12, 0.3],
  stick: [0.26, 1.25, 0.03],
  melt: [0.58, 0.78, 0.025],
  bottle: [0.3, 0.78, 0.3],
  tub: [0.42, 0.56, 0.42],
};

const hash = (x: number) => {
  const s = Math.sin(x * 12.9898 + 78.233) * 43758.5453;
  return s - Math.floor(s);
};

/** Powder particles falling into a glass (instanced, ~240 points). */
function Pour({ colour, active }: { colour: string; active: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const n = 240;
  // Deterministic pseudo-random spread (render must stay pure).
  const seeds = useMemo(() => Array.from({ length: n }, (_, i) => [hash(i), hash(i + 0.37) * 0.06 - 0.03, hash(i + 0.71) * 0.06 - 0.03]), []);
  const t0 = useRef(0);
  const m = useMemo(() => new THREE.Matrix4(), []);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    if (!active) {
      t0.current = clock.elapsedTime;
      mesh.current.visible = false;
      return;
    }
    mesh.current.visible = true;
    const t = clock.elapsedTime - t0.current;
    seeds.forEach(([d, x, z], i) => {
      const life = (t * 0.9 + d) % 1;
      const y = 0.55 - life * 1.0;
      m.makeTranslation(0.42 + x * (1 + life * 2), Math.max(-0.38, y), z * (1 + life * 2));
      mesh.current!.setMatrixAt(i, m);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });
  return (
    <instancedMesh ref={mesh} args={[undefined, undefined, n]}>
      <sphereGeometry args={[0.008, 5, 5]} />
      <meshLambertMaterial color={colour} />
    </instancedMesh>
  );
}

function Glass({ fill }: { fill: number }) {
  const water = useRef<THREE.Mesh>(null);
  useFrame((_, dt) => {
    if (!water.current) return;
    const want = Math.max(0.001, fill);
    water.current.scale.y = THREE.MathUtils.lerp(water.current.scale.y, want, Math.min(1, dt * 2));
    water.current.position.y = -0.42 + (0.5 * water.current.scale.y) / 2;
  });
  // A 250ml tumbler is ~7cm wide, ~12cm tall: 1 world unit ≈ 25cm here.
  const h = 0.5;
  return (
    <group position={[0.42, 0, 0]}>
      <mesh position={[0, -0.42 + h / 2, 0]}>
        <cylinderGeometry args={[0.15, 0.13, h, 40, 1, true]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.25} roughness={0.05} side={THREE.DoubleSide} />
      </mesh>
      <mesh ref={water} scale={[1, 0.001, 1]}>
        <cylinderGeometry args={[0.142, 0.125, h, 40]} />
        <meshPhysicalMaterial color="#cfe6ec" transparent opacity={0.6} roughness={0.1} />
      </mesh>
    </group>
  );
}

export function PackTwin({ product: p, mode, tier }: { product: Product; mode: TwinMode; tier: Tier }) {
  const group = useRef<THREE.Group>(null);
  const lid = useRef<THREE.Group>(null);
  const strip = useRef<THREE.Group>(null);
  const [w, h, d] = DIMS[p.shape];
  const front = useMemo(() => labelTexture(p, "front", p.shape === "bottle" || p.shape === "tub" ? w * Math.PI * 2 * 0.5 : w, h), [p, w, h]);
  const back = useMemo(() => labelTexture(p, "back", p.shape === "bottle" || p.shape === "tub" ? w * Math.PI * 2 * 0.5 : w, h), [p, w, h]);
  useEffect(() => () => (front.dispose(), back.dispose()), [front, back]);
  const need = NEED_BY_ID[p.need];
  const meta = ROUTINE_META[p.slug];
  const ml = meta?.needsWater ?? 0;
  const side = useMemo(() => new THREE.MeshStandardMaterial({ color: need.shade, roughness: 0.6 }), [need.shade]);
  const frontMat = useMemo(() => new THREE.MeshStandardMaterial({ map: front, roughness: 0.45 }), [front]);
  const backMat = useMemo(() => new THREE.MeshStandardMaterial({ map: back, roughness: 0.45 }), [back]);
  const isTub = p.shape === "bottle" || p.shape === "tub";
  const sachet = p.shape === "stick" || p.shape === "melt" || p.shape === "carton";
  const lidY = isTub ? h / 2 : h / 2 - 0.03;

  useFrame((_, dt) => {
    const g = group.current;
    if (!g) return;
    const k = Math.min(1, dt * 4);
    const wantRot = mode === "back" ? Math.PI : mode === "front" || mode === "size" || mode === "serve" || mode === "usage" ? 0 : mode === "exploded" ? -0.35 : mode === "pour" || mode === "open" ? -0.5 : g.rotation.y + dt * 0.5;
    g.rotation.y = mode === "spin" ? wantRot : THREE.MathUtils.lerp(g.rotation.y, wantRot, k);
    const wantX = mode === "pour" ? -0.35 : mode === "size" ? -0.45 : mode === "serve" || mode === "usage" ? -0.3 : 0;
    g.position.y = THREE.MathUtils.lerp(g.position.y, mode === "exploded" ? -0.18 : 0, k);
    g.position.x = THREE.MathUtils.lerp(g.position.x, wantX, k);
    const tilt = mode === "pour" && sachet ? -2.2 : 0;
    g.rotation.z = THREE.MathUtils.lerp(g.rotation.z, tilt, Math.min(1, dt * 2.5));
    const shrink = mode === "size" ? 0.45 : 1;
    g.scale.setScalar(THREE.MathUtils.lerp(g.scale.x, shrink, k));
    if (lid.current) {
      lid.current.rotation.x = THREE.MathUtils.lerp(lid.current.rotation.x, mode === "open" || mode === "pour" ? -1.9 : 0, k);
      // Exploded view lifts the lid straight up instead of hinging it.
      lid.current.position.y = THREE.MathUtils.lerp(lid.current.position.y, lidY + (mode === "exploded" ? 0.5 : 0), k);
    }
    if (strip.current) {
      const open = mode === "open" || mode === "pour";
      strip.current.position.y = THREE.MathUtils.lerp(strip.current.position.y, open ? h / 2 + 0.18 : h / 2 - 0.04, k);
      strip.current.rotation.z = THREE.MathUtils.lerp(strip.current.rotation.z, open ? 0.6 : 0, k);
    }
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[2, 3, 3]} intensity={1.5} castShadow={tier === "full"} />
      <directionalLight position={[-3, 1, -2]} intensity={0.5} />

      <group ref={group}>
        {p.shape === "carton" && (
          <group>
            <mesh castShadow material={[side, side, side, side, frontMat, backMat]}>
              <boxGeometry args={[w, h - 0.06, d]} />
            </mesh>
            {/* Lid hinged at the back edge. */}
            <group ref={lid} position={[0, h / 2 - 0.03, -d / 2]}>
              <mesh position={[0, 0.015, d / 2]} material={side}>
                <boxGeometry args={[w, 0.03, d]} />
              </mesh>
            </group>
          </group>
        )}
        {(p.shape === "stick" || p.shape === "melt") && (
          <group>
            <RoundedBox args={[w, h - 0.08, d]} radius={0.01} smoothness={2} castShadow>
              <meshStandardMaterial attach="material" color="#fbfafb" />
            </RoundedBox>
            <mesh position={[0, 0, d / 2 + 0.0005]}>
              <planeGeometry args={[w * 0.98, h - 0.1]} />
              <meshStandardMaterial map={front} roughness={0.5} />
            </mesh>
            <mesh position={[0, 0, -d / 2 - 0.0005]} rotation={[0, Math.PI, 0]}>
              <planeGeometry args={[w * 0.98, h - 0.1]} />
              <meshStandardMaterial map={back} roughness={0.5} />
            </mesh>
            {/* Tear strip with crimp */}
            <group ref={strip} position={[0, h / 2 - 0.04, 0]}>
              <mesh>
                <boxGeometry args={[w, 0.07, d * 0.8]} />
                <meshStandardMaterial color={need.colour} />
              </mesh>
            </group>
            <mesh position={[0, -h / 2 + 0.035, 0]}>
              <boxGeometry args={[w, 0.07, d * 0.8]} />
              <meshStandardMaterial color={need.colour} />
            </mesh>
          </group>
        )}
        {isTub && (
          <group>
            <mesh castShadow>
              <cylinderGeometry args={[w, w, h, 64, 1, true]} />
              <meshStandardMaterial map={front} roughness={0.35} side={THREE.DoubleSide} />
            </mesh>
            <mesh position={[0, -h / 2, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <circleGeometry args={[w, 48]} />
              <meshStandardMaterial color="#f6f4f5" />
            </mesh>
            <group ref={lid} position={[0, h / 2, -w]}>
              <mesh position={[0, 0.07, w]} castShadow>
                <cylinderGeometry args={[w * 0.72, w * 0.72, 0.14, 48]} />
                <meshStandardMaterial color="#1e1e1e" roughness={0.6} />
              </mesh>
            </group>
          </group>
        )}
      </group>

      {/* Actual size: formats shown at real relative scale beside a ₹10 coin (27mm). 1 unit = 10cm. */}
      {mode === "size" && (
        <group position={[0.45, -0.1, 0.1]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0.18, 0, 0]}>
            <cylinderGeometry args={[0.135, 0.135, 0.02, 48]} />
            <meshStandardMaterial color="#c8a75a" metalness={0.7} roughness={0.35} />
          </mesh>
          {meta?.format === "tablet" && (
            <mesh rotation={[Math.PI / 2, 0, Math.PI / 2]} position={[-0.12, 0, 0]}>
              <capsuleGeometry args={[0.042, 0.1, 6, 16]} />
              <meshStandardMaterial color={need.colour} roughness={0.4} />
            </mesh>
          )}
          {meta?.format === "softgel" && (
            <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.12, 0, 0]} scale={[1, 1, 0.75]}>
              <capsuleGeometry args={[0.05, 0.11, 8, 20]} />
              <meshPhysicalMaterial color="#e0a23b" transmission={tier === "full" ? 0.6 : 0} roughness={0.15} transparent opacity={0.9} />
            </mesh>
          )}
        </group>
      )}

      {/* Exploded: foil seal and three capsules float between the lifted lid and the bottle. */}
      {mode === "exploded" && isTub && (
        <group position={[0, h / 2 + 0.05, 0]}>
          <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <circleGeometry args={[w * 0.96, 48]} />
            <meshStandardMaterial color="#d9dde3" metalness={0.8} roughness={0.3} side={THREE.DoubleSide} />
          </mesh>
          {[-0.09, 0, 0.09].map((x, i) => (
            <mesh key={x} position={[x, 0.18 + (i % 2) * 0.05, 0.04]} rotation={[0, 0, Math.PI / 2 + (i - 1) * 0.4]}>
              <capsuleGeometry args={[0.03, 0.07, 6, 16]} />
              <meshStandardMaterial color={need.colour} roughness={0.35} />
            </mesh>
          ))}
        </group>
      )}
      {/* Usage: one serving on the counter beside a glass of water. */}
      {mode === "usage" && (
        <group position={[0.12, -0.39, 0.25]}>
          <mesh rotation={[0, 0.3, Math.PI / 2]}>
            <capsuleGeometry args={[0.03, 0.07, 6, 16]} />
            <meshStandardMaterial color={need.colour} roughness={0.35} />
          </mesh>
        </group>
      )}
      {mode === "usage" && <Glass fill={0.8} />}
      {(mode === "pour" || mode === "serve") && <Glass fill={mode === "serve" || mode === "pour" ? Math.min(1, (ml || 200) / 250) : 0} />}
      {sachet && <Pour colour={need.colour} active={mode === "pour"} />}

      <OrbitControls enablePan={false} enableZoom minDistance={1.4} maxDistance={4} autoRotate={false} />
    </>
  );
}
