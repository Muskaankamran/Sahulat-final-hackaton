import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LayoutDashboard,
  CalendarCheck,
  Wallet,
  UserCircle,
  Search,
  ShieldCheck,
  ArrowRight,
  Clock,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { useAuth } from '../../context/AuthContext';
import api from '../../api/axios';

export const CUSTOMER_NAV = [
  { to: '/customer/dashboard', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/customer/bookings', label: 'My Bookings', icon: CalendarCheck },
  { to: '/customer/wallet', label: 'Wallet & Receipts', icon: Wallet },
  { to: '/customer/profile', label: 'Profile Settings', icon: UserCircle },
];

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [wallet, setWallet] = useState({ balance: 0 });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const [bRes, wRes, cRes] = await Promise.all([
          api.get('/bookings/my'),
          api.get('/wallet'),
          api.get('/services/categories'),
        ]);
        if (active) {
          setBookings(bRes.data.bookings || []);
          setWallet(wRes.data.wallet || { balance: 0 });
          setCategories(cRes.data.categories || []);
        }
      } catch (error) {
        console.error('Failed to poll customer dashboard:', error);
      } finally {
        if (active) setLoading(false);
      }
    };

    loadData();
    const intervalId = setInterval(loadData, 5000);
    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, []);

  const activeBookings = bookings.filter(
    (b) => !['Completed', 'Cancelled'].includes(b.status)
  );
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name?.split(' ')[0]}!`}
      subtitle="Book verified professionals, track active visits, and manage your Sahulat wallet."
      navItems={CUSTOMER_NAV}
    >
      {/* Metrics Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Wallet Balance</p>
          <p className="text-2xl font-extrabold text-brand-600 mt-1">
            PKR {wallet.balance?.toLocaleString()}
          </p>
          <Link
            to="/customer/wallet"
            className="text-xs font-semibold text-slate-600 hover:text-brand-600 mt-2 inline-block"
          >
            + Add Simulated Funds →
          </Link>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Active Bookings</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{activeBookings.length}</p>
          <p className="text-xs text-slate-500 mt-2">Updates automatically every 5 seconds</p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-xs font-bold text-slate-500 uppercase">Completed Services</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">{completedCount}</p>
          <p className="text-xs text-slate-500 mt-2">Total bookings: {bookings.length}</p>
        </div>

        <div className="bg-brand-600 text-white p-5 rounded-2xl flex flex-col justify-between">
          <div>
            <p className="text-xs font-bold uppercase text-brand-100">Need Help Today?</p>
            <p className="text-base font-bold mt-1">Book a verified expert in 60 seconds</p>
          </div>
          <Link
            to="/services"
            className="mt-3 inline-flex items-center gap-1.5 text-xs font-bold bg-white text-brand-700 px-3.5 py-2 rounded-xl w-fit hover:bg-brand-50"
          >
            <Search className="w-3.5 h-3.5" /> Browse Marketplace
          </Link>
        </div>
      </div>

      {/* Quick Category Pills */}
      <div className="mb-8">
        <h2 className="text-base font-extrabold text-slate-900 mb-3">Quick Book by Category</h2>
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <Link
              key={c._id}
              to={`/services?category=${encodeURIComponent(c.name)}`}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:border-brand-600 text-xs font-bold text-slate-700 hover:text-brand-700 transition"
            >
              {c.name}
            </Link>
          ))}
        </div>
      </div>

      {/* Upcoming / Live Bookings */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-base font-extrabold text-slate-900">Active & Upcoming Bookings</h2>
          <Link
            to="/customer/bookings"
            className="text-xs font-bold text-brand-600 hover:underline flex items-center gap-1"
          >
            Full History <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">Loading bookings...</div>
        ) : activeBookings.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-slate-700">No active bookings right now.</p>
            <Link
              to="/services"
              className="mt-3 inline-block px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
            >
              Explore Services
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {activeBookings.map((b) => (
              <div
                key={b._id}
                className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="text-xs font-bold text-brand-600">{b.trackingNumber}</span>
                    <StatusBadge status={b.status} />
                    <StatusBadge status={b.paymentStatus} />
                  </div>
                  <h3 className="font-bold text-slate-900 mt-1">{b.serviceSnapshot?.title}</h3>
                  <p className="text-xs text-slate-500 mt-1 flex items-center gap-3">
                    <span className="flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
                      {b.provider?.name}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      {b.scheduledDate} at {b.scheduledTime}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-sm font-extrabold text-slate-900">
                    PKR {b.price?.toLocaleString()}
                  </span>
                  <Link
                    to="/customer/bookings"
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-brand-50 text-xs font-bold text-slate-800"
                  >
                    Manage / Pay
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
