/**
 * CropPlot.jsx — ClimaXTwin 3D Agricultural Digital Twin
 * 3D plot representing agricultural field sectors with soil layers & crop rows.
 */

import React from 'react';
import { Box, Cylinder } from '@react-three/drei';

export const CropPlot = ({ position = [0, 0, 0], color = "#065f46", plotName = "Sector A" }) => {
  return (
    <group position={position}>
      {/* Base Soil Layer */}
      <Box args={[2.2, 0.2, 2.2]} position={[0, -0.1, 0]}>
        <meshStandardMaterial color="#332116" roughness={0.9} metalness={0.1} />
      </Box>

      {/* Top Agricultural Crop Bed */}
      <Box args={[2.0, 0.1, 2.0]} position={[0, 0.05, 0]}>
        <meshStandardMaterial color={color} roughness={0.7} metalness={0.2} />
      </Box>

      {/* Crop Rows */}
      {[-0.6, -0.2, 0.2, 0.6].map((offset, idx) => (
        <group key={idx} position={[offset, 0.15, 0]}>
          <Cylinder args={[0.04, 0.04, 1.8, 8]} rotation={[Math.PI / 2, 0, 0]}>
            <meshStandardMaterial color="#10b981" roughness={0.5} />
          </Cylinder>
        </group>
      ))}
    </group>
  );
};

export default CropPlot;
