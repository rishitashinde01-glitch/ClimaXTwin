/**
 * Space3DBackground.jsx — ClimaXTwin
 * Master 3D Full-Viewport Space Background Component.
 * Contains:
 * - Large 3D Earth Globe
 * - ISRO Earth Observation Satellite with label
 * - 4+ Additional Planets (Blue, Green, Red, Moon, Saturn)
 * - 3D Floating Astronaut
 * - Starfield & Climate Particle Field
 * - Holographic Orbital Rings & Data Streams
 *
 * Renders inside a fixed full-viewport canvas behind the UI layer.
 */

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EarthGlobe } from './EarthGlobe';
import { IsroSatellite } from './IsroSatellite';
import { OrbitalRings } from './OrbitalRings';
import { ClimateParticles } from './ClimateParticles';
import { DataNetwork } from './DataNetwork';
import { FloatingClimateObjects } from './FloatingClimateObjects';
import { SpacePlanets } from './SpacePlanets';
import { Astronaut } from './Astronaut';

export const Space3DBackground = ({
  isPerformanceMode = false,
  cameraPos = [0, 0, 7.5],
  className = "canvas-container"
}) => {
  const earthCenter = [1.6, 0.1, -0.3];

  return (
    <div className={className}>
      <Canvas
        frameloop="always"
        camera={{ position: cameraPos, fov: 48 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        {/* Universal Environmental Space Lighting */}
        <ambientLight intensity={1.2} color="#0f172a" />
        <directionalLight position={[10, 8, 8]} intensity={3.5} color="#ffffff" />
        <pointLight position={[-6, -4, -4]} intensity={2.0} color="#00f0ff" />
        <pointLight position={[6, -6, 4]} intensity={2.0} color="#10b981" />

        {/* 1. Deep Space Starfield & Climate Particles */}
        <ClimateParticles isPerformanceMode={isPerformanceMode} />

        {/* 2. Primary 3D Earth Globe */}
        <EarthGlobe isPerformanceMode={isPerformanceMode} position={earthCenter} radius={2.8} />

        {/* 3. ISRO Earth Observation Satellite */}
        <IsroSatellite isPerformanceMode={isPerformanceMode} earthCenter={earthCenter} orbitRadius={3.6} orbitSpeed={0.5} />

        {/* 4. Distributed 3D Planets (Blue, Green, Red, Moon, Saturn) */}
        <SpacePlanets isPerformanceMode={isPerformanceMode} />

        {/* 5. 3D Floating Astronaut */}
        <Astronaut isPerformanceMode={isPerformanceMode} position={[3.2, -1.8, 1.2]} />

        {/* 6. Holographic Orbital Rings */}
        <OrbitalRings isPerformanceMode={isPerformanceMode} position={earthCenter} radius={3.6} />

        {/* 7. Telemetry Data Network & Sensor Nodes */}
        <DataNetwork isPerformanceMode={isPerformanceMode} earthCenter={earthCenter} />

        {/* 8. Floating Climate 3D Objects */}
        <FloatingClimateObjects isPerformanceMode={isPerformanceMode} />

        {/* Continuous Camera Auto-Rotate Motion */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!isPerformanceMode}
          autoRotateSpeed={0.8}
          rotateSpeed={0.3}
          maxPolarAngle={Math.PI / 1.7}
          minPolarAngle={Math.PI / 2.6}
        />
      </Canvas>
    </div>
  );
};

export default Space3DBackground;
