/**
 * EarthModel.jsx — ClimaXTwin
 * Re-exports EarthGlobe and ClimateParticles for backward compatibility.
 */

import { EarthGlobe } from './EarthGlobe';
import { ClimateParticles } from './ClimateParticles';

export const EarthModel = ({ isPerformanceMode }) => {
  return <EarthGlobe isPerformanceMode={isPerformanceMode} />;
};

export const FloatingDataParticles = ({ count = 50 }) => {
  return <ClimateParticles count={count} />;
};
