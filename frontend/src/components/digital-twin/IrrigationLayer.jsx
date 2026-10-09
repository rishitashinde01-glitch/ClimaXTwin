/**
 * IrrigationLayer.jsx — ClimaXTwin 3D Agricultural Digital Twin
 * Animated holographic water flow lines & irrigation channel indicators.
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Cylinder, Ring } from '@react-three/drei';
import * as THREE from 'three';

export const IrrigationLayer = ({ position = [0, 0, 0] }) => {
  const flowRef = useRef();

  useFrame(({ clock }) => {
    if (flowRef.current) {
      flowRef.current.rotation.y = clock.getElapsedTime() * 0.4;
    }
  });

  return (
    <group position={position}>
      {/* Primary Water Flow Pipeline */}
      <Cylinder args={[0.06, 0.06, 4.8, 16]} rotation={[0, 0, Math.PI / 2]} position={[0, 0.12, 0]}>
        <meshStandardMaterial
          color="#0284c7"
          emissive="#38bdf8"
          emissiveIntensity={0.6}
          roughness={0.2}
        />
      </Cylinder>

      {/* Holographic Water Pulse Rings */}
      <group ref={flowRef} position={[0, 0.14, 0]}>
        <Ring args={[0.8, 0.85, 32]} rotation={[-Math.PI / 2, 0, 0]}>
          <meshBasicMaterial
            color="#00f0ff"
            side={THREE.DoubleSide}
            transparent
            opacity={0.6}
            blending={THREE.AdditiveBlending}
          />
        </Ring>
      </group>
    </group>
  );
};

export default IrrigationLayer;
