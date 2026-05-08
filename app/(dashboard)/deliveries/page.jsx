'use client';
import { useState, useEffect, useCallback } from 'react';
import { Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { useLanguage } from '@/contexts/LanguageContext';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatDate, today } from '@/lib/utils';

const UNITS = ['kg', 'g', 'litre', 'ml', 'piece', 'packet', 'bottle', 'box', 'bag', 'dozen'];
const EMPTY_FORM = {
  itemName: '',
  quantity: '',
  unit: 'piece',
  supplier: '',
  date: today(),
  expectedDate: '',
  notes: '',
};

const STATUS_BADGE = {
  pending: { label: 'Pending', variant: 'yellow' },
  delivered: { label: 'Delivered', variant: 'green' },
  cancelled: { label: 'Cancelled', variant: 'red' },
};

export default function DeliveriesPage() {
  const { t } = useLanguage();
  const [deliveries, setDeliveries] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [filterStatus, setFilterStatus] = useState('');
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const url = filterStatus ? `/deliveries?status=${filterStatus}` : '/deliveries';
      const [delivData, suppData] = await Promise.all([
        api.get(url),
        api.get('/suppliers'),
      ]);
      setDeliveries(delivData);
      setSuppliers(suppData);
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const flash = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const openAdd = () => {
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/deliveries', {
        ...form,
        quantity: parseFloat(form.quantity),
        supplier: form.supplier || undefined,
        expectedDate: form.expectedDate || undefined,
      });
      flash('Delivery recorded');
      setShowModal(false);
      fetchData();
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const updateStatus = async (id, status) => {
    try {
      await api.put(`/deliveries/${id}`, { status });
      flash(`Status updated to ${status}`);
      setDeliveries((prev) =>
        prev.map((d) => (d._id === id ? { ...d, status } : d))
      );
    } catch (e) {
      flash(e.message, 'error');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this delivery record?')) return;
    try {
      await api.delete(`/deliveries/${id}`);
      flash('Delivery deleted');
      setDeliveries((prev) => prev.filter((d) => d._id !== id));
    } catch (e) {
      flash(e.message, 'error');
    }
  };

  const pendingCount = deliveries.filter((d) => d.status === 'pending').length;

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.deliveries}</h1>
          <p className="text-sm text-gray-500">
            {deliveries.length} records
            {pendingCount > 0 && (
              <span className="ml-1 text-yellow-600 font-medium">· {pendingCount} pending</span>
            )}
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

      {/* Status filter */}
      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        {['', 'pending', 'delivered', 'cancelled'].map((s) => (
          <button
            key={s}
            onClick={() => setFilterStatus(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition ${
              filterStatus === s
                ? 'bg-indigo-600 text-white'
                : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'
            }`}
          >
            {s === '' ? 'All' : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {deliveries.length === 0 ? (
        <div className="text-center py-16 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <span className="text-5xl">🚚</span>
          <p className="mt-3 font-medium">No deliveries yet</p>
          <p className="text-sm">Track incoming deliveries here.</p>
          <button
            onClick={openAdd}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            Record First Delivery
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {deliveries.map((delivery) => (
            <div key={delivery._id} className="bg-white rounded-2xl border border-gray-100 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{delivery.itemName}</h3>
                    <Badge {...STATUS_BADGE[delivery.status]} dot />
                  </div>
                  <p className="text-sm text-gray-600">
                    {delivery.quantity} {delivery.unit}
                    {delivery.supplier?.name && ` · from ${delivery.supplier.name}`}
                  </p>
                  <div className="flex gap-3 mt-1 text-xs text-gray-400">
                    <span>Recorded: {formatDate(delivery.date)}</span>
                    {delivery.expectedDate && (
                      <span>Expected: {formatDate(delivery.expectedDate)}</span>
                    )}
                  </div>
                  {delivery.notes && (
                    <p className="text-xs text-gray-500 mt-1">{delivery.notes}</p>
                  )}
                </div>
                <div className="flex flex-col gap-1.5 items-end flex-shrink-0">
                  {delivery.status === 'pending' && (
                    <button
                      onClick={() => updateStatus(delivery._id, 'delivered')}
                      className="text-xs bg-green-50 text-green-700 px-3 py-1.5 rounded-lg font-medium hover:bg-green-100 whitespace-nowrap"
                    >
                      ✓ Mark Delivered
                    </button>
                  )}
                  {delivery.status === 'pending' && (
                    <button
                      onClick={() => updateStatus(delivery._id, 'cancelled')}
                      className="text-xs bg-red-50 text-red-600 px-3 py-1.5 rounded-lg font-medium hover:bg-red-100 whitespace-nowrap"
                    >
                      ✕ Cancel
                    </button>
                  )}
                  <button
                    onClick={() => handleDelete(delivery._id)}
                    className="text-gray-300 hover:text-red-500 text-xs"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add Delivery Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Record Delivery"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Item Name <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.itemName}
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
              placeholder="e.g., Tomatoes, Oil drums"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Quantity <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                step="0.01"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                placeholder="0"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Unit</label>
              <select
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Supplier (optional)</label>
            <select
              value={form.supplier}
              onChange={(e) => setForm({ ...form, supplier: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            >
              <option value="">No supplier</option>
              {suppliers.map((s) => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
              <input
                type="date"
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Expected Date</label>
              <input
                type="date"
                value={form.expectedDate}
                onChange={(e) => setForm({ ...form, expectedDate: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.notes}</label>
            <textarea
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
              rows={2}
              placeholder="Any notes about this delivery..."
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
              {submitting ? 'Saving...' : 'Record Delivery'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
