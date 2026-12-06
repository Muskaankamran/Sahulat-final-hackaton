import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Search,
  ShieldCheck,
  Star,
  Clock,
  MapPin,
  Filter,
  X,
  Calendar,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function ServicesMarketplace() {
  const [searchParams] = useSearchParams();
  const [services, setServices] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'All');
  const [area, setArea] = useState('');
  const [verifiedOnly, setVerifiedOnly] = useState(true);

  // Booking Modal State
  const [selectedService, setSelectedService] = useState(null);
  const [bookingForm, setBookingForm] = useState({
    scheduledDate: '',
    scheduledTime: '11:00 AM',
    address: '',
    area: '',
    notes: '',
  });
  const [bookingSubmitting, setBookingSubmitting] = useState(false);

  const { user } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/services/categories').then((res) => {
      setCategories(res.data.categories || []);
    });
  }, []);

  useEffect(() => {
    const fetchServices = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (search) params.append('search', search);
        if (category && category !== 'All') params.append('category', category);
        if (area) params.append('area', area);
        if (verifiedOnly) params.append('verifiedOnly', 'true');

        const { data } = await api.get(`/services?${params.toString()}`);
        setServices(data.services || []);

        const bookId = searchParams.get('book');
        if (bookId && data.services) {
          const found = data.services.find((s) => s._id === bookId);
          if (found) openBookingModal(found);
        }
      } catch (err) {
        showToast('Failed to load services', 'error');
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, [search, category, area, verifiedOnly]);

  const openBookingModal = (service) => {
    if (!user) {
      showToast('Please sign in as a customer to book a service.', 'info');
      navigate('/login');
      return;
    }
    if (user.role !== 'customer') {
      showToast('Only Customer accounts can book services.', 'error');
      return;
    }
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];
    setSelectedService(service);
    setBookingForm({
      scheduledDate: tomorrow,
      scheduledTime: '11:00 AM',
      address: user.address || '',
      area: user.area || service.area || 'DHA Karachi',
      notes: '',
    });
  };

  const handleBookSubmit = async (e) => {
    e.preventDefault();
    setBookingSubmitting(true);
    try {
      const { data } = await api.post('/bookings', {
        serviceId: selectedService._id,
        ...bookingForm,
      });
      showToast(`Booking ${data.booking.trackingNumber} created!`);
      setSelectedService(null);
      navigate('/customer/bookings');
    } catch (err) {
      showToast(err.response?.data?.message || 'Could not create booking', 'error');
    } finally {
      setBookingSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Explore Verified Services
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Filter by category, area, or verified provider status
          </p>
        </div>

        {/* Filters Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm mb-8 grid sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
          <div className="lg:col-span-4 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search services..."
              className="w-full pl-10 pr-3 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-600"
            />
          </div>

          <div className="lg:col-span-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:border-brand-600"
            >
              <option value="All">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-3">
            <input
              type="text"
              value={area}
              onChange={(e) => setArea(e.target.value)}
              placeholder="Filter by area (e.g. DHA, Clifton)"
              className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-brand-600"
            />
          </div>

          <div className="lg:col-span-2 flex items-center justify-end">
            <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded text-brand-600 focus:ring-brand-500"
              />
              Verified Only
            </label>
          </div>
        </div>

        {/* Services Grid */}
        {loading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="h-64 bg-white rounded-2xl border border-slate-200 animate-pulse" />
            ))}
          </div>
        ) : services.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center">
            <Filter className="w-10 h-10 text-slate-300 mx-auto mb-3" />
            <h3 className="text-lg font-bold text-slate-900">No matching services found</h3>
            <p className="text-sm text-slate-500 mt-1">
              Try adjusting your filters or clearing the search query.
            </p>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((srv) => {
              const isVerified = srv.providerProfile?.verificationStatus === 'verified';
              return (
                <div
                  key={srv._id}
                  className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700">
                        {srv.category}
                      </span>
                      {isVerified ? (
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full">
                          <ShieldCheck className="w-3.5 h-3.5" /> Verified
                        </span>
                      ) : (
                        <span className="text-xs font-semibold text-amber-600">
                          Pending Verification
                        </span>
                      )}
                    </div>

                    <h3 className="mt-3 text-lg font-bold text-slate-900">{srv.title}</h3>
                    <p className="mt-2 text-sm text-slate-600 line-clamp-3">{srv.description}</p>

                    <div className="mt-4 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-brand-600" />
                        {srv.area}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-brand-600" />
                        {srv.durationMinutes} mins
                      </span>
                      {srv.providerProfile?.ratingAverage > 0 && (
                        <span className="flex items-center gap-1 font-semibold text-amber-600">
                          <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                          {srv.providerProfile.ratingAverage}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <div>
                      <p className="text-xs font-medium text-slate-500">
                        by {srv.provider?.name}
                      </p>
                      <p className="text-lg font-extrabold text-slate-900">
                        PKR {srv.price.toLocaleString()}
                      </p>
                    </div>
                    <button
                      onClick={() => openBookingModal(srv)}
                      disabled={!isVerified}
                      className="px-4 py-2.5 rounded-xl bg-brand-600 text-white text-xs font-bold hover:bg-brand-700 transition disabled:bg-slate-200 disabled:text-slate-500 disabled:cursor-not-allowed"
                    >
                      {isVerified ? 'Book Service' : 'Unverified'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Booking Modal */}
      {selectedService && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl border border-slate-200">
            <div className="flex items-start justify-between gap-4">
              <div>
                <span className="text-xs font-bold text-brand-600 uppercase">
                  {selectedService.category}
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 mt-0.5">
                  {selectedService.title}
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Provider: {selectedService.provider?.name} • Fixed Price: PKR{' '}
                  {selectedService.price.toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setSelectedService(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBookSubmit} className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Preferred Date *
                  </label>
                  <div className="relative">
                    <input
                      type="date"
                      required
                      value={bookingForm.scheduledDate}
                      onChange={(e) =>
                        setBookingForm({ ...bookingForm, scheduledDate: e.target.value })
                      }
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    Time Slot *
                  </label>
                  <select
                    value={bookingForm.scheduledTime}
                    onChange={(e) =>
                      setBookingForm({ ...bookingForm, scheduledTime: e.target.value })
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 text-sm bg-white"
                  >
                    <option>09:00 AM</option>
                    <option>11:00 AM</option>
                    <option>02:00 PM</option>
                    <option>04:00 PM</option>
                    <option>06:00 PM</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Area *</label>
                <input
                  type="text"
                  required
                  value={bookingForm.area}
                  onChange={(e) => setBookingForm({ ...bookingForm, area: e.target.value })}
                  placeholder="e.g. DHA Phase 6, Clifton"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Complete Street Address *
                </label>
                <input
                  type="text"
                  required
                  value={bookingForm.address}
                  onChange={(e) => setBookingForm({ ...bookingForm, address: e.target.value })}
                  placeholder="House #, Street #, Sector / Phase"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Special Instructions (Optional)
                </label>
                <textarea
                  rows={2}
                  value={bookingForm.notes}
                  onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                  placeholder="Describe the issue or gate instructions..."
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedService(null)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 text-sm font-semibold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={bookingSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold flex items-center gap-2"
                >
                  <Calendar className="w-4 h-4" />
                  {bookingSubmitting ? 'Confirming...' : 'Confirm Booking'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
