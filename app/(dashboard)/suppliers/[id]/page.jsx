'use client';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { useLanguage } from '@/contexts/LanguageContext';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatCurrency, formatDate, today } from '@/lib/utils';

export default function SupplierDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const [supplier, setSupplier] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [txType, setTxType] = useState('purchase');
  const [form, setForm] = useState({ type: 'purchase', amount: '', date: today(), notes: '' });
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchSupplier = useCallback(async () => {
    try {
      const data = await api.get(`/suppliers/${id}`);
      setSupplier(data);
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => { fetchSupplier(); }, [fetchSupplier]);

  const flash = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const openTx = (type) => {
    setTxType(type);
    setForm({ type, amount: '', date: today(), notes: '' });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.amount || parseFloat(form.amount) <= 0) {
      flash('Amount must be greater than 0', 'error');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/transactions', {
        supplier: id,
        type: txType,
        amount: parseFloat(form.amount),
        date: form.date,
        notes: form.notes,
      });
      flash(txType === 'purchase' ? 'Purchase recorded' : 'Payment recorded');
      setShowModal(false);
      fetchSupplier();
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteTx = async (txId) => {
    if (!confirm('Delete this transaction?')) return;
    try {
      await api.delete(`/transactions/${txId}`);
      flash('Transaction deleted');
      fetchSupplier();
    } catch (e) {
      flash(e.message, 'error');
    }
  };

  if (loading) return <LoadingSpinner />;
  if (!supplier) return <p className="text-center py-12 text-gray-500">Supplier not found.</p>;

  return (
    <div>
      {/* Back */}
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-5"
      >
        <ArrowLeft size={16} /> Back to Suppliers
      </button>

      {msg.text && (
        <div
          className={`mb-4 p-3 rounded-xl text-sm font-medium ${
            msg.type === 'error'
              ? 'bg-red-50 text-red-700 border border-red-200'
              : 'bg-green-50 text-green-700 border border-green-200'
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Supplier info card */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-4">
        <h1 className="text-xl font-bold text-gray-900 mb-1">{supplier.name}</h1>
        {supplier.phone && <p className="text-sm text-gray-600">📞 {supplier.phone}</p>}
        {supplier.address && <p className="text-sm text-gray-500">{supplier.address}</p>}
        {supplier.notes && (
          <p className="text-xs text-gray-400 mt-1 italic">{supplier.notes}</p>
        )}
      </div>

      {/* Balance summary */}
      <div className="grid grid-cols-3 gap-3 mb-4">
        <div className="bg-blue-50 rounded-2xl p-4 text-center">
          <p className="text-xs text-blue-600 font-medium mb-1">{t.totalPurchased}</p>
          <p className="text-base font-bold text-blue-800">{formatCurrency(supplier.totalPurchase)}</p>
        </div>
        <div className="bg-green-50 rounded-2xl p-4 text-center">
          <p className="text-xs text-green-600 font-medium mb-1">{t.totalPaid}</p>
          <p className="text-base font-bold text-green-800">{formatCurrency(supplier.totalPayment)}</p>
        </div>
        <div
          className={`rounded-2xl p-4 text-center ${
            supplier.udhaaro > 0 ? 'bg-red-50' : 'bg-gray-50'
          }`}
        >
          <p
            className={`text-xs font-medium mb-1 ${supplier.udhaaro > 0 ? 'text-red-600' : 'text-gray-600'}`}
          >
            {t.outstanding}
          </p>
          <p
            className={`text-base font-bold ${supplier.udhaaro > 0 ? 'text-red-800' : 'text-gray-700'}`}
          >
            {formatCurrency(supplier.udhaaro)}
          </p>
        </div>
      </div>

      {/* Action buttons */}
      <div className="flex gap-3 mb-6">
        <button
          onClick={() => openTx('purchase')}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-xl font-medium text-sm hover:bg-indigo-700"
        >
          <Plus size={16} /> {t.addPurchase}
        </button>
        <button
          onClick={() => openTx('payment')}
          className="flex-1 flex items-center justify-center gap-2 py-3 bg-green-600 text-white rounded-xl font-medium text-sm hover:bg-green-700"
        >
          <Plus size={16} /> {t.recordPayment}
        </button>
      </div>

      {/* Transaction history */}
      <h2 className="font-semibold text-gray-900 mb-3">{t.transactionHistory}</h2>
      {(!supplier.transactions || supplier.transactions.length === 0) ? (
        <div className="text-center py-10 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <p>No transactions yet.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {supplier.transactions.map((tx) => (
            <div
              key={tx._id}
              className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <Badge
                    label={tx.type === 'purchase' ? t.purchase : t.payment}
                    variant={tx.type === 'purchase' ? 'blue' : 'green'}
                    dot
                  />
                  <span className="text-xs text-gray-400">{formatDate(tx.date)}</span>
                </div>
                {tx.notes && <p className="text-xs text-gray-500 truncate">{tx.notes}</p>}
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span
                  className={`font-bold ${tx.type === 'purchase' ? 'text-red-600' : 'text-green-600'}`}
                >
                  {tx.type === 'purchase' ? '-' : '+'}{formatCurrency(tx.amount)}
                </span>
                <button
                  onClick={() => handleDeleteTx(tx._id)}
                  className="text-gray-300 hover:text-red-500 text-xs"
                >
                  ✕
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add transaction Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={txType === 'purchase' ? t.addPurchase : t.recordPayment}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.amount} <span className="text-red-500">*</span>
            </label>
            <input
              type="number"
              required
              min="1"
              step="0.01"
              value={form.amount}
              onChange={(e) => setForm({ ...form, amount: e.target.value })}
              placeholder="0.00"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.date}</label>
            <input
              type="date"
              value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.notes}</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              placeholder="e.g., 10kg tomato, weekly supply..."
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm resize-none"
            />
          </div>
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 text-sm font-medium hover:bg-gray-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className={`flex-1 py-2.5 text-white rounded-xl text-sm font-semibold disabled:opacity-60 ${
                txType === 'purchase'
                  ? 'bg-indigo-600 hover:bg-indigo-700'
                  : 'bg-green-600 hover:bg-green-700'
              }`}
            >
              {submitting ? 'Saving...' : t.save}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
