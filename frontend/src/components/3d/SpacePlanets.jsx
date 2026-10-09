/**
 * SpacePlanets.jsx — ClimaXTwin
 * Vibrant 3D Planets & Celestial Bodies matching the Command Center aesthetic:
 * - Saturn (Gas giant with ring system on upper-left)
 * - Deep Space Eco Bio-Orbs (Glass spheres with inner green plant/landscape mesh)
 * - Atmospheric Ice World & Purple Nebula Sphere
 * - Red Mars & Silver Moon
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Ring, Icosahedron, Cylinder } from '@react-three/drei';
import * as THREE from 'three';

function RotatingPlanet({ position, radius, color, emissive, emissiveIntensity = 0.5, wireframeColor, speed = 0.2, children }) {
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
            roughness={0.2}
            metalness={0.5}
          />
        </Sphere>
        {wireframeColor && (
          <Sphere args={[radius + 0.02, 16, 16]}>
            <meshBasicMaterial
              color={wireframeColor}
              wireframe
              transparent
              opacity={0.4}
            />
          </Sphere>
        )}
        {children}
      </group>
    </group>
  );
}

function BioOrb({ position, radius = 0.55, plantColor = '#10b981' }) {
  const orbRef = useRef();

  useFrame(({ clock }) => {
    if (orbRef.current) {
      orbRef.current.position.y = position[1] + Math.sin(clock.getElapsedTime() * 1.5) * 0.12;
      orbRef.current.rotation.y = clock.getElapsedTime() * 0.4;
    }
  });

  return (
    <group ref={orbRef} position={position}>
      {/* Outer Glowing Clear Glass Sphere */}
      <Sphere args={[radius, 32, 32]}>
        <meshPhysicalMaterial
          color="#38bdf8"
          transmission={0.85}
          opacity={0.8}
          transparent
          roughness={0.05}
          ior={1.5}
          thickness={0.6}
          emissive="#0284c7"
          emissiveIntensity={0.3}
        />
      </Sphere>
      {/* Inner Eco Micro-Vegetation Plant Mesh */}
      <Icosahedron args={[radius * 0.55, 1]} position={[0, -radius * 0.05, 0]}>
        <meshStandardMaterial
          color={plantColor}
          emissive={plantColor}
          emissiveIntensity={0.7}
          roughness={0.4}
        />
      </Icosahedron>
      {/* Soil Base Inside Orb */}
      <Cylinder args={[radius * 0.45, radius * 0.4, 0.1, 16]} position={[0, -radius * 0.35, 0]}>
        <meshStandardMaterial color="#78350f" />
      </Cylinder>
    </group>
  );
}

export const SpacePlanets = ({ isPerformanceMode }) => {
  return (
    <group>
      {/* 🪐 1. Ringed Saturn Gas Giant (Upper-Left) */}
      <RotatingPlanet
        position={[-3.3, 1.5, 0.2]}
        radius={0.85}
        color="#fb923c"
        emissive="#ea580c"
        emissiveIntensity={0.5}
        wireframeColor="#fdba74"
        speed={0.15}
      >
        {!isPerformanceMode && (
          <group rotation={[Math.PI / 3.5, 0.3, 0]}>
            <Ring args={[1.1, 1.8, 64]}>
              <meshBasicMaterial
                color="#fed7aa"
                side={THREE.DoubleSide}
                transparent
                opacity={0.75}
                blending={THREE.AdditiveBlending}
              />
            </Ring>
          </group>
        )}
      </RotatingPlanet>

      {/* 🌌 2. Purple Cosmic World (Top Left Center) */}
      <RotatingPlanet
        position={[-1.8, 2.4, -0.4]}
        radius={0.5}
        color="#c084fc"
        emissive="#7e22ce"
        emissiveIntensity={0.6}
        wireframeColor="#e9d5ff"
        speed={0.2}
      />

      {/* 🌐 3. Ice Blue Planet (Top Center) */}
      <RotatingPlanet
        position={[0.2, 2.6, -0.6]}
        radius={0.45}
        color="#38bdf8"
        emissive="#0284c7"
        emissiveIntensity={0.5}
        wireframeColor="#7dd3fc"
        speed={0.25}
      />

      {/* 🌕 4. Mars / Red Planet (Top Right) */}
      <RotatingPlanet
        position={[2.3, 2.2, -0.4]}
        radius={0.55}
        color="#fdba74"
        emissive="#c2410c"
        emissiveIntensity={0.5}
        wireframeColor="#ffedd5"
        speed={0.18}
      />

      {/* 🌱 5. Bio Orbs (Glass Eco-Spheres with Plants) */}
      {!isPerformanceMode && (
        <>
          <BioOrb position={[-2.9, -1.5, 0.8]} radius={0.6} plantColor="#10b981" />
          <BioOrb position={[2.9, -1.6, 0.8]} radius={0.6} plantColor="#34d399" />
        </>
      )}
    </group>
  );
};

export default SpacePlanets;
