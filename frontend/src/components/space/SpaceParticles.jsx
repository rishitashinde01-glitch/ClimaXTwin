/**
 * SpaceParticles.jsx — ClimaXTwin Space Command Center
 * Subtle floating particle drift field for atmosphere and environmental depth.
 */

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const SpaceParticles = ({ count = 120, isPerformanceMode = false }) => {
  const cyanRef = useRef();
  const emeraldRef = useRef();

  const cyanPositions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 20;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 12 - 3;
    }
    return pos;
  }, [count]);

  const emeraldPositions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 18;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    return pos;
  }, [count]);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (cyanRef.current) {
      cyanRef.current.rotation.y = elapsed * 0.04;
    }
    if (emeraldRef.current) {
      emeraldRef.current.rotation.y = -elapsed * 0.03;
      emeraldRef.current.rotation.x = Math.sin(elapsed * 0.02) * 0.05;
    }
  });

  if (isPerformanceMode) return null;

  return (
    <group>
      <points ref={cyanRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="position"
            count={cyanPositions.length / 3}
            array={cyanPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.07}
          color="#00f0ff"
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
        />
      </points>

      <points ref={emeraldRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="position"
            count={emeraldPositions.length / 3}
            array={emeraldPositions}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          color="#10b981"
          transparent
          opacity={0.8}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
};

export default SpaceParticles;
