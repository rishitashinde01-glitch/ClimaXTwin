/**
 * FloatingPlanet.jsx — ClimaXTwin Space Command Center
 * Individual floating planet sphere with slow axial rotation and optional ring system.
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Ring } from '@react-three/drei';
import * as THREE from 'three';

export const FloatingPlanet = ({
  position,
  radius = 0.5,
  color = "#cbd5e1",
  emissive = "#475569",
  emissiveIntensity = 0.3,
  wireframeColor,
  speed = 0.2,
  hasRing = false,
  ringColor = "#00f0ff"
}) => {
  const planetRef = useRef();

  useFrame(({ clock }) => {
    if (planetRef.current) {
      planetRef.current.rotation.y = clock.getElapsedTime() * speed;
    }
  });

  return (
    <group position={position}>
      <group ref={planetRef}>
        <Sphere args={[radius, 32, 32]}>
          <meshStandardMaterial
            color={color}
            emissive={emissive}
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

        {hasRing && (
          <group rotation={[Math.PI / 3, 0.2, 0]}>
            <Ring args={[radius * 1.3, radius * 1.8, 64]}>
              <meshBasicMaterial
                color={ringColor}
                side={THREE.DoubleSide}
                transparent
                opacity={0.45}
                blending={THREE.AdditiveBlending}
              />
            </Ring>
          </group>
        )}
      </group>
    </group>
  );
};

export default FloatingPlanet;
