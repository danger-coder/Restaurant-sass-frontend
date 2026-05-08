'use client';
import { useState, useEffect } from 'react';
import { Search, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { useLanguage } from '@/contexts/LanguageContext';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Badge from '@/components/ui/Badge';
import { formatCurrency } from '@/lib/utils';

const UNITS = ['kg', 'g', 'litre', 'ml', 'piece', 'packet', 'bottle', 'box', 'bag', 'dozen'];
const CATEGORIES = [
  'Vegetables', 'Fruits', 'Dairy', 'Meat', 'Seafood',
  'Grains & Rice', 'Spices', 'Oil & Ghee', 'Beverages',
  'Dry Goods', 'Cleaning', 'Other',
];
const EMPTY_FORM = { name: '', category: '', unit: 'kg', quantity: 0, lowStockThreshold: 5, pricePerUnit: 0 };

export default function InventoryPage() {
  const { t } = useLanguage();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [search, setSearch] = useState('');
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchItems = async () => {
    try {
      const data = await api.get('/inventory');
      setItems(data);
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchItems(); }, []);

  const flash = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const openAdd = () => {
    setEditItem(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (item) => {
    setEditItem(item);
    setForm({
      name: item.name,
      category: item.category || '',
      unit: item.unit,
      quantity: item.quantity,
      lowStockThreshold: item.lowStockThreshold,
      pricePerUnit: item.pricePerUnit || 0,
    });
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editItem) {
        await api.put(`/inventory/${editItem._id}`, form);
        flash('Item updated successfully');
      } else {
        await api.post('/inventory', form);
        flash('Item added successfully');
      }
      setShowModal(false);
      fetchItems();
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete "${name}"? This cannot be undone.`)) return;
    try {
      await api.delete(`/inventory/${id}`);
      flash('Item deleted');
      setItems((prev) => prev.filter((i) => i._id !== id));
    } catch (e) {
      flash(e.message, 'error');
    }
  };

  const isLow = (item) => item.quantity <= item.lowStockThreshold;

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      (i.category && i.category.toLowerCase().includes(search.toLowerCase()))
  );

  const lowCount = items.filter(isLow).length;

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.inventory}</h1>
          <p className="text-sm text-gray-500">
            {items.length} items
            {lowCount > 0 && (
              <span className="ml-2 text-red-600 font-medium">· {lowCount} low stock</span>
            )}
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm hover:bg-indigo-700 transition"
        >
          <Plus size={16} />
          {t.add} Item
        </button>
      </div>

      {/* Flash message */}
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

      {/* Low stock alert bar */}
      {lowCount > 0 && (
        <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-xl flex items-center gap-2 text-sm text-yellow-800">
          ⚠️ <strong>{lowCount} items</strong> are running low on stock
        </div>
      )}

      {/* Search */}
      <div className="relative mb-4">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="text"
          placeholder="Search items..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
        />
      </div>

      {/* Items list */}
      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <span className="text-5xl">📦</span>
          <p className="mt-3 font-medium">No items found</p>
          <p className="text-sm">Add your first inventory item to get started.</p>
          <button
            onClick={openAdd}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            Add First Item
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((item) => (
            <div
              key={item._id}
              className={`bg-white rounded-2xl p-4 shadow-sm border-l-4 ${
                isLow(item) ? 'border-red-400' : 'border-transparent border border-gray-100'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-semibold text-gray-900">{item.name}</h3>
                    {item.category && (
                      <Badge label={item.category} variant="gray" />
                    )}
                    {isLow(item) && <Badge label={t.lowStock} variant="red" dot />}
                  </div>
                  <div className="flex flex-wrap gap-3 text-sm text-gray-600">
                    <span>
                      Stock: <strong className={isLow(item) ? 'text-red-600' : 'text-gray-900'}>
                        {item.quantity} {item.unit}
                      </strong>
                    </span>
                    <span className="text-gray-400">Alert: {item.lowStockThreshold} {item.unit}</span>
                    {item.pricePerUnit > 0 && (
                      <span className="text-gray-400">
                        {formatCurrency(item.pricePerUnit)}/{item.unit}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-3 flex-shrink-0 pt-0.5">
                  <button
                    onClick={() => openEdit(item)}
                    className="text-indigo-600 text-sm font-medium hover:underline"
                  >
                    {t.edit}
                  </button>
                  <button
                    onClick={() => handleDelete(item._id, item.name)}
                    className="text-red-500 text-sm font-medium hover:underline"
                  >
                    {t.delete}
                  </button>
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
        title={editItem ? 'Edit Item' : 'Add New Item'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.itemName} <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              placeholder="e.g., Tomato, Basmati Rice"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.category}</label>
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="">Select...</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.unit} <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                {UNITS.map((u) => <option key={u} value={u}>{u}</option>)}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">{t.quantity}</label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: parseFloat(e.target.value) || 0 })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.lowStockThreshold}
              </label>
              <input
                type="number"
                min="0"
                step="0.01"
                value={form.lowStockThreshold}
                onChange={(e) =>
                  setForm({ ...form, lowStockThreshold: parseFloat(e.target.value) || 0 })
                }
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t.pricePerUnit}
            </label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={form.pricePerUnit}
              onChange={(e) => setForm({ ...form, pricePerUnit: parseFloat(e.target.value) || 0 })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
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
              {submitting ? 'Saving...' : editItem ? 'Update Item' : 'Add Item'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
