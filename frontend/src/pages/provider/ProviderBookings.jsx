import React, { useCallback, useEffect, useState } from 'react';
import { Check, X, Truck, Play, CheckCircle2, MapPin, Phone } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { PROVIDER_NAV } from './ProviderDashboard';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

export default function ProviderBookings() {
  const { providerProfile } = useAuth();
  const { showToast } = useToast();
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);

  const isVerified = providerProfile?.verificationStatus === 'verified';

  const fetchBookings = useCallback(async (silent = false) => {
    try {
      const { data } = await api.get(`/bookings/my?status=${filter}`);
      setBookings(data.bookings || []);
    } catch (error) {
      if (silent) console.error('Failed to poll provider bookings:', error);
      else showToast('Failed to load jobs', 'error');
    } finally {
      setLoading(false);
    }
  }, [filter, showToast]);

  useEffect(() => {
    fetchBookings();
    const intervalId = setInterval(() => fetchBookings(true), 5000);
    return () => clearInterval(intervalId);
  }, [fetchBookings]);

  const updateStatus = async (bookingId, nextStatus, note) => {
    try {
      await api.patch(`/bookings/${bookingId}/status`, { status: nextStatus, note });
      showToast(`Job status updated to ${nextStatus}`);
      fetchBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed', 'error');
    }
  };

  return (
    <DashboardLayout
      title="Job Requests & Active Bookings"
      subtitle="Accept requests and automatically refresh job updates every 5 seconds."
      navItems={PROVIDER_NAV}
    >
      <div className="flex flex-wrap gap-2 mb-6">
        {['All', 'Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'].map(
          (st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                filter === st
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600'
              }`}
            >
              {st}
            </button>
          )
        )}
      </div>

      {loading ? (
        <div className="py-12 text-center text-sm text-slate-500">Loading jobs...</div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          No jobs in this category.
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b._id}
              className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4 shadow-sm"
            >
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-extrabold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded">
                      {b.trackingNumber}
                    </span>
                    <StatusBadge status={b.status} />
                    <StatusBadge status={b.paymentStatus} />
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-1.5">
                    {b.serviceSnapshot?.title}
                  </h3>
                  <p className="text-xs text-slate-600 mt-1 flex items-center gap-3">
                    <span>
                      Customer: <strong>{b.customer?.name}</strong>
                    </span>
                    {b.customer?.phone && (
                      <span className="flex items-center gap-1">
                        <Phone className="w-3 h-3" /> {b.customer.phone}
                      </span>
                    )}
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xl font-extrabold text-slate-900">
                    PKR {b.price?.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {b.scheduledDate} at {b.scheduledTime}
                  </p>
                </div>
              </div>

              <div className="bg-slate-50 p-3 rounded-xl text-xs text-slate-700 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
                <span>
                  {b.address} ({b.area})
                </span>
                {b.notes && <span className="text-slate-500">• Note: "{b.notes}"</span>}
              </div>

              {/* Lifecycle Action Buttons */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap justify-end gap-2.5">
                {b.status === 'Requested' && (
                  <>
                    <button
                      onClick={() => updateStatus(b._id, 'Cancelled', 'Declined by provider')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold"
                    >
                      <X className="w-3.5 h-3.5" /> Reject
                    </button>
                    <button
                      disabled={!isVerified}
                      onClick={() => updateStatus(b._id, 'Accepted', 'Provider accepted booking')}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold disabled:opacity-50"
                    >
                      <Check className="w-3.5 h-3.5" />
                      {isVerified ? 'Accept Job' : 'Verification Required'}
                    </button>
                  </>
                )}

                {b.status === 'Accepted' && (
                  <button
                    onClick={() =>
                      updateStatus(b._id, 'On the way', 'Provider is traveling to customer location')
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold"
                  >
                    <Truck className="w-3.5 h-3.5" /> Mark On the Way
                  </button>
                )}

                {b.status === 'On the way' && (
                  <button
                    onClick={() => updateStatus(b._id, 'In Progress', 'Service work started')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
                  >
                    <Play className="w-3.5 h-3.5" /> Start Work (In Progress)
                  </button>
                )}

                {b.status === 'In Progress' && (
                  <button
                    onClick={() =>
                      updateStatus(b._id, 'Completed', 'Service completed successfully')
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Complete Job
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </DashboardLayout>
  );
}
