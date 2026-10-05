/**
 * IsroSatellite.jsx — ClimaXTwin
 * Realistic 3D ISRO Earth-Observation Satellite continuously orbiting Earth in clear sight.
 */

import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Cylinder, Sphere } from '@react-three/drei';
import * as THREE from 'three';
import { createSolarPanelTexture } from './textures';

export const IsroSatellite = ({
  isPerformanceMode,
  earthCenter = [1.6, 0.1, -0.3],
  orbitRadius = 3.6,
  orbitSpeed = 0.6
}) => {
  const satelliteRef = useRef();
  const laserRef = useRef();

  const solarTexture = useMemo(() => createSolarPanelTexture(), []);

  useFrame(({ clock }) => {
    const elapsed = clock.getElapsedTime() * orbitSpeed;

    if (satelliteRef.current) {
      const x = earthCenter[0] + Math.cos(elapsed) * orbitRadius;
      const z = earthCenter[2] + Math.sin(elapsed) * orbitRadius;
      const y = earthCenter[1] + Math.sin(elapsed * 2) * 0.9;

      satelliteRef.current.position.set(x, y, z);
      satelliteRef.current.lookAt(earthCenter[0], earthCenter[1], earthCenter[2]);
    }

    if (laserRef.current) {
      const p = (clock.getElapsedTime() * 3) % 1;
      laserRef.current.scale.set(1, p, 1);
      laserRef.current.material.opacity = 0.95 * (1 - p);
    }
  });

  return (
    <group ref={satelliteRef}>
      {/* Central Satellite Chassis (Metallic Gold Foil) */}
      <Box args={[0.55, 0.55, 0.75]}>
        <meshStandardMaterial
          color="#f59e0b"
          metalness={0.9}
          roughness={0.1}
          emissive="#d97706"
          emissiveIntensity={0.5}
        />
      </Box>

      {/* ISRO Indian Tricolor Accent Strip */}
      <group position={[0, 0.3, 0]}>
        {/* Saffron */}
        <Box args={[0.56, 0.05, 0.76]} position={[0, 0.05, 0]}>
          <meshBasicMaterial color="#f97316" />
        </Box>
        {/* White */}
        <Box args={[0.56, 0.05, 0.76]} position={[0, 0, 0]}>
          <meshBasicMaterial color="#ffffff" />
        </Box>
        {/* Emerald Green */}
        <Box args={[0.56, 0.05, 0.76]} position={[0, -0.05, 0]}>
          <meshBasicMaterial color="#10b981" />
        </Box>
      </group>

      {/* Earth Observation Multispectral Optical Sensor Pod */}
      <Cylinder args={[0.14, 0.22, 0.45, 16]} position={[0, -0.4, 0]}>
        <meshStandardMaterial color="#06b6d4" metalness={0.95} roughness={0.05} />
      </Cylinder>
      <Sphere args={[0.12, 16, 16]} position={[0, -0.6, 0]}>
        <meshBasicMaterial color="#00f0ff" />
      </Sphere>

      {/* High-Gain Parabolic Communications Dish Antenna */}
      <group position={[0, 0.38, -0.2]} rotation={[-Math.PI / 4, 0, 0]}>
        <Cylinder args={[0.28, 0.02, 0.08, 16]}>
          <meshStandardMaterial color="#cbd5e1" metalness={0.8} roughness={0.2} />
        </Cylinder>
        <Cylinder args={[0.035, 0.035, 0.25, 8]} position={[0, 0.14, 0]}>
          <meshBasicMaterial color="#00f0ff" />
        </Cylinder>
      </group>

      {/* Port Solar Array Wing (Left) */}
      <group position={[-1.4, 0, 0]}>
        <Box args={[2.0, 0.04, 0.6]}>
          <meshStandardMaterial map={solarTexture} roughness={0.2} metalness={0.7} />
        </Box>
        <Cylinder args={[0.03, 0.03, 0.5, 8]} rotation={[0, 0, Math.PI / 2]} position={[1.05, 0, 0]}>
          <meshStandardMaterial color="#64748b" metalness={0.9} />
        </Cylinder>
      </group>

      {/* Starboard Solar Array Wing (Right) */}
      <group position={[1.4, 0, 0]}>
        <Box args={[2.0, 0.04, 0.6]}>
          <meshStandardMaterial map={solarTexture} roughness={0.2} metalness={0.7} />
        </Box>
        <Cylinder args={[0.03, 0.03, 0.5, 8]} rotation={[0, 0, Math.PI / 2]} position={[-1.05, 0, 0]}>
          <meshStandardMaterial color="#64748b" metalness={0.9} />
        </Cylinder>
      </group>

      {/* Downward Telemetry Laser Pulse Beam */}
      {!isPerformanceMode && (
        <group ref={laserRef} position={[0, -0.6, 0]}>
          <Cylinder args={[0.025, 0.12, 2.8, 8]} position={[0, -1.4, 0]}>
            <meshBasicMaterial
              color="#00f0ff"
              transparent
              opacity={0.8}
              blending={THREE.AdditiveBlending}
            />
          </Cylinder>
        </group>
      )}

      {/* ISRO Signal Beacon Glow */}
      <Sphere args={[0.08, 12, 12]} position={[0, 0.35, 0.4]}>
        <meshBasicMaterial color="#00f0ff" />
      </Sphere>
    </group>
  );
};
