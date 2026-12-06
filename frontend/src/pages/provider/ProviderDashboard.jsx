import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  ShieldCheck,
  Briefcase,
  Wrench,
  Calendar,
  AlertTriangle,
  Star,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export const PROVIDER_NAV = [
  { to: '/provider/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/provider/bookings', label: 'Job Requests & Active', icon: Briefcase },
  { to: '/provider/services', label: 'My Services', icon: Wrench },
  { to: '/provider/verification', label: 'Verification & Docs', icon: ShieldCheck },
  { to: '/provider/availability', label: 'Availability Calendar', icon: Calendar },
];

export default function ProviderDashboard() {
  const { user, providerProfile, setProviderProfile } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [wallet, setWallet] = useState({ balance: 0 });

  useEffect(() => {
    let active = true;
    const loadProviderData = async () => {
      try {
        const [pRes, bRes, wRes] = await Promise.all([
          api.get('/providers/me'),
          api.get('/bookings/my'),
          api.get('/wallet'),
        ]);
        if (active) {
          setProviderProfile(pRes.data.profile);
          setBookings(bRes.data.bookings || []);
          setWallet(wRes.data.wallet || { balance: 0 });
        }
      } catch (error) {
        console.error('Failed to poll provider dashboard:', error);
      }
    };

    loadProviderData();
    const intervalId = setInterval(loadProviderData, 5000);
    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, [setProviderProfile]);

  const status = providerProfile?.verificationStatus || 'unsubmitted';
  const pendingRequests = bookings.filter((b) => b.status === 'Requested');
  const activeJobs = bookings.filter((b) =>
    ['Accepted', 'On the way', 'In Progress'].includes(b.status)
  );
  const completedJobs = bookings.filter((b) => b.status === 'Completed');

  return (
    <DashboardLayout
      title={`Provider Studio — ${user?.name}`}
      subtitle="Manage incoming job requests, update statuses, and track earnings."
      navItems={PROVIDER_NAV}
    >
      {/* Verification Banner */}
      {status !== 'verified' && (
        <div className="mb-6 p-5 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-extrabold text-amber-950">
                Verification Status: <span className="uppercase">{status}</span>
              </h3>
              <p className="text-xs text-amber-800 mt-0.5">
                Only verified providers can accept customer bookings. Upload your CNIC or trade
                certificate via ImageKit to get verified.
              </p>
            </div>
          </div>
          <Link
            to="/provider/verification"
            className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold"
          >
            Complete Verification →
          </Link>
        </div>
      )}

      {/* KPIs */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Wallet Earnings</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            PKR {wallet.balance?.toLocaleString()}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Lifetime: PKR {(providerProfile?.totalEarnings || 0).toLocaleString()}
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">New Job Requests</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">{pendingRequests.length}</p>
          <Link
            to="/provider/bookings"
            className="text-xs font-semibold text-brand-600 mt-1 inline-block"
          >
            Review requests →
          </Link>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Active & Completed</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">
            {activeJobs.length} / {completedJobs.length}
          </p>
          <p className="text-xs text-slate-500 mt-1">Active vs Completed jobs</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Customer Rating</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1 flex items-center gap-1.5">
            <Star className="w-5 h-5 fill-amber-400 text-amber-400" />
            {providerProfile?.ratingAverage || 'New'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Based on {providerProfile?.ratingCount || 0} reviews
          </p>
        </div>
      </div>

      {/* Recent Bookings */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">Recent Bookings</h2>
          <Link to="/provider/bookings" className="text-xs font-bold text-brand-600">
            Manage All Jobs →
          </Link>
        </div>
        {bookings.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">
            No bookings yet. Ensure your profile is verified and services are listed!
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {bookings.slice(0, 5).map((b) => (
              <div key={b._id} className="p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-brand-600">{b.trackingNumber}</span>
                    <StatusBadge status={b.status} />
                  </div>
                  <p className="font-bold text-slate-900 mt-1">{b.serviceSnapshot?.title}</p>
                  <p className="text-xs text-slate-500">
                    Customer: {b.customer?.name} • {b.scheduledDate} ({b.scheduledTime})
                  </p>
                </div>
                <span className="text-sm font-extrabold text-slate-900">
                  PKR {b.price?.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
