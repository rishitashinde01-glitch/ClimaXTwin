/**
 * EarthGlobe.jsx — ClimaXTwin
 * Universal 3D Earth Globe with ocean blue material, emerald continents,
 * atmosphere rim glow, and rotating coordinate grid.
 */

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { createEarthTexture } from './textures';

export const EarthGlobe = ({ isPerformanceMode, position = [1.6, 0.1, -0.3], radius = 2.8 }) => {
  const earthRef = useRef();
  const atmosphereRef = useRef();
  const cloudRef = useRef();

  const earthTexture = useMemo(() => createEarthTexture(), []);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (earthRef.current) {
      earthRef.current.rotation.y = elapsed * 0.15;
    }
    if (cloudRef.current) {
      cloudRef.current.rotation.y = elapsed * 0.22;
      cloudRef.current.rotation.x = Math.sin(elapsed * 0.1) * 0.08;
    }
    if (atmosphereRef.current) {
      atmosphereRef.current.rotation.y = -elapsed * 0.1;
    }
  });

  return (
    <group position={position}>
      {/* Main 3D Earth Globe Sphere */}
      <group ref={earthRef}>
        <Sphere args={[radius, 64, 64]}>
          <meshStandardMaterial
            map={earthTexture || undefined}
            color={earthTexture ? undefined : "#0284c7"}
            roughness={0.4}
            metalness={0.3}
            emissive="#064e3b"
            emissiveIntensity={0.6}
            wireframe={isPerformanceMode}
          />
        </Sphere>

        {/* Latitude/Longitude Coordinate Grid */}
        <Sphere args={[radius + 0.02, 32, 32]}>
          <meshBasicMaterial
            color="#00f0ff"
            wireframe
            transparent
            opacity={0.3}
          />
        </Sphere>
      </group>

      {/* Cloud & Atmosphere Layer */}
      {!isPerformanceMode && (
        <group ref={cloudRef}>
          <Sphere args={[radius + 0.06, 48, 48]}>
            <meshStandardMaterial
              color="#38bdf8"
              transparent
              opacity={0.25}
              roughness={0.8}
            />
          </Sphere>
        </group>
      )}

      {/* Cyan Atmospheric Rim Glow Sphere */}
      {!isPerformanceMode && (
        <group ref={atmosphereRef}>
          <Sphere args={[radius + 0.18, 48, 48]}>
            <meshBasicMaterial
              color="#00f0ff"
              transparent
              opacity={0.25}
              wireframe
              blending={THREE.AdditiveBlending}
            />
          </Sphere>
        </group>
      )}
    </group>
  );
};
