import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { ADMIN_NAV } from './AdminDashboard';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState('All');
  const [search, setSearch] = useState('');
  const { showToast } = useToast();

  const fetchUsers = async () => {
    const params = new URLSearchParams();
    if (role !== 'All') params.append('role', role);
    if (search) params.append('search', search);
    const { data } = await api.get(`/admin/users?${params.toString()}`);
    setUsers(data.users || []);
  };

  useEffect(() => {
    fetchUsers();
  }, [role, search]);

  const handleToggle = async (userId) => {
    try {
      const { data } = await api.patch(`/admin/users/${userId}/toggle-status`);
      showToast(data.message);
      fetchUsers();
    } catch (err) {
      showToast(err.response?.data?.message || 'Action failed', 'error');
    }
  };

  return (
    <DashboardLayout
      title="Users & Providers Management"
      subtitle="Filter platform accounts and manage active access."
      navItems={ADMIN_NAV}
    >
      <div className="flex flex-wrap gap-3 mb-6">
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search name, email, or area..."
          className="px-4 py-2 rounded-xl border border-slate-200 bg-white text-sm w-72"
        />
        <select
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-sm"
        >
          <option value="All">All Roles</option>
          <option value="customer">Customers</option>
          <option value="provider">Providers</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b border-slate-200 font-bold uppercase text-slate-500">
            <tr>
              <th className="px-5 py-3.5">Name</th>
              <th className="px-5 py-3.5">Email</th>
              <th className="px-5 py-3.5">Role</th>
              <th className="px-5 py-3.5">Area</th>
              <th className="px-5 py-3.5">Status</th>
              <th className="px-5 py-3.5 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {users.map((u) => (
              <tr key={u._id} className="hover:bg-slate-50">
                <td className="px-5 py-4 font-bold text-slate-900">{u.name}</td>
                <td className="px-5 py-4">{u.email}</td>
                <td className="px-5 py-4 uppercase font-bold text-brand-700">{u.role}</td>
                <td className="px-5 py-4">{u.area}</td>
                <td className="px-5 py-4">
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold ${
                      u.isActive
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-rose-50 text-rose-700'
                    }`}
                  >
                    {u.isActive ? 'Active' : 'Suspended'}
                  </span>
                </td>
                <td className="px-5 py-4 text-right">
                  <button
                    onClick={() => handleToggle(u._id)}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 font-bold"
                  >
                    {u.isActive ? 'Deactivate' : 'Activate'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </DashboardLayout>
  );
}
