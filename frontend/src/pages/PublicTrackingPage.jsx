import React, { useState } from 'react';
import { Search, CheckCircle2, Clock, MapPin, ShieldCheck } from 'lucide-react';
import Navbar from '../components/Navbar';
import StatusBadge from '../components/StatusBadge';
import api from '../api/axios';

const LIFECYCLE_STEPS = ['Requested', 'Accepted', 'On the way', 'In Progress', 'Completed'];

export default function PublicTrackingPage() {
  const [trackingId, setTrackingId] = useState('SH-2026-0001');
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTrack = async (e) => {
    e.preventDefault();
    if (!trackingId.trim()) return;
    setLoading(true);
    setError('');
    setBooking(null);
    try {
      const { data } = await api.get(`/bookings/track/${encodeURIComponent(trackingId.trim())}`);
      setBooking(data.booking);
    } catch (err) {
      setError(err.response?.data?.message || 'Booking not found.');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = booking ? LIFECYCLE_STEPS.indexOf(booking.status) : -1;

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />
      <div className="max-w-3xl mx-auto px-4 py-12">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold text-slate-900">Track Your Sahulat Booking</h1>
          <p className="text-sm text-slate-500 mt-1">
            Enter your tracking number (e.g. SH-2026-0001) to view real-time status history
          </p>
        </div>

        <form
          onSubmit={handleTrack}
          className="flex gap-2 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm mb-8"
        >
          <input
            type="text"
            value={trackingId}
            onChange={(e) => setTrackingId(e.target.value)}
            placeholder="Enter Tracking ID (e.g. SH-2026-0001)"
            className="flex-1 px-4 py-2.5 text-sm font-semibold uppercase focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2.5 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 flex items-center gap-2"
          >
            <Search className="w-4 h-4" />
            {loading ? 'Searching...' : 'Track'}
          </button>
        </form>

        {error && (
          <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-semibold text-center">
            {error}
          </div>
        )}

        {booking && (
          <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 pb-5">
              <div>
                <p className="text-xs font-bold text-brand-600">{booking.trackingNumber}</p>
                <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {booking.serviceSnapshot?.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Category: {booking.serviceSnapshot?.category} • Area: {booking.area}
                </p>
              </div>
              <StatusBadge status={booking.status} />
            </div>

            {/* Stepper */}
            {booking.status !== 'Cancelled' && (
              <div className="grid grid-cols-5 gap-2 py-2">
                {LIFECYCLE_STEPS.map((step, idx) => {
                  const done = idx <= currentStepIndex;
                  return (
                    <div key={step} className="text-center">
                      <div
                        className={`h-2 rounded-full mb-2 ${
                          done ? 'bg-brand-600' : 'bg-slate-200'
                        }`}
                      />
                      <span
                        className={`text-[11px] font-bold ${
                          done ? 'text-brand-700' : 'text-slate-400'
                        }`}
                      >
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="grid sm:grid-cols-3 gap-4 bg-slate-50 p-4 rounded-2xl text-xs">
              <div>
                <span className="text-slate-500 block">Scheduled Slot</span>
                <span className="font-bold text-slate-900 mt-0.5 flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-brand-600" />
                  {booking.scheduledDate} • {booking.scheduledTime}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Assigned Specialist</span>
                <span className="font-bold text-slate-900 mt-0.5 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                  {booking.provider?.name}
                </span>
              </div>
              <div>
                <span className="text-slate-500 block">Service Fee & Payment</span>
                <span className="font-bold text-slate-900 mt-0.5">
                  PKR {booking.price?.toLocaleString()} ({booking.paymentStatus})
                </span>
              </div>
            </div>

            {/* Immutable Audit Timeline */}
            <div>
              <h3 className="text-sm font-bold text-slate-900 mb-3">Status Audit History</h3>
              <div className="space-y-3 border-l-2 border-brand-200 ml-2 pl-4">
                {booking.statusHistory?.map((item, i) => (
                  <div key={i} className="relative">
                    <CheckCircle2 className="w-4 h-4 text-brand-600 bg-white -left-[25px] top-0.5 absolute" />
                    <p className="text-xs font-bold text-slate-900">{item.status}</p>
                    <p className="text-xs text-slate-600">{item.note}</p>
                    <p className="text-[11px] text-slate-400">
                      {new Date(item.timestamp).toLocaleString()}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
