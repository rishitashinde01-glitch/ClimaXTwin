/**
 * FarmDigitalTwin.jsx — ClimaXTwin 3D Agricultural Digital Twin
 * 3D Precision Agriculture Field Scene featuring:
 * - Crop Plots & Soil Layers
 * - Irrigation Flow Channels
 * - Interactive Holographic Sensor Nodes
 * - Atmospheric / Weather Environmental Overlay
 */

import React, { useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Grid } from '@react-three/drei';
import { CropPlot } from './CropPlot';
import { IrrigationLayer } from './IrrigationLayer';
import { SensorNode } from './SensorNode';

export const FarmDigitalTwin = ({
  nodes = [],
  selectedNode = null,
  onSelectNode,
  activeLayer = 'Temperature'
}) => {
  const [hoveredNode, setHoveredNode] = useState(null);

  const defaultNodes = [
    { id: 'NODE-ALPHA-01', temp: '28.4°C', humidity: '55%', soil_moisture: '35%', aqi: 45, health: '✅ Online', pos: [-1.8, 0.4, -1.2] },
    { id: 'NODE-BETA-02', temp: '27.9°C', humidity: '58%', soil_moisture: '42%', aqi: 110, health: '⚠️ Warning', pos: [1.8, 0.4, -1.2] },
    { id: 'NODE-GAMMA-03', temp: '29.1°C', humidity: '50%', soil_moisture: '28%', aqi: 38, health: '✅ Online', pos: [0, 0.4, 1.5] },
  ];

  const renderNodes = nodes.length > 0
    ? nodes.map((n, idx) => ({
        ...n,
        pos: defaultNodes[idx % defaultNodes.length].pos
      }))
    : defaultNodes;

  return (
    <div className="w-full h-[480px] rounded-2xl relative overflow-hidden glass-panel border border-cyan-500/30 shadow-2xl">
      {/* 3D Canvas Scene */}
      <Canvas camera={{ position: [0, 5, 7], fov: 45 }}>
        <ambientLight intensity={1.5} color="#0f172a" />
        <directionalLight position={[8, 12, 6]} intensity={3.0} color="#ffffff" castShadow />
        <pointLight position={[-4, 2, -4]} intensity={2.0} color="#00f0ff" />
        <pointLight position={[4, 2, 4]} intensity={2.0} color="#10b981" />

        {/* Spatial Holographic Ground Grid */}
        <Grid
          args={[16, 16]}
          sectionSize={2}
          sectionColor="#00f0ff"
          cellColor="#0284c7"
          fadeDistance={20}
          cellThickness={1}
          sectionThickness={1.5}
        />

        {/* Agricultural Crop Plots */}
        <CropPlot position={[-1.8, 0, -1.2]} color="#065f46" plotName="Plot A (Wheat)" />
        <CropPlot position={[1.8, 0, -1.2]} color="#047857" plotName="Plot B (Maize)" />
        <CropPlot position={[0, 0, 1.5]} color="#059669" plotName="Plot C (Soybean)" />

        {/* Irrigation Layer Channels */}
        <IrrigationLayer position={[0, 0, 0]} />

        {/* Interactive Holographic Sensor Point Nodes */}
        {renderNodes.map((node) => (
          <SensorNode
            key={node.id}
            node={node}
            position={node.pos}
            isSelected={selectedNode?.id === node.id}
            onClick={(n) => onSelectNode && onSelectNode(n)}
          />
        ))}

        <OrbitControls
          enableZoom={true}
          enablePan={false}
          maxPolarAngle={Math.PI / 2.2}
          minPolarAngle={Math.PI / 6}
          autoRotate={true}
          autoRotateSpeed={0.5}
        />
      </Canvas>

      {/* Overlay Banner & Controls */}
      <div className="absolute top-3 left-3 bg-slate-950/85 border border-cyan-500/40 backdrop-blur-md px-3 py-1.5 rounded-xl font-mono text-xs text-cyan-300 flex items-center gap-2 shadow-lg z-10 pointer-events-auto">
        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
        <span className="font-bold tracking-wider">3D PRECISION FARM DIGITAL TWIN</span>
        <span className="text-[10px] text-slate-400 px-2 py-0.5 rounded bg-slate-900 border border-slate-700">
          Layer: {activeLayer}
        </span>
      </div>

      <div className="absolute bottom-3 right-3 bg-slate-950/85 border border-slate-800 backdrop-blur-md px-3 py-1.5 rounded-xl font-mono text-[10px] text-slate-400 flex items-center gap-3 z-10 pointer-events-auto">
        <span>🌱 Interactive Plots</span>
        <span>💧 Active Irrigation</span>
        <span>🛰️ Satellite Synced</span>
      </div>
    </div>
  );
};

export default FarmDigitalTwin;
