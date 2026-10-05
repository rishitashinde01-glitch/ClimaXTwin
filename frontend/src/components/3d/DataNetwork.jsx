/**
 * DataNetwork.jsx — ClimaXTwin
 * Holographic 3D Data Lines and Telemetry Nodes linking:
 * ISRO Satellite -> Earth -> Sensor Nodes -> Digital Twin.
 * NO HTML text overlays.
 */

import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Sphere } from '@react-three/drei';
import * as THREE from 'three';

function SensorNodeMarker({ position, color = "#10b981" }) {
  const pulseRef = useRef();

  useFrame(({ clock }) => {
    if (pulseRef.current) {
      const s = 1 + Math.sin(clock.getElapsedTime() * 4) * 0.4;
      pulseRef.current.scale.set(s, s, s);
    }
  });

  return (
    <group position={position}>
      {/* 3D Sensor Node Sphere */}
      <Sphere args={[0.12, 16, 16]}>
        <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.6} />
      </Sphere>

      {/* Pulsing Outer Energy Aura */}
      <group ref={pulseRef}>
        <Sphere args={[0.24, 16, 16]}>
          <meshBasicMaterial
            color={color}
            transparent
            opacity={0.5}
            blending={THREE.AdditiveBlending}
          />
        </Sphere>
      </group>
    </group>
  );
}

export const DataNetwork = ({ isPerformanceMode, earthCenter = [1.8, 0.2, -0.5] }) => {
  const lineRef1 = useRef();
  const lineRef2 = useRef();

  // Curve 1: Satellite orbit to active node
  const curve1 = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(earthCenter[0] + 3.2, earthCenter[1] + 1.8, 1.5),
    new THREE.Vector3(earthCenter[0] + 1.2, earthCenter[1] + 0.8, 1.2),
    new THREE.Vector3(earthCenter[0] - 0.8, earthCenter[1] + 0.9, 1.6)
  );
  const geom1 = new THREE.BufferGeometry().setFromPoints(curve1.getPoints(32));

  // Curve 2: Node to second node
  const curve2 = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(earthCenter[0] - 0.8, earthCenter[1] + 0.9, 1.6),
    new THREE.Vector3(earthCenter[0] - 2.2, earthCenter[1] - 0.4, 1.0),
    new THREE.Vector3(earthCenter[0] - 3.5, earthCenter[1] - 1.2, 0.5)
  );
  const geom2 = new THREE.BufferGeometry().setFromPoints(curve2.getPoints(32));

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (lineRef1.current) lineRef1.current.material.dashOffset = -t * 0.9;
    if (lineRef2.current) lineRef2.current.material.dashOffset = -t * 0.7;
  });

  if (isPerformanceMode) return null;

  return (
    <group>
      {/* Dashed Animated Data Stream 1 */}
      <line ref={lineRef1} geometry={geom1}>
        <lineDashedMaterial
          color="#00f0ff"
          dashSize={0.25}
          gapSize={0.12}
          linewidth={3}
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
        />
      </line>

      {/* Dashed Animated Data Stream 2 */}
      <line ref={lineRef2} geometry={geom2}>
        <lineDashedMaterial
          color="#10b981"
          dashSize={0.2}
          gapSize={0.1}
          linewidth={3}
          transparent
          opacity={0.85}
          blending={THREE.AdditiveBlending}
        />
      </line>

      {/* Pure 3D Sensor Node Spheres */}
      <SensorNodeMarker position={[earthCenter[0] - 0.8, earthCenter[1] + 0.9, 1.6]} color="#10b981" />
      <SensorNodeMarker position={[earthCenter[0] - 3.5, earthCenter[1] - 1.2, 0.5]} color="#00f0ff" />
      <SensorNodeMarker position={[earthCenter[0] + 1.2, earthCenter[1] + 2.2, -0.4]} color="#38bdf8" />
      <SensorNodeMarker position={[earthCenter[0] - 2.4, earthCenter[1] + 1.8, -0.8]} color="#10b981" />
      <SensorNodeMarker position={[earthCenter[0] + 2.6, earthCenter[1] - 1.5, 0.8]} color="#00f0ff" />
    </group>
  );
};
