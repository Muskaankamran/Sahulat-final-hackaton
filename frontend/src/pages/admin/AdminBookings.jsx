import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { ADMIN_NAV } from './AdminDashboard';
import api from '../../api/axios';

export default function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('All');

  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (status !== 'All') params.append('status', status);

    api.get(`/admin/bookings?${params.toString()}`).then((res) => {
      setBookings(res.data.bookings || []);
    });
  }, [search, status]);

  return (
    <DashboardLayout
      title="Platform Bookings Registry"
      subtitle="Search and audit all customer bookings across every service category."
      navItems={ADMIN_NAV}
    >
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search tracking ID, service, or area..."
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm w-72"
        />
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="All">All Statuses</option>
          <option value="Requested">Requested</option>
          <option value="Accepted">Accepted</option>
          <option value="On the way">On the way</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
          <option value="Cancelled">Cancelled</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 font-bold uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Tracking #</th>
              <th className="px-5 py-3.5">Service</th>
              <th className="px-5 py-3.5">Customer</th>
              <th className="px-5 py-3.5">Provider</th>
              <th className="px-5 py-3.5">Area</th>
              <th className="px-5 py-3.5">Price</th>
              <th className="px-5 py-3.5">Payment</th>
              <th className="px-5 py-3.5">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {bookings.map((b) => (
              <tr key={b._id} className="hover:bg-slate-50">
                <td className="px-5 py-4 font-bold text-brand-700">{b.trackingNumber}</td>
                <td className="px-5 py-4 font-semibold text-slate-900">
                  {b.serviceSnapshot?.title}
                </td>
                <td className="px-5 py-4">{b.customer?.name}</td>
                <td className="px-5 py-4">{b.provider?.name}</td>
                <td className="px-5 py-4">{b.area}</td>
                <td className="px-5 py-4 font-bold">PKR {b.price?.toLocaleString()}</td>
                <td className="px-5 py-4">
                  <StatusBadge status={b.paymentStatus} />
                </td>
                <td className="px-5 py-4">
                  <StatusBadge status={b.status} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
