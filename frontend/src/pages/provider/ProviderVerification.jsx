import React, { useEffect, useState } from 'react';
import { Upload, FileText, Trash2, ShieldCheck, Send } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import { PROVIDER_NAV } from './ProviderDashboard';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

export default function ProviderVerification() {
  const { setProviderProfile } = useAuth();
  const { showToast } = useToast();

  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    businessName: '',
    bio: '',
    experienceYears: 1,
    categories: [],
    serviceAreas: '',
  });

  const [docType, setDocType] = useState('CNIC_FRONT');
  const [docTitle, setDocTitle] = useState('');
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [submittingApp, setSubmittingApp] = useState(false);

  const loadData = async () => {
    try {
      const [pRes, cRes] = await Promise.all([
        api.get('/providers/me'),
        api.get('/services/categories'),
      ]);
      const p = pRes.data.profile;
      setProfile(p);
      setProviderProfile(p);
      setCategories(cRes.data.categories || []);
      setForm({
        businessName: p.businessName || '',
        bio: p.bio || '',
        experienceYears: p.experienceYears || 1,
        categories: p.categories || [],
        serviceAreas: (p.serviceAreas || []).join(', '),
      });
    } catch (err) {
      showToast('Failed to load profile', 'error');
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const toggleCategory = (catName) => {
    setForm((prev) => ({
      ...prev,
      categories: prev.categories.includes(catName)
        ? prev.categories.filter((c) => c !== catName)
        : [...prev.categories, catName],
    }));
  };

  const handleProfileSave = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put('/providers/me', {
        ...form,
        serviceAreas: form.serviceAreas
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
      });
      setProfile(data.profile);
      showToast('Provider profile saved!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Save failed', 'error');
    }
  };

  const handleDocumentUpload = async (e) => {
    e.preventDefault();
    if (!file) {
      showToast('Please select a JPEG, PNG, WEBP, or PDF file.', 'error');
      return;
    }
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('document', file);
      formData.append('docType', docType);
      formData.append('title', docTitle || docType.replace('_', ' '));

      const { data } = await api.post('/providers/documents', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      setProfile(data.profile);
      setFile(null);
      setDocTitle('');
      showToast('Document uploaded to ImageKit!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Document upload failed', 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDoc = async (docId) => {
    try {
      const { data } = await api.delete(`/providers/documents/${docId}`);
      setProfile((prev) => ({ ...prev, documents: data.documents }));
      showToast('Document deleted');
    } catch (err) {
      showToast('Failed to delete document', 'error');
    }
  };

  const handleSubmitApplication = async () => {
    setSubmittingApp(true);
    try {
      const { data } = await api.post('/providers/submit-verification');
      setProfile(data.profile);
      setProviderProfile(data.profile);
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Submission failed', 'error');
    } finally {
      setSubmittingApp(false);
    }
  };

  return (
    <DashboardLayout
      title="Provider Verification & Documents"
      subtitle="Upload your CNIC, certificates, or licenses to earn your Verified Provider badge."
      navItems={PROVIDER_NAV}
    >
      {/* Status Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-6 mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-extrabold text-slate-900">Application Status:</h2>
            <StatusBadge status={profile?.verificationStatus || 'unsubmitted'} />
          </div>
          {profile?.rejectionReason && (
            <p className="text-xs text-rose-600 font-semibold mt-1">
              Rejection Note: {profile.rejectionReason}
            </p>
          )}
        </div>

        <button
          onClick={handleSubmitApplication}
          disabled={submittingApp || profile?.verificationStatus === 'verified'}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold disabled:opacity-50"
        >
          <Send className="w-4 h-4" />
          {profile?.verificationStatus === 'verified'
            ? 'Verified Provider'
            : submittingApp
            ? 'Submitting...'
            : 'Submit Application for Review'}
        </button>
      </div>

      <div className="grid lg:grid-cols-12 gap-6">
        {/* Profile Form */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6">
          <h3 className="text-base font-extrabold text-slate-900 mb-4">
            1. Service Categories & Bio
          </h3>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Business Name</label>
              <input
                type="text"
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Select Categories
              </label>
              <div className="flex flex-wrap gap-2">
                {categories.map((c) => {
                  const selected = form.categories.includes(c.name);
                  return (
                    <button
                      type="button"
                      key={c._id}
                      onClick={() => toggleCategory(c.name)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                        selected
                          ? 'bg-brand-600 text-white border-brand-600'
                          : 'bg-slate-50 text-slate-700 border-slate-200'
                      }`}
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Experience (Years)
                </label>
                <input
                  type="number"
                  min={0}
                  max={50}
                  value={form.experienceYears}
                  onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Service Areas (comma separated)
                </label>
                <input
                  type="text"
                  value={form.serviceAreas}
                  onChange={(e) => setForm({ ...form, serviceAreas: e.target.value })}
                  placeholder="DHA, Clifton, PECHS"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">
                Professional Bio
              </label>
              <textarea
                rows={3}
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                placeholder="Describe your certifications, tools, and experience..."
                className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold"
            >
              Save Profile Details
            </button>
          </form>
        </div>

        {/* ImageKit Document Upload */}
        <div className="lg:col-span-6 bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
          <div>
            <h3 className="text-base font-extrabold text-slate-900">
              2. Upload Verification Documents (ImageKit)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Accepted formats: JPEG, PNG, WEBP, PDF (Max 5MB)
            </p>
          </div>

          <form onSubmit={handleDocumentUpload} className="space-y-3 bg-slate-50 p-4 rounded-2xl">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Document Type</label>
                <select
                  value={docType}
                  onChange={(e) => setDocType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white font-semibold"
                >
                  <option value="CNIC_FRONT">CNIC Front</option>
                  <option value="CNIC_BACK">CNIC Back</option>
                  <option value="CERTIFICATE">Trade Certificate</option>
                  <option value="LICENSE">Professional License</option>
                  <option value="OTHER">Other Proof</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Label / Title</label>
                <input
                  type="text"
                  value={docTitle}
                  onChange={(e) => setDocTitle(e.target.value)}
                  placeholder="e.g. National ID Front"
                  className="w-full px-3 py-2 rounded-xl border border-slate-300 text-xs bg-white"
                />
              </div>
            </div>

            <div>
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.pdf"
                onChange={(e) => setFile(e.target.files[0])}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-brand-50 file:text-brand-700 hover:file:bg-brand-100"
              />
            </div>

            <button
              type="submit"
              disabled={uploading}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? 'Uploading to ImageKit...' : 'Upload Document'}
            </button>
          </form>

          {/* Uploaded Docs List */}
          <div>
            <h4 className="text-xs font-bold uppercase text-slate-500 mb-2.5">
              Uploaded Documents ({profile?.documents?.length || 0})
            </h4>
            {!profile?.documents || profile.documents.length === 0 ? (
              <p className="text-xs text-slate-500 py-4">No documents uploaded yet.</p>
            ) : (
              <div className="space-y-2.5">
                {profile.documents.map((doc) => (
                  <div
                    key={doc._id}
                    className="flex items-center justify-between p-3 rounded-xl border border-slate-200"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <FileText className="w-4 h-4 text-brand-600 shrink-0" />
                      <div className="truncate">
                        <p className="text-xs font-bold text-slate-900 truncate">{doc.title}</p>
                        <a
                          href={doc.url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[11px] text-brand-600 hover:underline"
                        >
                          Preview on ImageKit ↗
                        </a>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteDoc(doc._id)}
                      className="p-1.5 text-slate-400 hover:text-rose-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
