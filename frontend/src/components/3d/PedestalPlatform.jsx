/**
 * PedestalPlatform.jsx — ClimaXTwin
 * Futuristic glowing metallic circular pedestal platform at the base of space environment.
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Cylinder, Ring } from '@react-three/drei';
import * as THREE from 'three';

export const PedestalPlatform = ({ isPerformanceMode, position = [0, -3.8, -1] }) => {
  const ringRef = useRef();

  useFrame(({ clock }) => {
    if (ringRef.current) {
      ringRef.current.rotation.z = clock.getElapsedTime() * 0.2;
    }
  });

  return (
    <group position={position}>
      {/* Platform Metallic Base */}
      <Cylinder args={[6.5, 7.5, 0.4, 64]} position={[0, -0.2, 0]}>
        <meshStandardMaterial
          color="#0f172a"
          metalness={0.8}
          roughness={0.2}
          emissive="#0284c7"
          emissiveIntensity={0.15}
        />
      </Cylinder>

      {/* Outer Cyan Glowing Platform Ring */}
      <group ref={ringRef} rotation={[-Math.PI / 2, 0, 0]}>
        <Ring args={[6.2, 6.6, 64]}>
          <meshBasicMaterial
            color="#00f0ff"
            side={THREE.DoubleSide}
            transparent
            opacity={0.6}
            blending={THREE.AdditiveBlending}
          />
        </Ring>

        {/* Segmented Inner Emerald Grid Ring */}
        <Ring args={[5.2, 5.5, 32]}>
          <meshBasicMaterial
            color="#10b981"
            wireframe
            side={THREE.DoubleSide}
            transparent
            opacity={0.4}
          />
        </Ring>
      </group>

      {/* Radial Upward Light Emission */}
      <pointLight position={[0, 0.5, 0]} intensity={2.5} color="#00f0ff" distance={8} />
    </group>
  );
};

export default PedestalPlatform;
