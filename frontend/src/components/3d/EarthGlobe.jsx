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

export const EarthGlobe = ({ isPerformanceMode, position = [0, 0.1, -0.8], radius = 3.1 }) => {
  const earthRef = useRef();
  const atmosphereRef = useRef();
  const cloudRef = useRef();

  const earthTexture = useMemo(() => createEarthTexture(), []);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (earthRef.current) {
      earthRef.current.rotation.y = elapsed * 0.12;
    }
    if (cloudRef.current) {
      cloudRef.current.rotation.y = elapsed * 0.18;
      cloudRef.current.rotation.x = Math.sin(elapsed * 0.08) * 0.05;
    }
    if (atmosphereRef.current) {
      atmosphereRef.current.rotation.y = -elapsed * 0.08;
    }
  });

  return (
    <group position={position}>
      {/* Main 3D Earth Globe Sphere */}
      <group ref={earthRef}>
        <Sphere args={[radius, 64, 64]}>
          <meshStandardMaterial
            map={earthTexture || undefined}
            color="#0284c7"
            roughness={0.3}
            metalness={0.2}
            emissive="#0369a1"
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
            opacity={0.35}
          />
        </Sphere>
      </group>

      {/* Cloud Layer */}
      {!isPerformanceMode && (
        <group ref={cloudRef}>
          <Sphere args={[radius + 0.08, 48, 48]}>
            <meshStandardMaterial
              color="#38bdf8"
              transparent
              opacity={0.3}
              roughness={0.8}
            />
          </Sphere>
        </group>
      )}

      {/* Cyan Atmospheric Rim Glow Sphere */}
      {!isPerformanceMode && (
        <group ref={atmosphereRef}>
          <Sphere args={[radius + 0.22, 48, 48]}>
            <meshBasicMaterial
              color="#00f0ff"
              transparent
              opacity={0.35}
              wireframe
              blending={THREE.AdditiveBlending}
            />
          </Sphere>
        </group>
      )}
    </group>
  );
};

export default EarthGlobe;
