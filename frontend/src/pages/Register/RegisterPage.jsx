import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import authService from '../../services/authService';
import { useAuthContext } from '../../context/AuthContext';
import Space3DBackground from '../../components/3d/Space3DBackground';
import { getInitialBaseUrl, DEFAULT_PRODUCTION_API_URL } from '../../services/api';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { refreshAuth } = useAuthContext();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  
  // Backend URL Config state (Optional Developer override)
  const [showConfig, setShowConfig] = useState(false);
  const [apiUrl, setApiUrl] = useState(
    localStorage.getItem('climatetwin_api_url') || getInitialBaseUrl()
  );
  const [configSaved, setConfigSaved] = useState(false);

  const saveApiUrl = () => {
    localStorage.setItem('climatetwin_api_url', apiUrl.trim());
    setConfigSaved(true);
    setTimeout(() => setConfigSaved(false), 2000);
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      await authService.register(email, password, fullName);
      if (refreshAuth) await refreshAuth();
      navigate('/dashboard');
    } catch (err) {
      const msg = err?.userFriendlyMessage || err?.response?.data?.detail || err?.message || 'Registration failed. Unable to reach ClimaXTwin server.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };


  return (
    <div className="min-h-screen bg-transparent relative overflow-hidden flex items-center justify-center px-4 py-8">
      {/* 3D Space Background Layer */}
      <Space3DBackground />

      {/* Register Card Overlay */}
      <div className="glass-panel border border-emerald-500/30 rounded-2xl p-6 sm:p-8 w-full max-w-md shadow-2xl relative z-10 backdrop-blur-xl">
        <h2 className="text-xl sm:text-2xl font-bold text-emerald-400 mb-6 text-center tracking-wider text-glow-emerald">
          Create ClimaXTwin Account
        </h2>
        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg px-4 py-2.5 mb-4 text-xs sm:text-sm font-mono flex items-center gap-2">
            <span>⚠️</span> {error}
          </div>
        )}
        <form onSubmit={handleRegister} className="space-y-4">
          <input
            id="full-name"
            type="text"
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-emerald-400 font-mono text-sm"
          />
          <input
            id="reg-email"
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-emerald-400 font-mono text-sm"
            required
          />
          <input
            id="reg-password"
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-slate-950/80 border border-slate-700 rounded-xl px-4 py-3 text-slate-100 focus:outline-none focus:border-emerald-400 font-mono text-sm"
            required
          />
          <button
            id="register-submit"
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold py-3 rounded-xl transition-all shadow-[0_0_15px_rgba(16,185,129,0.3)] disabled:opacity-50"
          >
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-slate-400 text-sm text-center mt-5 font-mono">
          Have an account? <Link to="/login" className="text-emerald-400 font-bold hover:underline">Sign In</Link>
        </p>

        {/* Server Endpoint Config Toggle */}
        <div className="mt-6 pt-4 border-t border-slate-800 text-center">
          <button
            onClick={() => setShowConfig(!showConfig)}
            className="text-[11px] font-mono text-slate-400 hover:text-cyan-400 flex items-center justify-center gap-1.5 mx-auto transition-colors"
          >
            <span>⚙️</span> {showConfig ? 'Hide Server Config' : 'Mobile Server Connection URL'}
          </button>

          {showConfig && (
            <div className="mt-3 p-3 rounded-xl bg-slate-950/90 border border-cyan-500/30 text-left space-y-2 animate-fadeIn">
              <label className="text-[10px] font-mono text-slate-300 block uppercase">
                Backend API Base URL
              </label>
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder={DEFAULT_PRODUCTION_API_URL}
                className="w-full bg-slate-900 border border-slate-700 rounded-lg px-3 py-1.5 text-cyan-300 font-mono text-xs focus:border-cyan-400 outline-none"
              />
              <div className="flex items-center justify-between pt-1">
                <span className="text-[9px] text-slate-500 font-mono">
                  {configSaved ? '✓ Saved!' : 'Developer override (Leave blank for production default)'}
                </span>
                <button
                  type="button"
                  onClick={saveApiUrl}
                  className="px-3 py-1 bg-cyan-500/20 text-cyan-300 hover:bg-cyan-500/30 border border-cyan-400/40 rounded-lg text-xs font-mono"
                >
                  Save URL
                </button>
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
