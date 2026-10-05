import React, { useEffect, useState } from 'react';
import MainLayout from '../../layouts/MainLayout';
import verificationService from '../../services/verificationService';

const statusColor = { VALID: 'text-emerald-400', INVALID: 'text-red-400', SUSPICIOUS: 'text-yellow-400', MISSING: 'text-slate-500' };

const VerificationPage = () => {
  const [auditStatus, setAuditStatus] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    verificationService.getAuditStatus().then(setAuditStatus).finally(() => setLoading(false));
  }, []);

  return (
    <MainLayout>
      <h1 className="text-3xl font-bold text-slate-100 mb-2">Data Verification Engine</h1>
      <p className="text-slate-400 mb-8">Real-time telemetry quality audit: VALID / INVALID / SUSPICIOUS / MISSING</p>

      {loading ? (
        <div className="text-slate-500">Loading audit data...</div>
      ) : auditStatus && (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {[
            { label: 'Total Verified', value: auditStatus.total_verified, color: 'text-slate-200' },
            { label: 'Valid', value: auditStatus.valid_count, color: 'text-emerald-400' },
            { label: 'Suspicious', value: auditStatus.suspicious_count, color: 'text-yellow-400' },
            { label: 'Invalid', value: auditStatus.invalid_count, color: 'text-red-400' },
            { label: 'Missing', value: auditStatus.missing_count, color: 'text-slate-500' },
            { label: 'Health Score', value: auditStatus.health_score, color: 'text-cyan-400' },
          ].map((stat) => (
            <div key={stat.label} className="bg-slate-900 border border-slate-700 rounded-2xl p-5">
              <div className="text-slate-400 text-sm">{stat.label}</div>
              <div className={`text-3xl font-bold ${stat.color}`}>{stat.value}</div>
            </div>
          ))}
        </div>
      )}
    </MainLayout>
  );
};

export default VerificationPage;
