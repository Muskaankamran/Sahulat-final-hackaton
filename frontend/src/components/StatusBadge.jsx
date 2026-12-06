import React from 'react';

const STATUS_STYLES = {
  Requested: 'bg-amber-50 text-amber-700 border-amber-200',
  Accepted: 'bg-sky-50 text-sky-700 border-sky-200',
  'On the way': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  'In Progress': 'bg-brand-50 text-brand-700 border-brand-200',
  Completed: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-700 border-rose-200',
  verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  pending: 'bg-amber-50 text-amber-700 border-amber-200',
  rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  unsubmitted: 'bg-slate-100 text-slate-600 border-slate-200',
  paid: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  unpaid: 'bg-amber-50 text-amber-700 border-amber-200',
};

export default function StatusBadge({ status }) {
  const style = STATUS_STYLES[status] || 'bg-slate-100 text-slate-700 border-slate-200';
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border capitalize ${style}`}
    >
      {status}
    </span>
  );
}
