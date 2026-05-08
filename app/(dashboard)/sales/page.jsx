'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, ShoppingBag } from 'lucide-react';
import { api } from '@/lib/api';
import { formatCurrency, formatDate } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';

const EMPTY = { date: new Date().toISOString().split('T')[0], totalSales: '', cashSales: '', onlineSales: '', covers: '', note: '' };

export default function SalesPage() {
  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      const data = await api.get('/sales?limit=30');
      setSales(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.totalSales || parseFloat(form.totalSales) < 0) {
      return setError('Total sales amount is required');
    }
    setSaving(true);
    try {
      const payload = {
        date: form.date,
        totalSales: parseFloat(form.totalSales),
        cashSales: parseFloat(form.cashSales) || 0,
        onlineSales: parseFloat(form.onlineSales) || 0,
        covers: parseInt(form.covers) || 0,
        note: form.note,
      };
      const created = await api.post('/sales', payload);
      setSales([created, ...sales]);
      setModalOpen(false);
      setForm(EMPTY);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this sales entry?')) return;
    try {
      await api.delete(`/sales/${id}`);
      setSales(sales.filter((s) => s._id !== id));
    } catch (err) {
      alert(err.message);
    }
  };

  const totalRevenue = sales.reduce((s, e) => s + e.totalSales, 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
          <p className="text-sm text-gray-500 mt-0.5">Record daily revenue</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition"
        >
          <Plus size={16} /> Add Sale
        </button>
      </div>

      {/* Quick total */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mb-5 flex items-center gap-3">
        <ShoppingBag className="text-indigo-500" size={22} />
        <div>
          <p className="text-xs text-indigo-400 font-medium uppercase tracking-wide">Last 30 Entries Total</p>
          <p className="text-2xl font-bold text-indigo-700">{formatCurrency(totalRevenue)}</p>
        </div>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>}

      {sales.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <ShoppingBag size={40} className="mx-auto mb-3 opacity-30" />
          <p>No sales entries yet. Add your first one!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {sales.map((s) => (
            <div key={s._id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-start justify-between gap-3">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-semibold text-gray-900">{formatCurrency(s.totalSales)}</span>
                  <span className="text-xs text-gray-400">{formatDate(s.date)}</span>
                </div>
                <div className="text-xs text-gray-500 flex flex-wrap gap-3">
                  {s.cashSales > 0 && <span>Cash: {formatCurrency(s.cashSales)}</span>}
                  {s.onlineSales > 0 && <span>Online: {formatCurrency(s.onlineSales)}</span>}
                  {s.covers > 0 && <span>{s.covers} covers</span>}
                  {s.note && <span className="italic">"{s.note}"</span>}
                </div>
              </div>
              <button onClick={() => handleDelete(s._id)} className="text-gray-300 hover:text-red-500 transition p-1">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setForm(EMPTY); setError(''); }} title="Record Sale">
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
            <input type="date" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Total Sales (रू) *</label>
            <input type="number" min="0" step="0.01" required value={form.totalSales}
              onChange={(e) => setForm({ ...form, totalSales: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="0.00" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Cash Sales (रू)</label>
              <input type="number" min="0" step="0.01" value={form.cashSales}
                onChange={(e) => setForm({ ...form, cashSales: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="0.00" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Online / Card (रू)</label>
              <input type="number" min="0" step="0.01" value={form.onlineSales}
                onChange={(e) => setForm({ ...form, onlineSales: e.target.value })}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                placeholder="0.00" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Covers (customers)</label>
            <input type="number" min="0" value={form.covers} onChange={(e) => setForm({ ...form, covers: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="0" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Note (optional)</label>
            <input type="text" value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="e.g. Festival day, buffet..." />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setModalOpen(false); setForm(EMPTY); }}
              className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50 transition">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60">
              {saving ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
