'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, ChevronRight } from 'lucide-react';
import { api } from '@/lib/api';
import { useLanguage } from '@/contexts/LanguageContext';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatCurrency } from '@/lib/utils';

const EMPTY_FORM = { name: '', phone: '', address: '', email: '', notes: '' };

export default function SuppliersPage() {
  const { t } = useLanguage();
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editSupplier, setEditSupplier] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchSuppliers = async () => {
    try {
      const data = await api.get('/suppliers');
      setSuppliers(data);
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const flash = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const openAdd = () => {
    setEditSupplier(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (supplier) => {
    setEditSupplier(supplier);
    setForm({
      name: supplier.name,
      phone: supplier.phone || '',
      address: supplier.address || '',
      email: supplier.email || '',
      notes: supplier.notes || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editSupplier) {
        await api.put(`/suppliers/${editSupplier._id}`, form);
        flash('Supplier updated');
      } else {
        await api.post('/suppliers', form);
        flash('Supplier added');
      }
      setShowModal(false);
      fetchSuppliers();
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete supplier "${name}"? Their transaction history will also be lost.`)) return;
    try {
      await api.delete(`/suppliers/${id}`);
      flash('Supplier deleted');
      setSuppliers((prev) => prev.filter((s) => s._id !== id));
    } catch (e) {
      flash(e.message, 'error');
    }
  };

  const totalUdhaaro = suppliers.reduce((sum, s) => sum + (s.udhaaro || 0), 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.suppliers}</h1>
          <p className="text-sm text-gray-500">
            {suppliers.length} suppliers ·{' '}
            <span className={totalUdhaaro > 0 ? 'text-red-600 font-medium' : 'text-green-600 font-medium'}>
              {formatCurrency(totalUdhaaro)} total udhaaro
            </span>
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm hover:bg-indigo-700 transition"
        >
          <Plus size={16} />
          {t.add}
        </button>
      </div>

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

      {/* Total outstanding banner */}
      {totalUdhaaro > 0 && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-2xl">
          <p className="text-sm font-medium text-red-800">
            💰 Total outstanding to all suppliers:{' '}
            <strong>{formatCurrency(totalUdhaaro)}</strong>
          </p>
        </div>
      )}

      {suppliers.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <span className="text-5xl">🤝</span>
          <p className="mt-3 font-medium">No suppliers yet</p>
          <p className="text-sm">Add your first supplier to track purchases and udhaaro.</p>
          <button
            onClick={openAdd}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            Add First Supplier
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {suppliers.map((s) => (
            <div key={s._id} className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900 truncate">{s.name}</h3>
                    {s.udhaaro > 0 && (
                      <span className="text-xs bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-medium flex-shrink-0">
                        Owes
                      </span>
                    )}
                    {s.udhaaro === 0 && s.totalPurchase > 0 && (
                      <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded-full font-medium flex-shrink-0">
                        Settled
                      </span>
                    )}
                  </div>
                  {s.phone && <p className="text-sm text-gray-500 mt-0.5">📞 {s.phone}</p>}
                  {s.address && <p className="text-xs text-gray-400 truncate">{s.address}</p>}
                  <div className="flex flex-wrap gap-3 mt-2 text-xs text-gray-500">
                    <span>Purchased: {formatCurrency(s.totalPurchase)}</span>
                    <span>Paid: {formatCurrency(s.totalPayment)}</span>
                    <span
                      className={`font-semibold ${s.udhaaro > 0 ? 'text-red-600' : 'text-green-600'}`}
                    >
                      Udhaaro: {formatCurrency(s.udhaaro)}
                    </span>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2 ml-3 flex-shrink-0">
                  <Link
                    href={`/suppliers/${s._id}`}
                    className="flex items-center gap-1 text-indigo-600 text-sm font-medium hover:underline"
                  >
                    {t.view} <ChevronRight size={14} />
                  </Link>
                  <div className="flex gap-3">
                    <button
                      onClick={() => openEdit(s)}
                      className="text-gray-500 text-xs hover:underline"
                    >
                      {t.edit}
                    </button>
                    <button
                      onClick={() => handleDelete(s._id, s.name)}
                      className="text-red-500 text-xs hover:underline"
                    >
                      {t.delete}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editSupplier ? 'Edit Supplier' : 'Add Supplier'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.name} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="e.g., Sharma Vegetables"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.phone}</label>
              <input
                type="tel"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="98XXXXXXXX"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="optional"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.address}</label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="e.g., Asan, Kathmandu"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.notes}</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              placeholder="Any additional notes..."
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
              className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Saving...' : editSupplier ? 'Update' : 'Add Supplier'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
