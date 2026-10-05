/**
 * Astronaut.jsx — ClimaXTwin
 * 3D Low-Poly Floating Astronauts moving & tumbling across space.
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Box, Sphere, Cylinder } from '@react-three/drei';

function SingleAstronaut({ position, scale = 0.5, speed = 1.0, floatOffset = 0 }) {
  const ref = useRef();

  useFrame(({ clock }) => {
    if (ref.current) {
      const t = clock.getElapsedTime() * speed + floatOffset;
      ref.current.position.y = position[1] + Math.sin(t * 0.9) * 0.35;
      ref.current.position.x = position[0] + Math.cos(t * 0.4) * 0.2;
      ref.current.rotation.x = Math.sin(t * 0.5) * 0.25;
      ref.current.rotation.y = t * 0.3;
      ref.current.rotation.z = Math.cos(t * 0.4) * 0.2;
    }
  });

  return (
    <group ref={ref} position={position} scale={[scale, scale, scale]}>
      {/* Helmet Shell */}
      <Sphere args={[0.34, 24, 24]} position={[0, 0.55, 0]}>
        <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.8} />
      </Sphere>

      {/* Golden Reflective Visor */}
      <Sphere args={[0.26, 16, 16]} position={[0, 0.56, 0.15]} scale={[1, 0.7, 0.7]}>
        <meshStandardMaterial
          color="#f59e0b"
          roughness={0.1}
          metalness={0.95}
          emissive="#fbbf24"
          emissiveIntensity={0.5}
        />
      </Sphere>

      {/* Main Spacesuit Torso */}
      <Box args={[0.52, 0.68, 0.36]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#f8fafc" roughness={0.4} metalness={0.3} />
      </Box>

      {/* Chest Telemetry Pack */}
      <Box args={[0.3, 0.32, 0.12]} position={[0, 0.05, 0.21]}>
        <meshStandardMaterial color="#0284c7" roughness={0.3} metalness={0.6} />
      </Box>
      <Sphere args={[0.035, 8, 8]} position={[-0.09, 0.12, 0.28]}>
        <meshBasicMaterial color="#10b981" />
      </Sphere>
      <Sphere args={[0.035, 8, 8]} position={[0.09, 0.12, 0.28]}>
        <meshBasicMaterial color="#00f0ff" />
      </Sphere>

      {/* Backpack Life Support Unit */}
      <Box args={[0.55, 0.72, 0.28]} position={[0, 0.05, -0.3]}>
        <meshStandardMaterial color="#cbd5e1" roughness={0.5} metalness={0.5} />
      </Box>

      {/* Left Arm */}
      <group position={[-0.4, 0.1, 0]} rotation={[0, 0, 0.4]}>
        <Cylinder args={[0.095, 0.085, 0.52, 12]} position={[0, -0.22, 0]}>
          <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
        </Cylinder>
        <Sphere args={[0.095, 12, 12]} position={[0, -0.5, 0]}>
          <meshStandardMaterial color="#06b6d4" roughness={0.3} />
        </Sphere>
      </group>

      {/* Right Arm */}
      <group position={[0.4, 0.1, 0]} rotation={[0, 0, -0.5]}>
        <Cylinder args={[0.095, 0.085, 0.52, 12]} position={[0, -0.22, 0]}>
          <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
        </Cylinder>
        <Sphere args={[0.095, 12, 12]} position={[0, -0.5, 0]}>
          <meshStandardMaterial color="#06b6d4" roughness={0.3} />
        </Sphere>
      </group>

      {/* Left Leg */}
      <group position={[-0.16, -0.48, 0]} rotation={[0.25, 0, 0.12]}>
        <Cylinder args={[0.105, 0.095, 0.62, 12]} position={[0, -0.32, 0]}>
          <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
        </Cylinder>
        <Box args={[0.14, 0.11, 0.24]} position={[0, -0.65, 0.06]}>
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </Box>
      </group>

      {/* Right Leg */}
      <group position={[0.16, -0.48, 0]} rotation={[-0.15, 0, -0.12]}>
        <Cylinder args={[0.105, 0.095, 0.62, 12]} position={[0, -0.32, 0]}>
          <meshStandardMaterial color="#f1f5f9" roughness={0.4} />
        </Cylinder>
        <Box args={[0.14, 0.11, 0.24]} position={[0, -0.65, 0.06]}>
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </Box>
      </group>
    </group>
  );
}

export const Astronaut = ({ isPerformanceMode }) => {
  return (
    <group>
      {/* Astronaut 1 (Lower Right) */}
      <SingleAstronaut position={[3.2, -1.8, 1.2]} scale={0.52} speed={1.0} floatOffset={0} />

      {/* Astronaut 2 (Top Left) */}
      <SingleAstronaut position={[-3.2, 1.8, 1.0]} scale={0.42} speed={0.8} floatOffset={2.5} />
    </group>
  );
};
