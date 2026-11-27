"use client";

/**
 * Canvas wrapper shared by every 3D island. Applies the tier's budgets and the R3F performance
 * rules: capped DPR, no rendering while off screen, PerformanceMonitor stepping the tier down on
 * slow frames, and WebGL context loss falling back to the 2D experience.
 */

import { Canvas, type CanvasProps } from "@react-three/fiber";
import { AdaptiveDpr, PerformanceMonitor } from "@react-three/drei";
import { Suspense, useEffect, useRef, useState } from "react";
import { degrade, type Tier } from "@/lib/quality";

export function Stage({ tier, children, className = "", camera, label }: { tier: Tier; children: React.ReactNode; className?: string; camera?: CanvasProps["camera"]; label: string }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if (!wrap.current) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting), { rootMargin: "120px" });
    io.observe(wrap.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className={className} role="img" aria-label={label}>
      <Canvas
        frameloop={visible ? (tier === "full" ? "always" : "demand") : "never"}
        dpr={tier === "full" ? [1, 2] : [1, 1.25]}
        shadows={tier === "full"}
        gl={{ antialias: tier === "full", alpha: true, powerPreference: "high-performance" }}
        camera={camera ?? { position: [0, 1.2, 3.4], fov: 32 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            degrade();
          });
        }}
      >
        <PerformanceMonitor onDecline={() => degrade()} flipflops={2} />
        <AdaptiveDpr pixelated />
        <Suspense fallback={null}>{children}</Suspense>
      </Canvas>
    </div>
  );
}
