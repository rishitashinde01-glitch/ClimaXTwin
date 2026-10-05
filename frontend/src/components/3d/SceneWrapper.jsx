/**
 * SceneWrapper.jsx — ClimaXTwin
 * Wrapper delegating to ClimateSpaceEnvironment for backward compatibility.
 */

import React from 'react';
import { ClimateSpaceEnvironment } from './ClimateSpaceEnvironment';

export const SceneWrapper = ({ 
  children, 
  isPerformanceMode = false,
  className = "canvas-container"
}) => {
  return (
    <>
      <ClimateSpaceEnvironment isPerformanceMode={isPerformanceMode} className={className} />
      {children}
    </>
  );
};
