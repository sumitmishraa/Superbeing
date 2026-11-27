"use client";

/**
 * The 3D Body Explorer's "AI human": a procedural, gender-neutral figure (lathe + capsule
 * geometry, no licensed model) drawn with a hologram shader: fresnel rim light, fine scan lines,
 * a light sweep travelling up the body, and a glow that gathers around the selected zone. It
 * stands on two slowly turning rings in a field of particles. Hotspots name themselves on hover;
 * tapping one calls onSelect and the camera glides in. Idle, the figure turns slowly on its own.
 */

import { useFrame, useThree } from "@react-three/fiber";
import { Html, OrbitControls, Sparkles } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { ZONES, type ZoneId } from "@/data/truth/goals";
import type { Tier } from "@/lib/quality";

const MINT = new THREE.Color("#8fe3c8");
const SAFFRON = new THREE.Color("#f2a13a");

const holoVertex = /* glsl */ `
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    vec4 w = modelMatrix * vec4(position, 1.0);
    vWorld = w.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    gl_Position = projectionMatrix * viewMatrix * w;
  }
`;
const holoFragment = /* glsl */ `
  uniform float uTime;
  uniform vec3 uBase;
  uniform vec3 uHot;
  uniform vec3 uFocus;
  uniform float uFocusAmt;
  varying vec3 vWorld;
  varying vec3 vNormalW;
  void main() {
    vec3 view = normalize(cameraPosition - vWorld);
    float fres = pow(1.0 - clamp(dot(normalize(vNormalW), view), 0.0, 1.0), 2.4);
    float lines = smoothstep(0.42, 0.5, abs(fract(vWorld.y * 46.0 - uTime * 0.5) - 0.5));
    float sweepY = mod(uTime * 0.38, 2.4) - 0.2;
    float sweep = exp(-pow((vWorld.y - sweepY) * 9.0, 2.0));
    float focus = uFocusAmt * exp(-distance(vWorld, uFocus) * 7.0);
    vec3 col = uBase * (0.16 + fres * 0.95) + uBase * lines * 0.08 + uHot * (sweep * 0.45 + focus * 1.1);
    float alpha = clamp(0.22 + fres * 0.7 + lines * 0.05 + sweep * 0.25 + focus * 0.7, 0.0, 1.0);
    gl_FragColor = vec4(col, alpha);
  }
`;

function torsoGeometry() {
  // Radius against height, hips to shoulders; flattened front-to-back by the mesh scale.
  const pts = [
    [0.001, 0.9], [0.14, 0.905], [0.178, 0.95], [0.183, 1.02], [0.158, 1.1], [0.15, 1.16], [0.165, 1.26], [0.196, 1.36], [0.212, 1.42], [0.19, 1.46], [0.12, 1.49], [0.05, 1.51], [0.045, 1.55], [0.045, 1.58],
  ].map(([r, y]) => new THREE.Vector2(r, y));
  return new THREE.LatheGeometry(pts, 56);
}

function Limb({ from, to, r, material }: { from: [number, number, number]; to: [number, number, number]; r: number; material: THREE.Material }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    const q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { position: a.add(b).multiplyScalar(0.5), quaternion: q, length: dir.length() };
  }, [from, to]);
  return (
    <mesh position={position} quaternion={quaternion} material={material}>
      <capsuleGeometry args={[r, Math.max(0.01, length - r * 2), 8, 20]} />
    </mesh>
  );
}

function Hotspot({ id, label, position, active, onSelect, tier }: { id: ZoneId; label: string; position: [number, number, number]; active: boolean; onSelect: (z: ZoneId) => void; tier: Tier }) {
  const ring = useRef<THREE.Mesh>(null);
  const [hover, setHover] = useState(false);
  useFrame(({ clock, camera }) => {
    if (!ring.current) return;
    ring.current.quaternion.copy(camera.quaternion);
    const t = (clock.elapsedTime * 0.7 + position[1]) % 1;
    ring.current.scale.setScalar(1 + t * 1.8);
    (ring.current.material as THREE.MeshBasicMaterial).opacity = (1 - t) * (active || hover ? 0.9 : 0.55);
  });
  const on = active || hover;
  return (
    <group position={position}>
      <mesh
        onClick={(e) => (e.stopPropagation(), onSelect(id))}
        onPointerOver={(e) => (e.stopPropagation(), setHover(true), (document.body.style.cursor = "pointer"))}
        onPointerOut={() => (setHover(false), (document.body.style.cursor = ""))}
        scale={on ? 1.5 : 1}
      >
        <sphereGeometry args={[0.026, 20, 20]} />
        <meshBasicMaterial color={on ? "#ffd59a" : SAFFRON} toneMapped={false} />
      </mesh>
      {tier !== "lite" && (
        <mesh ref={ring}>
          <ringGeometry args={[0.03, 0.038, 40]} />
          <meshBasicMaterial color={SAFFRON} transparent depthWrite={false} side={THREE.DoubleSide} toneMapped={false} />
        </mesh>
      )}
      {/* Generous invisible hit area for fingers */}
      <mesh onClick={(e) => (e.stopPropagation(), onSelect(id))} visible={false}>
        <sphereGeometry args={[0.08, 8, 8]} />
      </mesh>
      {on && (
        <Html center position={[0, 0.075, 0]} zIndexRange={[20, 0]} style={{ pointerEvents: "none" }}>
          <span className="rounded-full bg-snow px-2.5 py-1 text-[0.6875rem] font-semibold whitespace-nowrap text-charcoal shadow-lg">{label}</span>
        </Html>
      )}
    </group>
  );
}

export function BodyScene({ tier, active, onSelect, scrollProgress }: { tier: Tier; active: ZoneId | null; onSelect: (z: ZoneId) => void; scrollProgress?: React.RefObject<number> }) {
  const group = useRef<THREE.Group>(null);
  const rings = useRef<THREE.Group>(null);
  const { camera } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);
  const torso = useMemo(() => torsoGeometry(), []);
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: holoVertex,
        fragmentShader: holoFragment,
        uniforms: {
          uTime: { value: 0 },
          uBase: { value: MINT.clone() },
          uHot: { value: SAFFRON.clone() },
          uFocus: { value: new THREE.Vector3(0, 1.2, 0) },
          uFocusAmt: { value: 0 },
        },
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );
  // Uniforms change every frame, so the material is reached through a ref (never a render value).
  const mat = useRef(material);
  const target = useRef(new THREE.Vector3(0, 1.0, 0));
  const idle = useRef(0);

  useFrame(({ clock }, dt) => {
    const z = active ? ZONES.find((x) => x.id === active) : null;
    const u = mat.current.uniforms;
    u.uTime.value = clock.elapsedTime;
    // The glow gathers on the chosen zone and fades out when none is chosen.
    if (z) u.uFocus.value.lerp(new THREE.Vector3(z.side, z.h, 0.08), Math.min(1, dt * 6));
    u.uFocusAmt.value = THREE.MathUtils.lerp(u.uFocusAmt.value, z ? 1 : 0, Math.min(1, dt * 3));

    const scroll = scrollProgress?.current ?? 0;
    const wantY = z ? z.h : 1.0 + scroll * 0.15;
    const wantDist = z ? 1.75 : 3.6 - scroll * 0.5;
    target.current.lerp(new THREE.Vector3(z ? z.side * 0.5 : 0, wantY, 0), Math.min(1, dt * 3));
    const c = controls.current;
    if (c) {
      c.target.copy(target.current);
      const dir = camera.position.clone().sub(target.current).normalize();
      camera.position.lerp(target.current.clone().add(dir.multiplyScalar(wantDist)), Math.min(1, dt * 2.5));
      // Turn slowly by itself only when nothing is selected and nobody is dragging.
      idle.current += dt;
      c.autoRotate = !z && idle.current > 1.5;
      c.update();
    }
    if (group.current) group.current.position.y = Math.sin(clock.elapsedTime * 1.1) * 0.012;
    if (rings.current) rings.current.rotation.y += dt * 0.25;
  });

  const L = (from: [number, number, number], to: [number, number, number], r: number) => <Limb from={from} to={to} r={r} material={material} />;

  return (
    <>
      <group ref={group}>
        {/* Head */}
        <mesh position={[0, 1.69, 0]} material={material} scale={[0.9, 1.1, 0.98]}>
          <sphereGeometry args={[0.105, 48, 36]} />
        </mesh>
        <mesh geometry={torso} material={material} scale={[1, 1, 0.62]} />
        {/* Arms, hands */}
        {L([-0.212, 1.41, 0], [-0.29, 1.1, 0.02], 0.047)}
        {L([-0.29, 1.1, 0.02], [-0.32, 0.82, 0.07], 0.039)}
        {L([0.212, 1.41, 0], [0.29, 1.1, 0.02], 0.047)}
        {L([0.29, 1.1, 0.02], [0.32, 0.82, 0.07], 0.039)}
        <mesh position={[-0.325, 0.76, 0.08]} material={material} scale={[0.8, 1.25, 0.55]}>
          <sphereGeometry args={[0.042, 24, 18]} />
        </mesh>
        <mesh position={[0.325, 0.76, 0.08]} material={material} scale={[0.8, 1.25, 0.55]}>
          <sphereGeometry args={[0.042, 24, 18]} />
        </mesh>
        {/* Legs, feet */}
        {L([-0.09, 0.95, 0], [-0.1, 0.5, 0.01], 0.074)}
        {L([-0.1, 0.5, 0.01], [-0.1, 0.08, -0.01], 0.056)}
        {L([0.09, 0.95, 0], [0.1, 0.5, 0.01], 0.074)}
        {L([0.1, 0.5, 0.01], [0.1, 0.08, -0.01], 0.056)}
        <mesh position={[-0.1, 0.03, 0.04]} material={material} scale={[0.7, 0.45, 1.5]}>
          <sphereGeometry args={[0.055, 20, 14]} />
        </mesh>
        <mesh position={[0.1, 0.03, 0.04]} material={material} scale={[0.7, 0.45, 1.5]}>
          <sphereGeometry args={[0.055, 20, 14]} />
        </mesh>

        {ZONES.map((z) => (
          <Hotspot
            key={z.id}
            id={z.id}
            label={z.label}
            tier={tier}
            active={active === z.id}
            onSelect={onSelect}
            position={[z.side, z.h, z.id === "hair" || z.id === "sleep" ? 0.07 : z.id === "brain" ? 0.11 : 0.13]}
          />
        ))}
      </group>

      {/* Base: two turning rings and a soft glow disc */}
      <group ref={rings} position={[0, 0.005, 0]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.42, 0.425, 96]} />
          <meshBasicMaterial color={MINT} transparent opacity={0.6} toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[0.55, 0.553, 96, 1, 0, Math.PI * 1.4]} />
          <meshBasicMaterial color={SAFFRON} transparent opacity={0.7} toneMapped={false} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.4, 64]} />
          <meshBasicMaterial color={MINT} transparent opacity={0.08} depthWrite={false} toneMapped={false} />
        </mesh>
      </group>
      {tier !== "lite" && <Sparkles count={70} scale={[1.6, 2.1, 1.2]} position={[0, 1.0, 0]} size={2.2} speed={0.25} opacity={0.6} color={MINT} />}

      <OrbitControls
        ref={controls}
        enablePan={false}
        enableZoom={false}
        autoRotateSpeed={0.9}
        minPolarAngle={Math.PI / 2.7}
        maxPolarAngle={Math.PI / 1.9}
        rotateSpeed={0.6}
        onStart={() => (idle.current = 0)}
      />
    </>
  );
}
