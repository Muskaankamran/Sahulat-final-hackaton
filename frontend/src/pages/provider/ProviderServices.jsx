import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { PROVIDER_NAV } from './ProviderDashboard';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

export default function ProviderServices() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: '',
    category: 'Home Cleaning',
    price: '1500',
    durationMinutes: '60',
    area: user?.area || 'DHA Karachi',
    description: '',
  });
  const [creating, setCreating] = useState(false);

  const loadServices = async () => {
    try {
      const [sRes, cRes] = await Promise.all([
        api.get(`/services?providerId=${user._id}`),
        api.get('/services/categories'),
      ]);
      setServices(sRes.data.services || []);
      setCategories(cRes.data.categories || []);
    } catch (err) {
      // handled
    }
  };

  useEffect(() => {
    if (user?._id) loadServices();
  }, [user]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await api.post('/services', form);
      showToast('Service added to marketplace!');
      setForm({ ...form, title: '', description: '' });
      loadServices();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to add service', 'error');
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this service listing?')) return;
    try {
      await api.delete(`/services/${id}`);
      showToast('Service deleted');
      loadServices();
    } catch (err) {
      showToast('Delete failed', 'error');
    }
  };

  return (
    <DashboardLayout
      title="My Listed Services"
      subtitle="Add and manage the services customers can book from your profile."
      navItems={PROVIDER_NAV}
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-6 h-fit">
          <h2 className="text-base font-extrabold text-slate-900 mb-4">Add New Service</h2>
          <form onSubmit={handleCreate} className="space-y-3.5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Service Title *</label>
              <input
                type="text"
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                placeholder="e.g. Full Split AC Deep Cleaning"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  {categories.map((c) => (
                    <option key={c._id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Price (PKR) *</label>
                <input
                  type="number"
                  min={100}
                  required
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Duration (Mins)
                </label>
                <input
                  type="number"
                  min={15}
                  value={form.durationMinutes}
                  onChange={(e) => setForm({ ...form, durationMinutes: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Primary Area</label>
                <input
                  type="text"
                  value={form.area}
                  onChange={(e) => setForm({ ...form, area: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Description *</label>
              <textarea
                rows={3}
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Explain what is included in this service..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              {creating ? 'Publishing...' : 'Publish Service'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          {services.length === 0 ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-sm text-slate-500">
              You haven't added any services yet.
            </div>
          ) : (
            services.map((srv) => (
              <div
                key={srv._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between gap-4"
              >
                <div>
                  <span className="text-xs font-bold text-brand-700 bg-brand-50 px-2.5 py-0.5 rounded">
                    {srv.category}
                  </span>
                  <h3 className="font-bold text-slate-900 mt-1.5">{srv.title}</h3>
                  <p className="text-xs text-slate-600 mt-1">{srv.description}</p>
                  <p className="text-sm font-extrabold text-slate-900 mt-2">
                    PKR {srv.price?.toLocaleString()} • {srv.durationMinutes} mins • {srv.area}
                  </p>
                </div>
                <button
                  onClick={() => handleDelete(srv._id)}
                  className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
