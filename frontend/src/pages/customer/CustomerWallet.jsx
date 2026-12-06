import React, { useEffect, useState } from 'react';
import { Wallet, PlusCircle, Receipt, ArrowUpRight, ArrowDownLeft } from 'lucide-react';
import DashboardLayout from '../../components/DashboardLayout';
import { CUSTOMER_NAV } from './CustomerDashboard';
import { useToast } from '../../context/ToastContext';
import api from '../../api/axios';

export default function CustomerWallet() {
  const [wallet, setWallet] = useState({ balance: 0 });
  const [transactions, setTransactions] = useState([]);
  const [amount, setAmount] = useState('2000');
  const [submitting, setSubmitting] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const { showToast } = useToast();

  const fetchWallet = async () => {
    try {
      const { data } = await api.get('/wallet');
      setWallet(data.wallet || { balance: 0 });
      setTransactions(data.transactions || []);
    } catch (err) {
      showToast('Failed to load wallet', 'error');
    }
  };

  useEffect(() => {
    fetchWallet();
  }, []);

  const handleTopUp = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const idempotencyKey = `topup_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const { data } = await api.post('/wallet/topup', {
        amount: Number(amount),
        idempotencyKey,
      });
      showToast(data.message);
      fetchWallet();
    } catch (err) {
      showToast(err.response?.data?.message || 'Top-up failed', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Sahulat Digital Wallet"
      subtitle="Add simulated funds and download instant transaction receipts."
      navItems={CUSTOMER_NAV}
    >
      <div className="grid lg:grid-cols-12 gap-6 mb-8">
        <div className="lg:col-span-5 bg-slate-900 text-white rounded-3xl p-7 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-brand-400">
                Available Balance
              </span>
              <Wallet className="w-5 h-5 text-brand-400" />
            </div>
            <p className="text-3xl sm:text-4xl font-extrabold mt-3">
              PKR {wallet.balance?.toLocaleString()}
            </p>
          </div>
          <p className="text-xs text-slate-400 mt-6">
            Protected by Sahulat Idempotent Payment Engine
          </p>
        </div>

        <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-7">
          <h2 className="text-base font-extrabold text-slate-900">Add Simulated Funds</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Instant sandbox top-up for testing booking payments
          </p>

          <form onSubmit={handleTopUp} className="mt-4 space-y-4">
            <div className="flex flex-wrap gap-2">
              {['1000', '2500', '5000', '10000'].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setAmount(preset)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border ${
                    amount === preset
                      ? 'bg-brand-600 text-white border-brand-600'
                      : 'border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  + PKR {Number(preset).toLocaleString()}
                </button>
              ))}
            </div>

            <div className="flex gap-3">
              <input
                type="number"
                min={100}
                max={100000}
                required
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-bold"
              />
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-sm font-bold flex items-center gap-2"
              >
                <PlusCircle className="w-4 h-4" />
                {submitting ? 'Adding...' : 'Add Funds'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Transactions */}
      <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100">
          <h2 className="text-base font-extrabold text-slate-900">Payment & Top-up History</h2>
        </div>

        {transactions.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500">No transactions yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs font-bold uppercase text-slate-500 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-3.5">Receipt #</th>
                  <th className="px-6 py-3.5">Description</th>
                  <th className="px-6 py-3.5">Type</th>
                  <th className="px-6 py-3.5">Amount</th>
                  <th className="px-6 py-3.5">Date</th>
                  <th className="px-6 py-3.5 text-right">Receipt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {transactions.map((tx) => {
                  const isCredit = tx.type === 'TOPUP' || tx.type === 'REFUND';
                  return (
                    <tr key={tx._id} className="hover:bg-slate-50">
                      <td className="px-6 py-4 font-mono text-xs font-bold text-slate-700">
                        {tx.receiptNumber}
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-700">{tx.description}</td>
                      <td className="px-6 py-4 text-xs font-semibold">{tx.type}</td>
                      <td
                        className={`px-6 py-4 font-extrabold text-xs ${
                          isCredit ? 'text-emerald-600' : 'text-slate-900'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          {isCredit ? (
                            <ArrowDownLeft className="w-3.5 h-3.5" />
                          ) : (
                            <ArrowUpRight className="w-3.5 h-3.5" />
                          )}
                          PKR {tx.amount?.toLocaleString()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-xs text-slate-500">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button
                          onClick={() => setSelectedReceipt(tx)}
                          className="inline-flex items-center gap-1 text-xs font-bold text-brand-600 hover:underline"
                        >
                          <Receipt className="w-3.5 h-3.5" /> View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-7 space-y-4 border border-slate-200">
            <div className="text-center border-b border-dashed border-slate-200 pb-4">
              <p className="text-xs font-bold uppercase text-brand-600">Sahulat Official Receipt</p>
              <h3 className="text-lg font-extrabold text-slate-900 mt-1">
                {selectedReceipt.receiptNumber}
              </h3>
              <p className="text-xs text-slate-500">
                {new Date(selectedReceipt.createdAt).toLocaleString()}
              </p>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Transaction Type</span>
                <span className="font-bold">{selectedReceipt.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Details</span>
                <span className="font-bold text-right max-w-[220px]">
                  {selectedReceipt.description}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status</span>
                <span className="font-bold text-emerald-600">{selectedReceipt.status}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-slate-100 text-sm">
                <span className="font-bold">Amount</span>
                <span className="font-extrabold text-slate-900">
                  PKR {selectedReceipt.amount?.toLocaleString()}
                </span>
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold"
              >
                Print Receipt
              </button>
              <button
                onClick={() => setSelectedReceipt(null)}
                className="px-4 py-2 rounded-xl bg-brand-600 text-white text-xs font-bold"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
