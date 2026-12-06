import React, { useEffect, useState } from 'react';
import {
  LayoutDashboard,
  ShieldCheck,
  Users,
  CalendarCheck,
  FolderKanban,
  Download,
  Printer,
} from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import api from '../../api/axios';

export const ADMIN_NAV = [
  { to: '/admin/dashboard', label: 'Analytics Overview', icon: LayoutDashboard, end: true },
  { to: '/admin/verifications', label: 'Provider Verifications', icon: ShieldCheck },
  { to: '/admin/bookings', label: 'All Bookings', icon: CalendarCheck },
  { to: '/admin/users', label: 'Users & Providers', icon: Users },
  { to: '/admin/categories', label: 'Service Categories', icon: FolderKanban },
];

export default function AdminDashboard() {
  const [stats, setStats] = useState(null);

  useEffect(() => {
    let active = true;
    const loadStats = async () => {
      try {
        const { data } = await api.get('/admin/stats');
        if (active) setStats(data.stats);
      } catch (error) {
        console.error('Failed to poll admin analytics:', error);
      }
    };

    loadStats();
    const intervalId = setInterval(loadStats, 5000);
    return () => {
      active = false;
      clearInterval(intervalId);
    };
  }, []);

  const handleExportCSV = async () => {
    try {
      const response = await api.get('/admin/export/bookings-csv', { responseType: 'blob' });
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'sahulat-bookings-report.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
      showToast('CSV report downloaded!');
    } catch (err) {
      showToast('Export failed', 'error');
    }
  };

  if (!stats) {
    return (
      <DashboardLayout title="Admin Analytics" navItems={ADMIN_NAV}>
        <div className="py-12 text-center text-sm text-slate-500">Loading platform metrics...</div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout
      title="Admin Command Center"
      subtitle="Live MongoDB analytics, verification pipeline, and marketplace revenue."
      navItems={ADMIN_NAV}
    >
      {/* Export Actions */}
      <div className="flex flex-wrap justify-end gap-3 mb-6 no-print">
        <button
          onClick={handleExportCSV}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
        >
          <Download className="w-4 h-4" /> Export Bookings CSV
        </button>
        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold"
        >
          <Printer className="w-4 h-4" /> Print / Save PDF Report
        </button>
      </div>

      {/* Top KPI Grid */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-[11px] font-bold uppercase text-slate-500">Customers</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalCustomers}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-[11px] font-bold uppercase text-slate-500">Total Providers</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalProviders}</p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-[11px] font-bold uppercase text-slate-500">Verified Providers</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">
            {stats.verifiedProviders}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-[11px] font-bold uppercase text-slate-500">Pending Apps</p>
          <p className="text-2xl font-extrabold text-amber-600 mt-1">
            {stats.pendingApplications}
          </p>
        </div>
        <div className="bg-white p-5 rounded-2xl border border-slate-200">
          <p className="text-[11px] font-bold uppercase text-slate-500">Total Bookings</p>
          <p className="text-2xl font-extrabold text-slate-900 mt-1">{stats.totalBookings}</p>
        </div>
        <div className="bg-brand-600 text-white p-5 rounded-2xl">
          <p className="text-[11px] font-bold uppercase text-brand-100">Paid Volume</p>
          <p className="text-xl font-extrabold mt-1">
            PKR {stats.totalSimulatedRevenue?.toLocaleString()}
          </p>
        </div>
      </div>

      {/* Breakdown Grids */}
      <div className="grid lg:grid-cols-3 gap-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="text-sm font-extrabold text-slate-900 mb-4">Bookings by Status</h3>
          <div className="space-y-3">
            {stats.bookingsByStatus?.map((item) => (
              <div key={item.status} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{item.status}</span>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 font-bold text-slate-900">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="text-sm font-extrabold text-slate-900 mb-4">Bookings by Category</h3>
          <div className="space-y-3">
            {stats.bookingsByCategory?.map((item) => (
              <div key={item.category} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{item.category}</span>
                <span className="font-bold text-brand-700">
                  {item.count} (PKR {item.revenue?.toLocaleString()})
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="text-sm font-extrabold text-slate-900 mb-4">Bookings by Area</h3>
          <div className="space-y-3">
            {stats.bookingsByArea?.map((item) => (
              <div key={item.area} className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-700">{item.area}</span>
                <span className="font-bold text-slate-900">
                  {item.count} (PKR {item.revenue?.toLocaleString()})
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
