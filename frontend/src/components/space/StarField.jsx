/**
 * StarField.jsx — ClimaXTwin Space Command Center
 * Multi-layer starfield with subtle twinkling stars and occasional shooting stars.
 */

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export const StarField = ({ count = 600, isPerformanceMode = false }) => {
  const pointsRef = useRef();
  const shootingStarRef = useRef();

  // Generate star positions, sizes, and colors across space depth
  const [positions, colors, sizes] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const sz = new Float32Array(count);

    const palette = [
      new THREE.Color('#38bdf8'), // Cyan-blue
      new THREE.Color('#34d399'), // Emerald
      new THREE.Color('#f8fafc'), // Star White
      new THREE.Color('#818cf8'), // Soft Indigo
    ];

    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 35;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 25;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 25 - 5;

      const color = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3] = color.r;
      col[i * 3 + 1] = color.g;
      col[i * 3 + 2] = color.b;

      sz[i] = (Math.random() * 0.08 + 0.02) * (isPerformanceMode ? 0.7 : 1.0);
    }
    return [pos, col, sz];
  }, [count, isPerformanceMode]);

  // Animate twinkling and shooting star trajectories
  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime();
    if (pointsRef.current) {
      pointsRef.current.rotation.y = elapsed * 0.015;
      pointsRef.current.rotation.x = Math.sin(elapsed * 0.008) * 0.02;
    }

    if (shootingStarRef.current && !isPerformanceMode) {
      // Occasional shooting star across screen
      const cycle = (elapsed * 0.5) % 8; // Fires every ~8 seconds
      if (cycle < 1.5) {
        const progress = cycle / 1.5;
        shootingStarRef.current.position.set(
          -8 + progress * 16,
          4 - progress * 8,
          -2
        );
        shootingStarRef.current.scale.set(1 - progress * 0.5, 1, 1);
        shootingStarRef.current.visible = true;
      } else {
        shootingStarRef.current.visible = false;
      }
    }
  });

  return (
    <group>
      {/* 3D Starfield Points */}
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
          />
          <bufferAttribute
            attach="attributes-size"
            args={[sizes, 1]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.08}
          vertexColors
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Subtle Shooting Star Streak */}
      {!isPerformanceMode && (
        <mesh ref={shootingStarRef} visible={false}>
          <boxGeometry args={[0.8, 0.02, 0.02]} />
          <meshBasicMaterial
            color="#00f0ff"
            transparent
            opacity={0.8}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      )}
    </group>
  );
};

export default StarField;
