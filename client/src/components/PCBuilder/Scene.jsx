import React from "react";
import { Canvas } from "@react-three/fiber";
import { OrbitControls, ContactShadows, Environment } from "@react-three/drei";
import Motherboard from "./Motherboard";

export default function Scene({ buildState }) {
  return (
    <div className="w-full h-full min-h-[450px] relative rounded-3xl overflow-hidden bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 border border-white/5">
      {/* 3D Canvas rendering environment */}
      <Canvas
        shadows
        camera={{ position: [0, 6, 8.5], fov: 45 }}
        gl={{ antialias: true, preserveDrawingBuffer: true }}
      >
        {/* Soft atmospheric ambient light */}
        <ambientLight intensity={0.55} />

        {/* Directional light casting distinct product shadows */}
        <directionalLight
          castShadow
          position={[4, 8, 4]}
          intensity={1.2}
          shadow-mapSize-width={1024}
          shadow-mapSize-height={1024}
          shadow-camera-far={25}
          shadow-camera-left={-6}
          shadow-camera-right={6}
          shadow-camera-top={6}
          shadow-camera-bottom={-6}
        />

        {/* Point light to add neon reflections to metallic finishes */}
        <pointLight position={[-4, 3, -2]} intensity={0.7} color="#3b82f6" />
        <pointLight position={[3, 2, 3]} intensity={0.6} color="#ec4899" />

        {/* Motherboard centered in 3D Space */}
        <group position={[0, 0, 0]} rotation={[0.1, -0.4, 0]}>
          <Motherboard buildState={buildState} />
        </group>

        {/* Ground Soft Contact Shadows */}
        <ContactShadows
          position={[0, -0.25, 0]}
          opacity={0.65}
          scale={15}
          blur={1.8}
          far={3.0}
        />

        {/* Camera interaction controls */}
        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          minDistance={4}
          maxDistance={12}
          maxPolarAngle={Math.PI / 2.1} // Prevent orbiting below the floor grid
        />

        {/* Studio-like environmental map background */}
        <Environment preset="studio" intensity={0.35} />
      </Canvas>

      {/* Floating 3D interaction hints */}
      <div className="absolute bottom-4 left-4 pointer-events-none bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-xl border border-white/5 text-[10px] text-gray-400 font-orbitron uppercase tracking-wider flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-ping" />
        Drag to Rotate | Scroll to Zoom
      </div>
    </div>
  );
}
