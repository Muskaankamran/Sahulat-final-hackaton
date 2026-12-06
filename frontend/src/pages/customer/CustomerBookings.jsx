import React, { useCallback, useEffect, useState } from 'react';
import { CreditCard, Star, XCircle, Clock, MapPin } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { CUSTOMER_NAV } from './CustomerDashboard';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

export default function CustomerBookings() {
  const [bookings, setBookings] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [payingId, setPayingId] = useState(null);

  // Review Modal
  const [reviewBooking, setReviewBooking] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');

  const { showToast } = useToast();

  const fetchBookings = useCallback(async (silent = false) => {
    try {
      const { data } = await api.get(`/bookings/my?status=${filter}`);
      setBookings(data.bookings || []);
    } catch (error) {
      if (silent) console.error('Failed to poll customer bookings:', error);
      else showToast('Failed to fetch bookings', 'error');
    } finally {
      setLoading(false);
    }
  }, [filter, showToast]);

  useEffect(() => {
    fetchBookings();
    const intervalId = setInterval(() => fetchBookings(true), 5000);
    return () => clearInterval(intervalId);
  }, [fetchBookings]);

  const handlePayBooking = async (booking) => {
    setPayingId(booking._id);
    try {
      const idempotencyKey = `pay_${booking._id}_${Date.now()}`;
      const { data } = await api.post('/wallet/pay-booking', {
        bookingId: booking._id,
        idempotencyKey,
      });
      showToast(data.message || 'Payment completed!');
      fetchBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Payment failed', 'error');
    } finally {
      setPayingId(null);
    }
  };

  const handleCancelBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to cancel this booking?')) return;
    try {
      await api.patch(`/bookings/${bookingId}/status`, {
        status: 'Cancelled',
        note: 'Cancelled by customer',
      });
      showToast('Booking cancelled');
      fetchBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Cancellation failed', 'error');
    }
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      await api.post(`/bookings/${reviewBooking._id}/review`, { rating, comment });
      showToast('Thank you for your review!');
      setReviewBooking(null);
      setComment('');
      fetchBookings();
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not submit review', 'error');
    }
  };

  return (
    <DashboardLayout
      title="My Bookings & Live Tracking"
      subtitle="Track technician progress, pay via wallet, or rate completed jobs. Updates refresh every 5 seconds."
      navItems={CUSTOMER_NAV}
    >
      {/* Status Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {['All', 'Requested', 'Accepted', 'On the way', 'In Progress', 'Completed', 'Cancelled'].map(
          (st) => (
            <button
              key={st}
              onClick={() => setFilter(st)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition ${
                filter === st
                  ? 'bg-brand-600 text-white'
                  : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {st}
            </button>
          )
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-sm text-slate-500">Loading your bookings...</div>
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          No bookings found under "{filter}".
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
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-extrabold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded-md">
                      {b.trackingNumber}
                    </span>
                    <StatusBadge status={b.status} />
                    <StatusBadge status={b.paymentStatus} />
                  </div>
                  <h3 className="text-lg font-extrabold text-slate-900 mt-1.5">
                    {b.serviceSnapshot?.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    Provider: <strong className="text-slate-700">{b.provider?.name}</strong> (
                    {b.provider?.phone || 'N/A'})
                  </p>
                </div>

                <div className="text-right">
                  <p className="text-xl font-extrabold text-slate-900">
                    PKR {b.price?.toLocaleString()}
                  </p>
                  <p className="text-xs text-slate-500 flex items-center justify-end gap-1 mt-1">
                    <Clock className="w-3.5 h-3.5" />
                    {b.scheduledDate} • {b.scheduledTime}
                  </p>
                </div>
              </div>

              <div className="text-xs text-slate-600 bg-slate-50 p-3 rounded-xl flex items-center gap-2">
                <MapPin className="w-4 h-4 text-brand-600 shrink-0" />
                <span>
                  {b.address} ({b.area})
                </span>
              </div>

              {/* Status History Strip */}
              <div className="flex flex-wrap gap-2 text-[11px]">
                {b.statusHistory?.map((h, idx) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-medium"
                  >
                    {h.status} • {new Date(h.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                ))}
              </div>

              {/* Actions */}
              <div className="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
                {b.paymentStatus === 'unpaid' && b.status !== 'Cancelled' && (
                  <button
                    onClick={() => handlePayBooking(b)}
                    disabled={payingId === b._id}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                  >
                    <CreditCard className="w-3.5 h-3.5" />
                    {payingId === b._id ? 'Processing...' : 'Pay via Wallet'}
                  </button>
                )}

                {['Requested', 'Accepted'].includes(b.status) && (
                  <button
                    onClick={() => handleCancelBooking(b._id)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Cancel Booking
                  </button>
                )}

                {b.status === 'Completed' && !b.isReviewed && (
                  <button
                    onClick={() => setReviewBooking(b)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition"
                  >
                    <Star className="w-3.5 h-3.5" />
                    Rate Provider
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Review Modal */}
      {reviewBooking && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-lg font-extrabold text-slate-900">
              Rate {reviewBooking.provider?.name}
            </h3>
            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Rating (1–5)</label>
                <select
                  value={rating}
                  onChange={(e) => setRating(Number(e.target.value))}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                >
                  <option value={5}>5 — Excellent</option>
                  <option value={4}>4 — Very Good</option>
                  <option value={3}>3 — Good</option>
                  <option value={2}>2 — Fair</option>
                  <option value={1}>1 — Poor</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Feedback</label>
                <textarea
                  rows={3}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Share your experience..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setReviewBooking(null)}
                  className="px-4 py-2 rounded-xl border text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
                >
                  Submit Review
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
