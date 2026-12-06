import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { gsap } from 'gsap';
import {
  ShieldCheck,
  Search,
  Sparkles,
  Wrench,
  Zap,
  HeartPulse,
  GraduationCap,
  Hammer,
  Home,
  Star,
  ArrowRight,
  Clock,
  Wallet,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import ParticlesBackdrop from '../components/ParticlesBackdrop';
import api from '../api/axios';

const CATEGORY_ICONS = {
  'Home Cleaning': Sparkles,
  Plumbing: Wrench,
  Electrical: Zap,
  Healthcare: HeartPulse,
  Tutoring: GraduationCap,
  'Home Maintenance': Hammer,
  'Other Household Services': Home,
  'Appliance Repair': Wrench,
  'Pest Control': ShieldCheck,
};

export default function LandingPage() {
  const [search, setSearch] = useState('');
  const [categories, setCategories] = useState([]);
  const [providers, setProviders] = useState([]);
  const [services, setServices] = useState([]);
  const navigate = useNavigate();
  const heroRef = useRef(null);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;

    const context = gsap.context(() => {
      gsap.from('.hero-copy > *', {
        autoAlpha: 0,
        y: 22,
        duration: 0.65,
        stagger: 0.09,
        ease: 'power2.out',
      });
      gsap.from('.hero-tracker', {
        autoAlpha: 0,
        x: 24,
        duration: 0.7,
        delay: 0.25,
        ease: 'power2.out',
      });
    }, heroRef);

    return () => context.revert();
  }, []);

  useEffect(() => {
    const loadHomeData = async () => {
      try {
        const [catRes, provRes, srvRes] = await Promise.all([
          api.get('/services/categories'),
          api.get('/providers/verified'),
          api.get('/services?limit=6&verifiedOnly=true'),
        ]);
        setCategories(catRes.data.categories || []);
        setProviders((provRes.data.providers || []).slice(0, 4));
        setServices(srvRes.data.services || []);
      } catch (err) {
        // fallback gracefully
      }
    };
    loadHomeData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    navigate(`/services?search=${encodeURIComponent(search)}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      {/* Hero Section */}
      <section ref={heroRef} className="relative isolate overflow-hidden bg-white border-b border-slate-200">
        <ParticlesBackdrop className="absolute inset-0 z-0 pointer-events-none" />
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 lg:py-20 grid lg:grid-cols-12 gap-10 items-center">
          <div className="hero-copy lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-50 border border-brand-200 text-brand-800 text-xs font-bold">
              <ShieldCheck className="w-4 h-4 text-brand-600" />
              100% Document-Verified Professionals Across Pakistan
            </div>

            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Everyday home & healthcare services,{' '}
              <span className="text-brand-600">booked in seconds.</span>
            </h1>

            <p className="text-base sm:text-lg text-slate-600 max-w-2xl leading-relaxed">
              Sahulat connects households with background-verified electricians, plumbers,
              cleaners, home tutors, and healthcare specialists — with real-time tracking and
              protected wallet payments.
            </p>

            <form
              onSubmit={handleSearchSubmit}
              className="flex flex-col sm:flex-row gap-2.5 max-w-xl bg-slate-50 p-2 rounded-2xl border border-slate-200 shadow-sm"
            >
              <div className="flex items-center gap-2.5 flex-1 px-3">
                <Search className="w-5 h-5 text-slate-400" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search AC service, plumbing, physiotherapy, tutoring..."
                  className="w-full bg-transparent text-sm text-slate-900 placeholder-slate-400 focus:outline-none py-2"
                />
              </div>
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-brand-600 text-white text-sm font-bold hover:bg-brand-700 transition"
              >
                Find Services
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs font-semibold text-slate-500">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600" /> CNIC & License Verified
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-brand-600" /> Live Status Tracking
              </span>
              <span className="flex items-center gap-1.5">
                <Wallet className="w-4 h-4 text-brand-600" /> Instant Wallet Receipts
              </span>
            </div>
          </div>

          <div className="hero-tracker lg:col-span-5">
            <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl space-y-6">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-brand-400">
                  Live Booking Tracker
                </span>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-semibold">
                  On the way
                </span>
              </div>
              <div>
                <p className="text-xs text-slate-400">Tracking ID</p>
                <p className="text-lg font-extrabold tracking-wide text-white mt-0.5">
                  SH-2026-0001
                </p>
              </div>
              <div className="space-y-3 border-t border-slate-800 pt-4 text-sm">
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Service</span>
                  <span className="font-semibold">UPS & Inverter Diagnostics</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Provider</span>
                  <span className="font-semibold text-brand-300">Usman Tariq (Verified)</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">Protection</span>
                  <span className="font-semibold">Sahulat Escrow Wallet</span>
                </div>
              </div>
              <Link
                to="/track"
                className="w-full inline-flex items-center justify-center gap-2 py-3 rounded-xl bg-brand-600 hover:bg-brand-500 text-white text-sm font-bold transition"
              >
                Track Any Booking Publicly
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="flex items-end justify-between mb-8">
          <div>
            <h2 className="text-2xl font-extrabold text-slate-900">Service Categories</h2>
            <p className="text-sm text-slate-500 mt-1">
              Select a category to browse verified specialists in your area
            </p>
          </div>
          <Link
            to="/services"
            className="text-sm font-bold text-brand-600 hover:text-brand-700 flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.name] || Wrench;
            return (
              <Link
                key={cat._id}
                to={`/services?category=${encodeURIComponent(cat.name)}`}
                className="group bg-white p-5 rounded-2xl border border-slate-200 hover:border-brand-500 hover:shadow-md transition"
              >
                <div className="w-11 h-11 rounded-xl bg-brand-50 text-brand-600 group-hover:bg-brand-600 group-hover:text-white flex items-center justify-center transition">
                  <Icon className="w-5 h-5" />
                </div>
                <h3 className="mt-4 font-bold text-slate-900 text-sm sm:text-base">{cat.name}</h3>
                <p className="mt-1 text-xs text-slate-500 line-clamp-2">{cat.description}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Services */}
      {services.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="text-2xl font-extrabold text-slate-900">Popular Verified Services</h2>
              <p className="text-sm text-slate-500 mt-1">
                Transparent pricing from background-checked providers
              </p>
            </div>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((srv) => (
              <div
                key={srv._id}
                className="bg-white rounded-2xl border border-slate-200 p-6 flex flex-col justify-between hover:shadow-md transition"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-brand-50 text-brand-700">
                      {srv.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <ShieldCheck className="w-4 h-4" /> Verified
                    </span>
                  </div>
                  <h3 className="mt-3 text-lg font-bold text-slate-900">{srv.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 line-clamp-2">{srv.description}</p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">{srv.provider?.name}</p>
                    <p className="text-lg font-extrabold text-slate-900">
                      PKR {srv.price.toLocaleString()}
                    </p>
                  </div>
                  <Link
                    to={`/services?book=${srv._id}`}
                    className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold hover:bg-brand-700 transition"
                  >
                    Book Now
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Featured Verified Providers */}
      {providers.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <h2 className="text-2xl font-extrabold text-slate-900 mb-6">
            Top Verified Service Providers
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {providers.map((p) => (
              <div
                key={p._id}
                className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-full bg-brand-100 text-brand-800 font-bold flex items-center justify-center">
                    {p.user?.name?.charAt(0)}
                  </div>
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">
                    <ShieldCheck className="w-3.5 h-3.5" /> Verified
                  </span>
                </div>
                <div>
                  <h3 className="font-bold text-slate-900">{p.user?.name}</h3>
                  <p className="text-xs text-slate-500">{p.businessName}</p>
                </div>
                <div className="flex items-center gap-3 text-xs font-semibold text-slate-600">
                  <span className="flex items-center gap-1 text-amber-600">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    {p.ratingAverage || 'New'} ({p.ratingCount})
                  </span>
                  <span>• {p.completedJobsCount} jobs</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 mt-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p className="font-semibold text-slate-700">
            Sahulat Service Marketplace — FemHack 2026 (Saylani IT, MWAD Batch 18)
          </p>
          <div className="flex gap-5">
            <Link to="/services" className="hover:text-brand-600">
              Services
            </Link>
            <Link to="/track" className="hover:text-brand-600">
              Track Booking
            </Link>
            <Link to="/register" className="hover:text-brand-600">
              Become a Provider
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
