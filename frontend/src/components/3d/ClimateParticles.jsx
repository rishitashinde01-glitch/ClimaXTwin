/**
 * ClimateParticles.jsx — ClimaXTwin
 * Clean R3F Particle System (Deep Space Stars & Floating Particles).
 * Uses standard attach="position" for 100% R3F v8+ compatibility.
 */

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Stars } from '@react-three/drei';
import * as THREE from 'three';

export const ClimateParticles = ({ isPerformanceMode, count = 120 }) => {
  const greenParticlesRef = useRef();
  const blueParticlesRef = useRef();

  // Generate random green vegetation & cyan energy node positions
  const greenPositions = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 18;
      p[i * 3 + 1] = (Math.random() - 0.5) * 14;
      p[i * 3 + 2] = (Math.random() - 0.5) * 10 - 2;
    }
    return p;
  }, [count]);

  // Generate random blue rain / moisture particle positions
  const bluePositions = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p[i * 3] = (Math.random() - 0.5) * 20;
      p[i * 3 + 1] = (Math.random() - 0.5) * 16;
      p[i * 3 + 2] = (Math.random() - 0.5) * 12 - 3;
    }
    return p;
  }, [count]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (greenParticlesRef.current) {
      greenParticlesRef.current.rotation.y = t * 0.05;
      greenParticlesRef.current.rotation.x = Math.sin(t * 0.02) * 0.08;
    }
    if (blueParticlesRef.current) {
      blueParticlesRef.current.rotation.y = -t * 0.04;
    }
  });

  return (
    <group>
      {/* Deep Space Starfield */}
      <Stars
        radius={18}
        depth={35}
        count={isPerformanceMode ? 150 : 450}
        factor={5}
        saturation={0.9}
        fade
        speed={1.0}
      />

      {/* Floating Emerald Green Particles */}
      {!isPerformanceMode && (
        <points ref={greenParticlesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="position"
              count={greenPositions.length / 3}
              array={greenPositions}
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
      )}

      {/* Floating Electric Blue / Cyan Water Droplets */}
      {!isPerformanceMode && (
        <points ref={blueParticlesRef}>
          <bufferGeometry>
            <bufferAttribute
              attach="position"
              count={bluePositions.length / 3}
              array={bluePositions}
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
      )}
    </group>
  );
};
