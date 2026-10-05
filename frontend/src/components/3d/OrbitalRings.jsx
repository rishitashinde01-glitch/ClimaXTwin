/**
 * OrbitalRings.jsx — ClimaXTwin
 * Glowing holographic orbital rings positioned around Earth.
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Ring } from '@react-three/drei';
import * as THREE from 'three';

export const OrbitalRings = ({ isPerformanceMode, position = [1.8, 0.2, -0.5], radius = 4.2 }) => {
  const ring1Ref = useRef();
  const ring2Ref = useRef();
  const ring3Ref = useRef();

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (ring1Ref.current) ring1Ref.current.rotation.z = t * 0.06;
    if (ring2Ref.current) ring2Ref.current.rotation.y = -t * 0.05;
    if (ring3Ref.current) ring3Ref.current.rotation.x = t * 0.04;
  });

  if (isPerformanceMode) return null;

  return (
    <group position={position}>
      {/* Main ISRO Satellite Orbit Trajectory Ring (Cyan) */}
      <group ref={ring1Ref} rotation={[Math.PI / 3, 0.2, 0]}>
        <Ring args={[radius - 0.03, radius + 0.03, 128]}>
          <meshBasicMaterial
            color="#00f0ff"
            side={THREE.DoubleSide}
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
          />
        </Ring>
      </group>

      {/* Secondary Climate Sensor Orbit Ring (Emerald Green) */}
      <group ref={ring2Ref} rotation={[-Math.PI / 4, -0.4, 0]}>
        <Ring args={[radius * 0.8, radius * 0.8 + 0.02, 96]}>
          <meshBasicMaterial
            color="#10b981"
            side={THREE.DoubleSide}
            transparent
            opacity={0.4}
            blending={THREE.AdditiveBlending}
          />
        </Ring>
      </group>

      {/* Outer Data Network Equatorial Ring (Electric Blue) */}
      <group ref={ring3Ref} rotation={[0.15, 0, Math.PI / 5]}>
        <Ring args={[radius * 1.2, radius * 1.2 + 0.015, 96]}>
          <meshBasicMaterial
            color="#38bdf8"
            side={THREE.DoubleSide}
            transparent
            opacity={0.3}
            blending={THREE.AdditiveBlending}
          />
        </Ring>
      </group>
    </group>
  );
};
