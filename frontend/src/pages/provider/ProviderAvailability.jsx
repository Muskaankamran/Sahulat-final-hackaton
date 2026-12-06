import React, { useEffect, useState } from 'react';
import DashboardLayout from '../../components/DashboardLayout';
import { PROVIDER_NAV } from './ProviderDashboard';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

export default function ProviderAvailability() {
  const [availability, setAvailability] = useState([]);
  const [saving, setSaving] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/providers/me').then((res) => {
      setAvailability(res.data.profile?.availability || []);
    });
  }, []);

  const updateSlot = (index, field, value) => {
    setAvailability((prev) =>
      prev.map((slot, idx) => (idx === index ? { ...slot, [field]: value } : slot))
    );
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.put('/providers/me', { availability });
      showToast('Weekly availability schedule updated!');
    } catch (err) {
      showToast('Failed to save schedule', 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout
      title="Provider Availability Calendar"
      subtitle="Set your weekly working hours so customers know when you are available."
      navItems={PROVIDER_NAV}
    >
      <div className="max-w-2xl bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
        {availability.map((slot, idx) => (
          <div
            key={slot.day}
            className="flex flex-wrap items-center justify-between gap-4 p-3.5 rounded-2xl border border-slate-100 bg-slate-50"
          >
            <label className="flex items-center gap-3 font-bold text-sm text-slate-800 w-36">
              <input
                type="checkbox"
                checked={slot.isAvailable}
                onChange={(e) => updateSlot(idx, 'isAvailable', e.target.checked)}
                className="rounded text-brand-600"
              />
              {slot.day}
            </label>

            {slot.isAvailable ? (
              <div className="flex items-center gap-2 text-xs">
                <input
                  type="time"
                  value={slot.startTime}
                  onChange={(e) => updateSlot(idx, 'startTime', e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                />
                <span>to</span>
                <input
                  type="time"
                  value={slot.endTime}
                  onChange={(e) => updateSlot(idx, 'endTime', e.target.value)}
                  className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white font-semibold"
                />
              </div>
            ) : (
              <span className="text-xs font-semibold text-slate-400">Unavailable / Off</span>
            )}
          </div>
        ))}

        <button
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
        >
          {saving ? 'Saving Schedule...' : 'Save Weekly Schedule'}
        </button>
      </div>
    </DashboardLayout>
  );
}
