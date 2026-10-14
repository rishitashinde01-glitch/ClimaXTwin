/**
 * Farm3DScene.jsx — ClimaXTwin Interactive 3D Environmental & Microclimate Digital Twin
 * Features:
 * - 4 Selectable Environmental Plots with realistic soil moisture color dynamics
 * - Growth stage foliage height (Seedling -> Vegetative -> Flowering -> Maturity)
 * - Animated irrigation pipe water flow & mist emitters (active when irrigation is ON)
 * - Rain particle simulation (active when rain detected)
 * - Dynamic sun & ambient illumination keyed to lux telemetry
 * - Holographic status beacons (Green / Amber / Red / Grey)
 * - OrbitControls for 360° inspection on desktop & mobile
 */

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder, Sphere, Ring, Html } from '@react-three/drei';
import * as THREE from 'three';

// --- Rain Particle System ---
function RainParticles({ isRaining = false, intensity = 'light' }) {
  const rainCount = intensity === 'heavy' ? 450 : 180;
  const geomRef = useRef();

  const [positions, velocities] = useMemo(() => {
    const pos = new Float32Array(rainCount * 3);
    const vel = new Float32Array(rainCount);
    for (let i = 0; i < rainCount; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 14;     // x
      pos[i * 3 + 1] = Math.random() * 8 + 0.5;    // y
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14; // z
      vel[i] = 0.15 + Math.random() * 0.15;
    }
    return [pos, vel];
  }, [rainCount]);

  useFrame(() => {
    if (!geomRef.current || !isRaining) return;
    const posAttr = geomRef.current.attributes.position;
    for (let i = 0; i < rainCount; i++) {
      posAttr.array[i * 3 + 1] -= velocities[i];
      if (posAttr.array[i * 3 + 1] < 0.05) {
        posAttr.array[i * 3 + 1] = 8.0;
      }
    }
    posAttr.needsUpdate = true;
  });

  if (!isRaining) return null;

  return (
    <points>
      <bufferGeometry ref={geomRef}>
        <bufferAttribute
          attach="attributes-position"
          count={rainCount}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#38bdf8"
        size={0.06}
        transparent
        opacity={0.75}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

// --- Animated Irrigation Flow Mesh ---
function IrrigationPipeSystem({ isIrrigating = false }) {
  const pulseRef = useRef();

  useFrame(({ clock }) => {
    if (pulseRef.current && isIrrigating) {
      pulseRef.current.position.x = ((clock.getElapsedTime() * 1.5) % 6) - 3;
    }
  });

  return (
    <group position={[0, 0.12, 0]}>
      {/* Main East-West Supply Pipeline */}
      <Cylinder args={[0.05, 0.05, 7.8, 16]} rotation={[0, 0, Math.PI / 2]}>
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
      </Cylinder>

      {/* Main North-South Distribution Pipeline */}
      <Cylinder args={[0.05, 0.05, 7.8, 16]} rotation={[Math.PI / 2, 0, 0]}>
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.3} />
      </Cylinder>

      {/* Animated Water Flow Wave when irrigation is active */}
      {isIrrigating && (
        <group ref={pulseRef}>
          <Sphere args={[0.1, 16, 16]}>
            <meshBasicMaterial color="#00f0ff" transparent opacity={0.85} />
          </Sphere>
        </group>
      )}
    </group>
  );
}

// --- Individual Crop Plot Component ---
function PrecisionPlot({
  plot,
  isSelected,
  onSelect,
  soilMoisture,
  isIrrigating,
}) {
  const { plot_code, name, crop_name, current_stage, position_3d = [0, 0, 0], advisory } = plot;
  const statusColor = advisory?.status_color || 'Green';

  // Dynamic soil color based on moisture %
  const soilColor = useMemo(() => {
    const m = soilMoisture ?? 45;
    if (m < 28) return '#8c7355'; // Dry pale loam
    if (m > 65) return '#24160e'; // Dark saturated soil
    return '#4a3325';             // Optimal rich soil
  }, [soilMoisture]);

  // Crop row parameters by growth stage
  const stageVisuals = useMemo(() => {
    switch (current_stage) {
      case 'Seedling':
        return { height: 0.12, count: 4, cropColor: '#22c55e', topColor: '#4ade80' };
      case 'Flowering':
        return {
          height: 0.42,
          count: 5,
          cropColor: '#059669',
          topColor: crop_name === 'Maize' ? '#eab308' : (crop_name === 'Cotton' ? '#f8fafc' : '#fbbf24')
        };
      case 'Maturity':
        return {
          height: 0.50,
          count: 5,
          cropColor: crop_name === 'Wheat' ? '#d97706' : '#15803d',
          topColor: crop_name === 'Cotton' ? '#ffffff' : '#f59e0b'
        };
      case 'Vegetative':
      default:
        return { height: 0.28, count: 5, cropColor: '#10b981', topColor: '#34d399' };
    }
  }, [current_stage, crop_name]);

  // Status Beacon Color Hex
  const beaconHex = useMemo(() => {
    switch (statusColor) {
      case 'Red': return '#ef4444';
      case 'Amber': return '#f59e0b';
      case 'Grey': return '#94a3b8';
      case 'Green':
      default: return '#10b981';
    }
  }, [statusColor]);

  const [x, , z] = position_3d;

  return (
    <group position={[x, 0, z]} onClick={(e) => { e.stopPropagation(); onSelect(plot); }}>
      {/* Plot Base Soil Bed */}
      <Box args={[3.2, 0.22, 3.2]} position={[0, 0.11, 0]}>
        <meshStandardMaterial color={soilColor} roughness={0.9} metalness={0.1} />
      </Box>

      {/* Selected Holographic Boundary Frame */}
      {isSelected && (
        <group position={[0, 0.24, 0]}>
          <Ring args={[2.1, 2.18, 4]} rotation={[-Math.PI / 2, 0, Math.PI / 4]}>
            <meshBasicMaterial color="#00f0ff" transparent opacity={0.9} side={THREE.DoubleSide} />
          </Ring>
        </group>
      )}

      {/* Crop Rows */}
      {[-1.1, -0.55, 0, 0.55, 1.1].slice(0, stageVisuals.count).map((zOffset, idx) => (
        <group key={idx} position={[0, 0.22 + stageVisuals.height / 2, zOffset]}>
          <Cylinder args={[0.07, 0.09, 2.7, 8]} rotation={[0, 0, Math.PI / 2]}>
            <meshStandardMaterial color={stageVisuals.cropColor} roughness={0.6} />
          </Cylinder>
          {/* Bloom / Foliage Highlights */}
          <Sphere args={[0.10, 8, 8]} position={[0, stageVisuals.height / 2, 0]}>
            <meshStandardMaterial color={stageVisuals.topColor} roughness={0.4} />
          </Sphere>
        </group>
      ))}

      {/* Irrigation Drip Lateral Tube */}
      <Cylinder args={[0.02, 0.02, 2.9, 8]} rotation={[0, 0, Math.PI / 2]} position={[0, 0.23, 1.4]}>
        <meshStandardMaterial color="#1e293b" metalness={0.8} />
      </Cylinder>

      {/* Water Spray Sheen when Plot is being Irrigated */}
      {isIrrigating && (
        <Box args={[3.1, 0.05, 3.1]} position={[0, 0.25, 0]}>
          <meshBasicMaterial color="#38bdf8" transparent opacity={0.25} />
        </Box>
      )}

      {/* Holographic Sensor Beacon Post & Globe */}
      <group position={[1.3, 0.22, 1.3]}>
        <Cylinder args={[0.02, 0.02, 0.5, 8]} position={[0, 0.25, 0]}>
          <meshStandardMaterial color="#475569" />
        </Cylinder>
        <Sphere args={[0.12, 16, 16]} position={[0, 0.55, 0]}>
          <meshStandardMaterial color={beaconHex} emissive={beaconHex} emissiveIntensity={isSelected ? 1.2 : 0.7} />
        </Sphere>
      </group>

      {/* Floating 3D HTML Billboard Tag */}
      <Html position={[0, 1.1, 0]} center distanceFactor={8} pointerEvents="none">
        <div
          onClick={(e) => { e.stopPropagation(); onSelect(plot); }}
          className={`cursor-pointer px-2.5 py-1 rounded-lg border backdrop-blur-md font-mono text-[11px] whitespace-nowrap shadow-xl transition-all duration-300 pointer-events-auto ${
            isSelected
              ? 'bg-cyan-950/90 border-cyan-400 text-cyan-200 shadow-[0_0_15px_rgba(6,182,212,0.5)] scale-110 font-bold'
              : 'bg-slate-950/85 border-slate-700 text-slate-300 hover:border-cyan-400'
          }`}
        >
          <div className="flex items-center gap-1.5">
            <span
              className="w-2 h-2 rounded-full inline-block animate-pulse"
              style={{ backgroundColor: beaconHex }}
            />
            <span className="font-bold">{plot_code}: {crop_name}</span>
            <span className="text-[9px] text-slate-400">({current_stage})</span>
          </div>
          <div className="text-[10px] text-slate-400 mt-0.5 flex items-center justify-between gap-2">
            <span>💧 {soilMoisture !== undefined ? `${soilMoisture}%` : '--'}</span>
            <span style={{ color: beaconHex }} className="font-semibold">{statusColor}</span>
          </div>
        </div>
      </Html>
    </group>
  );
}

// --- Farm Field Boundary & Access Roads ---
function FarmSurroundings() {
  return (
    <group position={[0, 0, 0]}>
      {/* Main Agro Terrain Base */}
      <Box args={[14, 0.2, 14]} position={[0, -0.1, 0]}>
        <meshStandardMaterial color="#1e1814" roughness={0.95} />
      </Box>

      {/* Access Dirt Road Crossing */}
      <Box args={[14, 0.02, 0.7]} position={[0, 0.01, 0]}>
        <meshStandardMaterial color="#3e2c1e" roughness={0.9} />
      </Box>
      <Box args={[0.7, 0.02, 14]} position={[0, 0.01, 0]}>
        <meshStandardMaterial color="#3e2c1e" roughness={0.9} />
      </Box>

      {/* Farm Perimeter Fence Posts */}
      {[-6.5, 6.5].map((x) =>
        [-6.5, -3.2, 0, 3.2, 6.5].map((z, idx) => (
          <Cylinder key={`fx-${x}-${idx}`} args={[0.04, 0.04, 0.8, 8]} position={[x, 0.4, z]}>
            <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.5} />
          </Cylinder>
        ))
      )}
      {[-6.5, 6.5].map((z) =>
        [-6.5, -3.2, 0, 3.2, 6.5].map((x, idx) => (
          <Cylinder key={`fz-${z}-${idx}`} args={[0.04, 0.04, 0.8, 8]} position={[x, 0.4, z]}>
            <meshStandardMaterial color="#64748b" metalness={0.5} roughness={0.5} />
          </Cylinder>
        ))
      )}
    </group>
  );
}

export const Farm3DScene = ({
  plots = [],
  selectedPlot = null,
  onSelectPlot,
  simulationState = {},
  isSimulationMode = true,
  liveReadings = {},
}) => {
  const {
    soilMoisture = 45,
    temperature = 26,
    lightLux = 42000,
    rainfallDetected = false,
    rainfallAmount = 0,
    irrigationActive = false,
  } = simulationState;

  // Calculate dynamic sun illumination based on light lux
  const sunIntensity = useMemo(() => {
    const clampedLux = Math.max(500, Math.min(80000, lightLux || 30000));
    return 1.2 + (clampedLux / 80000) * 2.8;
  }, [lightLux]);

  const ambientColor = useMemo(() => {
    if (temperature > 38) return '#ffe4e6'; // Subtle heat shimmer warm tint
    if (lightLux < 2000) return '#0f172a';   // Twilight blue
    return '#f8fafc';
  }, [temperature, lightLux]);

  return (
    <div className="w-full h-[520px] rounded-2xl relative overflow-hidden glass-panel border border-emerald-500/30 shadow-2xl bg-slate-950">
      <Canvas
        camera={{ position: [0, 9.5, 11], fov: 45 }}
        gl={{ antialias: true, alpha: false }}
        onPointerDown={(e) => {
          // If clicking background, don't deselect
        }}
      >
        <color attach="background" args={['#020617']} />

        {/* Ambient & Directional Sun Lighting */}
        <ambientLight intensity={1.2} color={ambientColor} />
        <directionalLight
          position={[10, 16, 8]}
          intensity={sunIntensity}
          color="#fffbeb"
          castShadow
        />
        <pointLight position={[-6, 4, -6]} intensity={1.5} color="#00f0ff" />
        <pointLight position={[6, 4, 6]} intensity={1.5} color="#10b981" />

        {/* Rain FX */}
        <RainParticles
          isRaining={rainfallDetected || rainfallAmount > 0.5}
          intensity={rainfallAmount > 15 ? 'heavy' : 'light'}
        />

        {/* Terrain and Access Lanes */}
        <FarmSurroundings />

        {/* Central Water Pipeline Grid */}
        <IrrigationPipeSystem isIrrigating={irrigationActive} />

        {/* 4 Agricultural Plots */}
        {plots.map((plot) => {
          const isSelected = selectedPlot?.plot_code === plot.plot_code;

          // If selected plot in simulation mode, show simulated moisture; else default
          const currentPlotMoisture = isSimulationMode && isSelected
            ? soilMoisture
            : (plot.telemetry?.soil_moisture ?? 48);

          return (
            <PrecisionPlot
              key={plot.plot_code}
              plot={plot}
              isSelected={isSelected}
              onSelect={onSelectPlot}
              soilMoisture={currentPlotMoisture}
              isIrrigating={isSelected && irrigationActive}
            />
          );
        })}

        {/* Smooth OrbitControls */}
        <OrbitControls
          enableZoom={true}
          enablePan={false}
          maxPolarAngle={Math.PI / 2.15}
          minPolarAngle={Math.PI / 6}
          dampingFactor={0.05}
          autoRotate={false}
        />
      </Canvas>

      {/* Floating HUD Overlays */}
      <div className="absolute top-3 left-3 bg-slate-950/90 border border-emerald-500/40 backdrop-blur-md px-3.5 py-1.5 rounded-xl font-mono text-xs text-emerald-300 flex items-center gap-2.5 shadow-xl pointer-events-auto">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
        <span className="font-bold tracking-wider">CLIMAXTWIN 3D MICRO-TWIN</span>
        <span className="text-[10px] text-slate-300 px-2 py-0.5 rounded bg-slate-900 border border-slate-700">
          {isSimulationMode ? '🧪 SIMULATION VIRTUAL' : '📡 LIVE HARDWARE MESH'}
        </span>
      </div>

      {/* Visual Status Legend */}
      <div className="absolute bottom-3 left-3 bg-slate-950/90 border border-slate-800 backdrop-blur-md px-3 py-1.5 rounded-xl font-mono text-[10px] flex items-center gap-3 shadow-lg pointer-events-auto">
        <div className="flex items-center gap-1 text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500"></span> Optimal
        </div>
        <div className="flex items-center gap-1 text-yellow-400">
          <span className="w-2 h-2 rounded-full bg-yellow-500"></span> Monitor
        </div>
        <div className="flex items-center gap-1 text-red-400">
          <span className="w-2 h-2 rounded-full bg-red-500"></span> Alert
        </div>
        <div className="flex items-center gap-1 text-slate-400">
          <span className="w-2 h-2 rounded-full bg-slate-500"></span> Offline
        </div>
      </div>

      {/* Interaction Hint */}
      <div className="absolute bottom-3 right-3 bg-slate-950/85 border border-slate-800 backdrop-blur-md px-3 py-1.5 rounded-xl font-mono text-[10px] text-slate-400 flex items-center gap-2 pointer-events-auto">
        <span>🖱️ Click plot to inspect</span>
        <span>•</span>
        <span>🔄 Drag to rotate / scroll to zoom</span>
      </div>
    </div>
  );
};

export default Farm3DScene;
