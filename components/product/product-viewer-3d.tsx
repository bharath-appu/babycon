"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float, OrbitControls } from "@react-three/drei";
import { Suspense, useRef, useState } from "react";
import type { Group } from "three";

function ClothingMannequin({ accent }: { accent: string }) {
  const ref = useRef<Group>(null);
  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (!ref.current) return;
    ref.current.rotation.y = t * 0.35;
    ref.current.position.y = Math.sin(t * 1.1) * 0.04;
  });
  const fabric = "#efe1d2";
  const skin = "#f1d2be";
  return (
    <group ref={ref} position={[0, -0.75, 0]}>
      <Float speed={1.1} floatIntensity={0.2} rotationIntensity={0.05}>
        <mesh position={[0, 1.95, 0]} castShadow><sphereGeometry args={[0.34, 32, 32]} /><meshStandardMaterial color={skin} roughness={0.7} /></mesh>
        <mesh position={[0, 1.2, 0]} castShadow><capsuleGeometry args={[0.43, 0.75, 12, 20]} /><meshStandardMaterial color={fabric} roughness={0.92} /></mesh>
        <mesh position={[-0.52, 1.3, 0]} rotation={[0, 0, 0.75]} castShadow><capsuleGeometry args={[0.13, 0.38, 8, 14]} /><meshStandardMaterial color={fabric} roughness={0.92} /></mesh>
        <mesh position={[0.52, 1.3, 0]} rotation={[0, 0, -0.75]} castShadow><capsuleGeometry args={[0.13, 0.38, 8, 14]} /><meshStandardMaterial color={fabric} roughness={0.92} /></mesh>
        <mesh position={[-0.18, 0.35, 0]} castShadow><capsuleGeometry args={[0.15, 0.65, 8, 14]} /><meshStandardMaterial color={fabric} roughness={0.92} /></mesh>
        <mesh position={[0.18, 0.35, 0]} castShadow><capsuleGeometry args={[0.15, 0.65, 8, 14]} /><meshStandardMaterial color={fabric} roughness={0.92} /></mesh>
        <mesh position={[0, 1.32, 0.36]} castShadow><circleGeometry args={[0.16, 24]} /><meshStandardMaterial color={accent} roughness={0.85} /></mesh>
      </Float>
    </group>
  );
}

export function ProductViewer3D({ name }: { name: string }) {
  const [enabled, setEnabled] = useState(false);
  const [failed, setFailed] = useState(false);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-[#f3eee6]">
      <div className="flex items-center justify-between gap-3 px-4 py-3">
        <div>
          <p className="text-[10px] font-medium uppercase tracking-[0.18em] text-clay">360° 3D preview</p>
          <p className="text-sm text-muted-foreground">Interactive clothing preview for {name}</p>
        </div>
        <button
          onClick={() => setEnabled((v) => !v)}
          className="rounded-md border border-line bg-cream px-3 py-2 text-[10px] uppercase tracking-[0.14em] text-ink hover:bg-white"
        >
          {enabled ? "Hide 3D" : "Load 3D"}
        </button>
      </div>
      {enabled && !failed ? (
        <div className="h-[380px] w-full">
          <Canvas
            camera={{ position: [0, 1.2, 4.2], fov: 38 }}
            dpr={[1, 1.5]}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener("webglcontextlost", (e) => { e.preventDefault(); setFailed(true); }, { once: true });
            }}
          >
            <color attach="background" args={["#f3eee6"]} />
            <ambientLight intensity={0.9} />
            <directionalLight position={[4, 6, 4]} intensity={1.2} />
            <Suspense fallback={null}>
              <ClothingMannequin accent="#b07a5b" />
              <Environment preset="studio" />
              <ContactShadows position={[0, -0.8, 0]} opacity={0.22} scale={8} blur={2.4} />
            </Suspense>
            <OrbitControls enablePan={false} minDistance={3} maxDistance={6} target={[0, 1, 0]} />
          </Canvas>
        </div>
      ) : (
        <div className="px-4 pb-4 text-[12px] leading-relaxed text-muted-foreground">
          {failed ? "3D preview unavailable on this device. Product photos remain the primary view." : "Load on demand for performance. WebGL devices get an interactive 360° mannequin preview; others keep the photo gallery."}
        </div>
      )}
    </div>
  );
}
