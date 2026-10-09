/**
 * OrbitingSatellite.jsx — ClimaXTwin Space Command Center
 * ISRO/NASA-inspired Earth-observation satellite orbiting Earth with solar panels.
 */

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Cylinder, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { createSolarPanelTexture } from '../3d/textures';

export const OrbitingSatellite = ({
  earthCenter = [1.6, 0.1, -0.3],
  orbitRadius = 3.6,
  orbitSpeed = 0.5,
  isPerformanceMode = false
}) => {
  const satelliteRef = useRef();
  const sensorBeamRef = useRef();

  const solarPanelTexture = useMemo(() => createSolarPanelTexture(), []);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime() * orbitSpeed;

    if (satelliteRef.current) {
      // Calculate 3D Orbital Trajectory
      const x = earthCenter[0] + Math.cos(elapsed) * orbitRadius;
      const z = earthCenter[2] + Math.sin(elapsed) * orbitRadius;
      const y = earthCenter[1] + Math.sin(elapsed * 2) * 0.9;

      satelliteRef.current.position.set(x, y, z);
      satelliteRef.current.lookAt(earthCenter[0], earthCenter[1], earthCenter[2]);
    }

    if (sensorBeamRef.current) {
      // Telemetry laser pulsing animation
      const pulse = (clock.getElapsedTime() * 3) % 1;
      sensorBeamRef.current.scale.set(1, pulse, 1);
      sensorBeamRef.current.material.opacity = 0.95 * (1 - pulse);
    }
  });

  return (
    <group ref={satelliteRef}>
      {/* Central Satellite Body */}
      <Box args={[0.55, 0.55, 0.75]}>
        <meshStandardMaterial
          color="#f59e0b"
          metalness={0.9}
          roughness={0.1}
          emissive="#d97706"
          emissiveIntensity={0.5}
        />
      </Box>

      {/* ISRO Tricolor Accent Ring */}
      <group position={[0, 0.3, 0]}>
        <Box args={[0.56, 0.05, 0.76]} position={[0, 0.05, 0]}>
          <meshBasicMaterial color="#f97316" />
        </Box>
        <Box args={[0.56, 0.05, 0.76]} position={[0, 0, 0]}>
          <meshBasicMaterial color="#ffffff" />
        </Box>
        <Box args={[0.56, 0.05, 0.76]} position={[0, -0.05, 0]}>
          <meshBasicMaterial color="#10b981" />
        </Box>
      </group>

      {/* Optical Lens Sensor Instrument */}
      <Cylinder args={[0.14, 0.22, 0.45, 16]} position={[0, -0.4, 0]}>
        <meshStandardMaterial color="#06b6d4" metalness={0.95} roughness={0.05} />
      </Cylinder>
      <Sphere args={[0.12, 16, 16]} position={[0, -0.6, 0]}>
        <meshBasicMaterial color="#00f0ff" />
      </Sphere>

      {/* Left Solar Panel Wing */}
      <group position={[-1.4, 0, 0]}>
        <Box args={[2, 0.04, 0.6]}>
          <meshStandardMaterial
            map={solarPanelTexture || undefined}
            roughness={0.2}
            metalness={0.7}
          />
        </Box>
      </group>

      {/* Right Solar Panel Wing */}
      <group position={[1.4, 0, 0]}>
        <Box args={[2, 0.04, 0.6]}>
          <meshStandardMaterial
            map={solarPanelTexture || undefined}
            roughness={0.2}
            metalness={0.7}
          />
        </Box>
      </group>

      {/* Laser Telemetry Scan Beam down to Earth */}
      {!isPerformanceMode && (
        <group ref={sensorBeamRef} position={[0, -0.6, 0]}>
          <Cylinder
            args={[0.025, 0.12, 2.8, 8]}
            position={[0, -1.4, 0]}
          >
            <meshBasicMaterial
              color="#00f0ff"
              transparent
              opacity={0.8}
              blending={THREE.AdditiveBlending}
            />
          </Cylinder>
        </group>
      )}
    </group>
  );
};

export default OrbitingSatellite;
