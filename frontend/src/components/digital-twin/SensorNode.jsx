/**
 * SensorNode.jsx — ClimaXTwin 3D Agricultural Digital Twin
 * Interactive glowing 3D sensor point with pulsing beacon & click telemetry handler.
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';

export const SensorNode = ({
  node,
  position = [0, 0.4, 0],
  isSelected = false,
  onClick
}) => {
  const pulseRef = useRef();

  useFrame(({ clock }) => {
    if (pulseRef.current) {
      const scale = 1 + Math.sin(clock.getElapsedTime() * 4) * 0.35;
      pulseRef.current.scale.set(scale, scale, scale);
    }
  });

  const statusColor = node?.health?.includes('Online') ? '#10b981' : '#f59e0b';

  return (
    <group position={position} onClick={() => onClick && onClick(node)}>
      {/* Central Holographic Sensor Sphere */}
      <Sphere args={[0.16, 16, 16]}>
        <meshStandardMaterial
          color={statusColor}
          emissive={statusColor}
          emissiveIntensity={isSelected ? 1.0 : 0.6}
        />
      </Sphere>

      {/* Holographic Pulse Beacon Ring */}
      <group ref={pulseRef}>
        <Sphere args={[0.28, 16, 16]}>
          <meshBasicMaterial
            color={statusColor}
            transparent
            opacity={0.45}
            blending={THREE.AdditiveBlending}
            wireframe
          />
        </Sphere>
      </group>

      {/* Floating 3D Label Tag */}
      <Html position={[0, 0.45, 0]} center distanceFactor={8}>
        <div
          onClick={(e) => {
            e.stopPropagation();
            onClick && onClick(node);
          }}
          className={`cursor-pointer px-2.5 py-1 rounded-lg border backdrop-blur-md text-[10px] font-mono tracking-wider transition-all whitespace-nowrap shadow-lg ${
            isSelected
              ? 'bg-cyan-500/30 border-cyan-400 text-cyan-200 shadow-[0_0_12px_rgba(6,182,212,0.5)] font-bold scale-110'
              : 'bg-slate-950/80 border-slate-700 text-slate-300 hover:border-cyan-400 hover:text-cyan-300'
          }`}
        >
          <span className="text-emerald-400 font-bold">●</span> {node?.id || 'NODE-01'} | {node?.temp || '28.4°C'}
        </div>
      </Html>
    </group>
  );
};

export default SensorNode;
