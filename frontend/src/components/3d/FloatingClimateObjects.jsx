/**
 * FloatingClimateObjects.jsx — ClimaXTwin
 * Subtle 3D environmental & climate objects:
 * - Temperature visualization spheres
 * - Wind-flow particles
 * - Soil/terrain fragments
 * - Vegetation leaf elements
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Box, Tetrahedron, Icosahedron } from '@react-three/drei';
import * as THREE from 'three';

function FloatingObject({ children, initialPos, rotSpeed = 0.5, floatSpeed = 1, floatHeight = 0.2 }) {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime();
      ref.current.rotation.x = t * rotSpeed * 0.5;
      ref.current.rotation.y = t * rotSpeed;
      ref.current.position.y = initialPos[1] + Math.sin(t * floatSpeed) * floatHeight;
    }
  });

  return (
    <group ref={ref} position={initialPos}>
      {children}
    </group>
  );
}

export const FloatingClimateObjects = ({ isPerformanceMode }) => {
  if (isPerformanceMode) return null;

  return (
    <group>
      {/* Temperature Visualization Sphere (Emerald / Cyan Gradient Wireframe) */}
      <FloatingObject initialPos={[-3.8, 1.8, -1.0]} rotSpeed={0.3} floatSpeed={0.8}>
        <Icosahedron args={[0.3, 2]}>
          <meshStandardMaterial
            color="#06b6d4"
            wireframe
            transparent
            opacity={0.4}
            emissive="#06b6d4"
            emissiveIntensity={0.3}
          />
        </Icosahedron>
      </FloatingObject>

      {/* Soil / Terrain Fragment (Dark Emerald Polygon) */}
      <FloatingObject initialPos={[3.6, -1.8, -1.2]} rotSpeed={0.4} floatSpeed={1.2}>
        <Tetrahedron args={[0.25, 0]}>
          <meshStandardMaterial
            color="#059669"
            roughness={0.8}
            metalness={0.2}
            wireframe={false}
          />
        </Tetrahedron>
      </FloatingObject>

      {/* Moisture / Water Droplet Node (Electric Blue Glass) */}
      <FloatingObject initialPos={[-3.2, -2.0, 0.5]} rotSpeed={0.6} floatSpeed={0.9}>
        <Sphere args={[0.18, 16, 16]}>
          <meshStandardMaterial
            color="#38bdf8"
            roughness={0.1}
            metalness={0.9}
            transparent
            opacity={0.65}
          />
        </Sphere>
      </FloatingObject>

      {/* Atmospheric Sensor Connection Point (Emerald Octahedron) */}
      <FloatingObject initialPos={[3.4, 2.0, 0.2]} rotSpeed={0.5} floatSpeed={1.1}>
        <Icosahedron args={[0.2, 0]}>
          <meshBasicMaterial
            color="#10b981"
            wireframe
            transparent
            opacity={0.6}
          />
        </Icosahedron>
      </FloatingObject>
    </group>
  );
};
