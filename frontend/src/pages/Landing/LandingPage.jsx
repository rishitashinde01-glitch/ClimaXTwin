import React from 'react';
import { Link } from 'react-router-dom';

const LandingPage = () => {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center text-center px-6">
      <h1 className="text-5xl font-bold text-cyan-400 mb-4 tracking-tight">
        🌍 ClimaXTwin
      </h1>
      <p className="text-slate-400 text-lg max-w-xl mb-8">
        A competition-ready Climate Digital Twin platform combining IoT sensors,
        NASA climate data, AI predictions, and real-time environmental monitoring.
      </p>
      <div className="flex gap-4">
        <Link
          to="/register"
          className="px-6 py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-900 font-semibold rounded-xl transition-all"
        >
          Get Started
        </Link>
        <Link
          to="/login"
          className="px-6 py-3 border border-slate-600 hover:border-cyan-500 text-slate-300 rounded-xl transition-all"
        >
          Sign In
        </Link>
      </div>
    </div>
  );
};

export default LandingPage;
