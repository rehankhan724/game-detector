import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Reusable animated wrapper to smoothly LERP parts in/out on toggle
function AnimatedPart({ children, visible, position, scaleSpeed = 10, ...props }) {
  const groupRef = useRef();

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const targetScale = visible ? 1 : 0;
    const clampedDelta = Math.min(delta, 0.1); // Prevent jumps during lag

    // LERP scale smoothly from 0 to 1
    groupRef.current.scale.x = THREE.MathUtils.lerp(groupRef.current.scale.x, targetScale, scaleSpeed * clampedDelta);
    groupRef.current.scale.y = THREE.MathUtils.lerp(groupRef.current.scale.y, targetScale, scaleSpeed * clampedDelta);
    groupRef.current.scale.z = THREE.MathUtils.lerp(groupRef.current.scale.z, targetScale, scaleSpeed * clampedDelta);
  });

  return (
    <group ref={groupRef} position={position} {...props}>
      {children}
    </group>
  );
}

export default function Motherboard({ buildState }) {
  return (
    <group>
      {/* 1. Motherboard base PCB board */}
      <mesh position={[0, -0.075, 0]} castShadow receiveShadow>
        <boxGeometry args={[5.5, 0.15, 7.5]} />
        <meshStandardMaterial color="#0f172a" roughness={0.7} metalness={0.15} />
      </mesh>

      {/* Decorative Golden circuit PCB traces */}
      <mesh position={[0.8, 0.01, 1.2]} castShadow>
        <boxGeometry args={[0.06, 0.01, 3.2]} />
        <meshStandardMaterial color="#fbbf24" emissive="#ca8a04" roughness={0.1} />
      </mesh>
      <mesh position={[-0.8, 0.01, -1.0]} castShadow>
        <boxGeometry args={[0.06, 0.01, 2.5]} />
        <meshStandardMaterial color="#fbbf24" emissive="#ca8a04" roughness={0.1} />
      </mesh>
      <mesh position={[0, 0.01, -2.4]} castShadow>
        <boxGeometry args={[3.2, 0.01, 0.06]} />
        <meshStandardMaterial color="#fbbf24" emissive="#ca8a04" roughness={0.1} />
      </mesh>
      <mesh position={[0.4, 0.01, 0.5]} castShadow>
        <boxGeometry args={[1.5, 0.01, 0.06]} />
        <meshStandardMaterial color="#fbbf24" emissive="#ca8a04" roughness={0.1} />
      </mesh>

      {/* Chipset Heatsink (Dark metal block) */}
      <mesh position={[-1.6, 0.1, 1.2]} castShadow receiveShadow>
        <boxGeometry args={[1.2, 0.2, 1.8]} />
        <meshStandardMaterial color="#334155" roughness={0.3} metalness={0.8} />
      </mesh>

      {/* Top VRM Heatsinks */}
      <mesh position={[0, 0.1, 3.2]} castShadow receiveShadow>
        <boxGeometry args={[3.5, 0.25, 0.6]} />
        <meshStandardMaterial color="#1e293b" roughness={0.4} metalness={0.7} />
      </mesh>

      {/* 2. CPU Socket */}
      <mesh position={[0, 0.025, 1.5]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 0.05, 1.6]} />
        <meshStandardMaterial color="#27272a" roughness={0.8} />
      </mesh>
      {/* CPU metallic leverage latch handle */}
      <mesh position={[0.85, 0.05, 1.5]} castShadow>
        <boxGeometry args={[0.05, 0.05, 1.5]} />
        <meshStandardMaterial color="#9ca3af" metalness={0.9} roughness={0.1} />
      </mesh>

      {/* Animated CPU Core i9 installation */}
      <AnimatedPart visible={buildState.hasCPU} position={[0, 0.075, 1.5]}>
        {/* Core silicon green board */}
        <mesh castShadow>
          <boxGeometry args={[1.4, 0.05, 1.4]} />
          <meshStandardMaterial color="#065f46" roughness={0.8} />
        </mesh>
        {/* Silver heat spreader cap */}
        <mesh position={[0, 0.05, 0]} castShadow>
          <boxGeometry args={[1.1, 0.06, 1.1]} />
          <meshStandardMaterial color="#e5e7eb" metalness={0.95} roughness={0.15} />
        </mesh>
        {/* Golden corner index triangle indicator */}
        <mesh position={[-0.6, 0.03, -0.6]} castShadow>
          <boxGeometry args={[0.15, 0.02, 0.15]} />
          <meshStandardMaterial color="#fbbf24" emissive="#ca8a04" roughness={0.1} />
        </mesh>
      </AnimatedPart>

      {/* 3. RAM Slots */}
      <group position={[1.5, 0.05, 1.5]}>
        {/* Four dark RAM rails */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.0, 0.06, 2.2]} />
          <meshStandardMaterial color="#18181b" roughness={0.9} />
        </mesh>
        {/* Rail separators */}
        {[-0.375, -0.125, 0.125, 0.375].map((xOffset, index) => (
          <mesh key={index} position={[xOffset, 0.04, 0]} castShadow>
            <boxGeometry args={[0.08, 0.05, 2.1]} />
            <meshStandardMaterial color="#27272a" roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Animated RGB RAM Bars */}
      <AnimatedPart visible={buildState.hasRAM} position={[1.5, 0.35, 1.5]}>
        {[-0.375, -0.125, 0.125, 0.375].map((xOffset, index) => {
          // Color cycles/variations for the RAM glow stripes
          const neonColors = ["#f43f5e", "#06b6d4", "#a855f7", "#10b981"];
          return (
            <group key={index} position={[xOffset, 0, 0]}>
              {/* RAM Heatspreader block */}
              <mesh castShadow>
                <boxGeometry args={[0.06, 0.6, 2.0]} />
                <meshStandardMaterial color="#09090b" roughness={0.3} metalness={0.9} />
              </mesh>
              {/* Glowing RGB Lightbar on top */}
              <mesh position={[0, 0.31, 0]} castShadow>
                <boxGeometry args={[0.06, 0.06, 1.9]} />
                <meshStandardMaterial
                  color={neonColors[index]}
                  emissive={neonColors[index]}
                  emissiveIntensity={1.8}
                  roughness={0.1}
                />
              </mesh>
            </group>
          );
        })}
      </AnimatedPart>

      {/* 4. GPU PCIe Slot */}
      <mesh position={[-0.6, 0.05, -1.0]} castShadow receiveShadow>
        <boxGeometry args={[3.8, 0.06, 0.18]} />
        <meshStandardMaterial color="#1e40af" roughness={0.7} />
      </mesh>

      {/* Animated GPU RTX 4090 Graphics Card */}
      <AnimatedPart visible={buildState.hasGPU} position={[-0.6, 0.65, -1.0]}>
        {/* PCB Board Base */}
        <mesh position={[0, -0.45, 0]} castShadow>
          <boxGeometry args={[4.2, 0.05, 0.8]} />
          <meshStandardMaterial color="#064e3b" roughness={0.8} />
        </mesh>
        {/* Massive GPU cooling shroud brick */}
        <mesh castShadow>
          <boxGeometry args={[4.4, 0.9, 1.0]} />
          <meshStandardMaterial color="#18181b" roughness={0.4} metalness={0.7} />
        </mesh>
        {/* Backplate metallic block */}
        <mesh position={[0, 0.46, 0]} castShadow>
          <boxGeometry args={[4.3, 0.04, 0.95]} />
          <meshStandardMaterial color="#3f3f46" roughness={0.2} metalness={0.8} />
        </mesh>

        {/* Triple Cooling Fans on front face */}
        {[-1.3, 0, 1.3].map((xOffset, index) => (
          <group key={index} position={[xOffset, 0, 0.51]} rotation={[Math.PI / 2, 0, 0]}>
            {/* Fan cutout rim */}
            <mesh castShadow>
              <cylinderGeometry args={[0.42, 0.42, 0.02, 32]} />
              <meshStandardMaterial color="#27272a" roughness={0.5} />
            </mesh>
            {/* Fan hub & blades placeholder */}
            <mesh position={[0, 0.01, 0]} castShadow>
              <cylinderGeometry args={[0.38, 0.38, 0.01, 32]} />
              <meshStandardMaterial color="#09090b" roughness={0.9} />
            </mesh>
            <mesh position={[0, 0.02, 0]}>
              <cylinderGeometry args={[0.1, 0.1, 0.02, 16]} />
              <meshStandardMaterial color="#71717a" metalness={0.9} roughness={0.1} />
            </mesh>
          </group>
        ))}

        {/* Glowing Neon Green Brand Logo strip (RTX Theme) */}
        <mesh position={[1.1, 0.25, 0.52]} castShadow>
          <boxGeometry args={[0.8, 0.12, 0.02]} />
          <meshStandardMaterial
            color="#22c55e"
            emissive="#22c55e"
            emissiveIntensity={2.5}
            roughness={0.1}
          />
        </mesh>
        {/* Dynamic neon LED lines running along shroud */}
        <mesh position={[-1.2, -0.28, 0.52]} castShadow>
          <boxGeometry args={[1.5, 0.03, 0.02]} />
          <meshStandardMaterial
            color="#3b82f6"
            emissive="#3b82f6"
            emissiveIntensity={2.0}
          />
        </mesh>
        <mesh position={[-1.2, 0.28, 0.52]} castShadow>
          <boxGeometry args={[1.5, 0.03, 0.02]} />
          <meshStandardMaterial
            color="#3b82f6"
            emissive="#3b82f6"
            emissiveIntensity={2.0}
          />
        </mesh>
      </AnimatedPart>
    </group>
  );
}
