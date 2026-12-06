import React, { useEffect, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { ADMIN_NAV } from './AdminDashboard';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const { showToast } = useToast();

  const fetchCategories = async () => {
    const { data } = await api.get('/services/categories');
    setCategories(data.categories || []);
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    try {
      await api.post('/admin/categories', { name, description });
      showToast('Category added!');
      setName('');
      setDescription('');
      fetchCategories();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create category', 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Remove this category?')) return;
    try {
      await api.delete(`/admin/categories/${id}`);
      showToast('Category removed');
      fetchCategories();
    } catch (err) {
      showToast('Delete failed', 'error');
    }
  };

  return (
    <DashboardLayout
      title="Service Categories Management"
      subtitle="Add or organize service marketplace categories."
      navItems={ADMIN_NAV}
    >
      <div className="grid lg:grid-cols-12 gap-6">
        <div className="lg:col-span-4 bg-white rounded-2xl border border-slate-200 p-6 h-fit">
          <h2 className="text-base font-extrabold text-slate-900 mb-4">New Category</h2>
          <form onSubmit={handleAdd} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Category Name *</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Solar & Inverter Setup"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" /> Create Category
            </button>
          </form>
        </div>

        <div className="lg:col-span-8 grid sm:grid-cols-2 gap-4">
          {categories.map((cat) => (
            <div
              key={cat._id}
              className="bg-white rounded-2xl border border-slate-200 p-5 flex items-start justify-between gap-3"
            >
              <div>
                <h3 className="font-bold text-slate-900">{cat.name}</h3>
                <p className="text-xs text-slate-500 mt-1">{cat.description}</p>
              </div>
              <button
                onClick={() => handleDelete(cat._id)}
                className="p-1.5 text-slate-400 hover:text-rose-600"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}
