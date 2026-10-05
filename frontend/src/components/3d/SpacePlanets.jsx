/**
 * SpacePlanets.jsx — ClimaXTwin
 * Vibrant 3D Planets & Celestial Bodies:
 * - Glowing Sun (Golden solar sphere with radial light emission)
 * - Silver Moon (Orbiting Earth)
 * - Ringed Saturn (Gas giant with holographic ring system)
 * - Mars / Red Planet (Rust red/orange sphere)
 * - Deep Cyan Ocean World (Top Left)
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Ring } from '@react-three/drei';
import * as THREE from 'three';

function RotatingPlanet({ position, radius, color, emissive, emissiveIntensity = 0.4, wireframeColor, speed = 0.2, children }) {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (ref.current) {
      ref.current.rotation.y = clock.getElapsedTime() * speed;
    }
  });

  return (
    <group position={position}>
      <group ref={ref}>
        <Sphere args={[radius, 32, 32]}>
          <meshStandardMaterial
            color={color}
            emissive={emissive || color}
            emissiveIntensity={emissiveIntensity}
            roughness={0.4}
            metalness={0.3}
          />
        </Sphere>
        {wireframeColor && (
          <Sphere args={[radius + 0.02, 16, 16]}>
            <meshBasicMaterial
              color={wireframeColor}
              wireframe
              transparent
              opacity={0.35}
            />
          </Sphere>
        )}
        {children}
      </group>
    </group>
  );
}

export const SpacePlanets = ({ isPerformanceMode }) => {
  const sunGlowRef = useRef();

  useFrame(({ clock }) => {
    if (sunGlowRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 2) * 0.08;
      sunGlowRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group>
      {/* ☀️ 1. Glowing Sun (Top Left Solar Sphere) */}
      <group position={[-5.0, 3.0, -2.5]}>
        <pointLight color="#f59e0b" intensity={3.0} distance={15} />
        {/* Core Sun */}
        <Sphere args={[1.1, 32, 32]}>
          <meshBasicMaterial color="#f59e0b" />
        </Sphere>
        {/* Solar Corona Glow */}
        {!isPerformanceMode && (
          <group ref={sunGlowRef}>
            <Sphere args={[1.35, 32, 32]}>
              <meshBasicMaterial
                color="#fbbf24"
                transparent
                opacity={0.45}
                blending={THREE.AdditiveBlending}
              />
            </Sphere>
          </group>
        )}
      </group>

      {/* 🌕 2. Silver Moon (Top Center) */}
      <RotatingPlanet
        position={[0.2, 3.2, 0.2]}
        radius={0.45}
        color="#cbd5e1"
        emissive="#475569"
        emissiveIntensity={0.3}
        wireframeColor="#ffffff"
        speed={0.12}
      />

      {/* 🪐 3. Ringed Saturn Gas Giant (Bottom Right) */}
      <RotatingPlanet
        position={[4.8, -2.2, -1.0]}
        radius={0.85}
        color="#6366f1"
        emissive="#4338ca"
        emissiveIntensity={0.4}
        wireframeColor="#818cf8"
        speed={0.15}
      >
        {!isPerformanceMode && (
          <group rotation={[Math.PI / 3, 0.2, 0]}>
            <Ring args={[1.1, 1.6, 64]}>
              <meshBasicMaterial
                color="#a5b4fc"
                side={THREE.DoubleSide}
                transparent
                opacity={0.5}
                blending={THREE.AdditiveBlending}
              />
            </Ring>
          </group>
        )}
      </RotatingPlanet>

      {/* 🔴 4. Mars / Red Planet (Bottom Left) */}
      <RotatingPlanet
        position={[-4.5, -2.5, -1.0]}
        radius={0.8}
        color="#ea580c"
        emissive="#9a3412"
        emissiveIntensity={0.5}
        wireframeColor="#f97316"
        speed={0.25}
      />

      {/* 🌐 5. Deep Cyan Climate World (Middle Left) */}
      <RotatingPlanet
        position={[-4.2, 0.4, -1.8]}
        radius={0.7}
        color="#0284c7"
        emissive="#0369a1"
        emissiveIntensity={0.4}
        wireframeColor="#00f0ff"
        speed={0.3}
      />
    </group>
  );
};
