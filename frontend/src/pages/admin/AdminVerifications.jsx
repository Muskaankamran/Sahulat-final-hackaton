import React, { useEffect, useState } from 'react';
import { CheckCircle2, XCircle, ExternalLink, FileText } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { ADMIN_NAV } from './AdminDashboard';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

export default function AdminVerifications() {
  const [applications, setApplications] = useState([]);
  const [statusFilter, setStatusFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const { showToast } = useToast();

  const fetchApps = async () => {
    setLoading(true);
    try {
      const { data } = await api.get(`/admin/verifications?status=${statusFilter}`);
      setApplications(data.applications || []);
    } catch (err) {
      showToast('Failed to load verification applications', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApps();
  }, [statusFilter]);

  const handleDecision = async (profileId, action) => {
    let rejectionReason = '';
    if (action === 'reject') {
      rejectionReason = window.prompt('Enter rejection reason for provider:') || '';
      if (!rejectionReason) return;
    }
    try {
      const { data } = await api.patch(`/admin/verifications/${profileId}`, {
        action,
        rejectionReason,
      });
      showToast(data.message);
      fetchApps();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <DashboardLayout
      title="Provider Verification Applications"
      subtitle="Inspect ImageKit verification documents and approve or reject service providers."
      navItems={ADMIN_NAV}
    >
      <div className="flex flex-wrap gap-2 mb-6">
        {['All', 'pending', 'verified', 'rejected', 'unsubmitted'].map((st) => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize ${
              statusFilter === st
                ? 'bg-brand-600 text-white'
                : 'bg-white border border-slate-200 text-slate-600'
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading applications...</div>
      ) : applications.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          No applications match this filter.
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => (
            <div
              key={app._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      {app.user?.name} — {app.businessName}
                    </h3>
                    <StatusBadge status={app.verificationStatus} />
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {app.user?.email} • {app.user?.phone} • Experience: {app.experienceYears} yrs
                  </p>
                  <p className="text-xs text-slate-600 mt-2">{app.bio}</p>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => handleDecision(app._id, 'approve')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Approve
                  </button>
                  <button
                    onClick={() => handleDecision(app._id, 'reject')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold"
                  >
                    <XCircle className="w-4 h-4" /> Reject
                  </button>
                </div>
              </div>

              {/* ImageKit Documents */}
              <div className="bg-slate-50 p-4 rounded-2xl">
                <p className="text-xs font-bold uppercase text-slate-500 mb-2.5">
                  Uploaded ImageKit Documents ({app.documents?.length || 0})
                </p>
                {!app.documents || app.documents.length === 0 ? (
                  <p className="text-xs text-slate-400">No documents attached yet.</p>
                ) : (
                  <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {app.documents.map((doc) => (
                      <a
                        key={doc._id}
                        href={doc.url}
                        target="_blank"
                        rel="noreferrer"
                        className="flex items-center justify-between p-3 bg-white rounded-xl border border-slate-200 hover:border-brand-600 transition"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FileText className="w-4 h-4 text-brand-600 shrink-0" />
                          <div className="truncate">
                            <p className="text-xs font-bold text-slate-900 truncate">{doc.title}</p>
                            <p className="text-[11px] text-slate-400">{doc.docType}</p>
                          </div>
                        </div>
                        <ExternalLink className="w-4 h-4 text-brand-600 shrink-0" />
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
