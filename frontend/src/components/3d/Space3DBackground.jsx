/**
 * Space3DBackground.jsx — ClimaXTwin
 * Master 3D Full-Viewport Space Background Component matching NASA/ISRO Climate Command Center concept.
 * Contains:
 * - Centrally placed 3D Earth Globe behind main dashboard
 * - ISRO Earth Observation Satellite beaming blue laser to Earth (Upper Right)
 * - Saturn with ring system (Upper Left)
 * - 3D Floating Astronaut with gold visor (Middle/Lower Right)
 * - Pedestal Platform (Bottom)
 * - Bio-Orbs & Climate Particles
 */

import React from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { EarthGlobe } from './EarthGlobe';
import { IsroSatellite } from './IsroSatellite';
import { OrbitalRings } from './OrbitalRings';
import { ClimateParticles } from './ClimateParticles';
import { DataNetwork } from './DataNetwork';
import { SpacePlanets } from './SpacePlanets';
import { Astronaut } from './Astronaut';
import { PedestalPlatform } from './PedestalPlatform';

export const Space3DBackground = ({
  isPerformanceMode = false,
  cameraPos = [0, 0, 7.0],
  className = "canvas-container"
}) => {
  const earthCenter = [0, 0.1, -0.6];

  return (
    <div className={className}>
      <Canvas
        frameloop="always"
        camera={{ position: cameraPos, fov: 50 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        {/* Bright Environmental Space Lighting */}
        <ambientLight intensity={2.2} color="#ffffff" />
        <directionalLight position={[8, 8, 8]} intensity={4.5} color="#ffffff" />
        <directionalLight position={[-8, -4, 4]} intensity={2.0} color="#00f0ff" />
        <pointLight position={[0, 0, 4]} intensity={3.5} color="#00f0ff" />
        <pointLight position={[-4, 2, 2]} intensity={2.5} color="#10b981" />

        {/* 1. Deep Space Starfield & Climate Particles */}
        <ClimateParticles isPerformanceMode={isPerformanceMode} count={160} />

        {/* 2. Primary 3D Earth Globe (Centrally placed behind cards) */}
        <EarthGlobe isPerformanceMode={isPerformanceMode} position={earthCenter} radius={3.1} />

        {/* 3. ISRO Earth Observation Satellite (Top Right) */}
        <IsroSatellite isPerformanceMode={isPerformanceMode} earthCenter={earthCenter} orbitRadius={3.2} orbitSpeed={0.5} />

        {/* 4. Distributed 3D Planets, Saturn, and Eco Bio-Orbs */}
        <SpacePlanets isPerformanceMode={isPerformanceMode} />

        {/* 5. 3D Floating Astronaut (Right side space drift) */}
        <Astronaut isPerformanceMode={isPerformanceMode} />

        {/* 6. Holographic Orbital Rings */}
        <OrbitalRings isPerformanceMode={isPerformanceMode} position={earthCenter} radius={3.2} />

        {/* 7. Telemetry Data Network & Sensor Nodes */}
        <DataNetwork isPerformanceMode={isPerformanceMode} earthCenter={earthCenter} />

        {/* 8. Glowing Circular Pedestal Base Platform */}
        <PedestalPlatform isPerformanceMode={isPerformanceMode} position={[0, -3.2, -0.5]} />

        {/* Camera Auto-Rotate Motion */}
        <OrbitControls
          enableZoom={false}
          enablePan={false}
          autoRotate={!isPerformanceMode}
          autoRotateSpeed={0.6}
          rotateSpeed={0.3}
          maxPolarAngle={Math.PI / 1.7}
          minPolarAngle={Math.PI / 2.6}
        />
      </Canvas>
    </div>
  );
};

export default Space3DBackground;
