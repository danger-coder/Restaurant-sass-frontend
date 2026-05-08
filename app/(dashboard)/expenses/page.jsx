'use client';
import { useState, useEffect, useCallback } from 'react';
import { Plus, Download } from 'lucide-react';
import { api } from '@/lib/api';
import { useLanguage } from '@/contexts/LanguageContext';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatCurrency, formatDate, today, exportToCSV } from '@/lib/utils';

const CATEGORIES = [
  'Electricity', 'Gas/Fuel', 'Rent', 'Salary', 'Marketing',
  'Supplies', 'Maintenance', 'Transport', 'Internet', 'Other',
];

const EMPTY_FORM = { category: '', amount: '', note: '', date: today() };

function getMonthRange() {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];
  const end = new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0];
  return { start, end };
}

export default function ExpensesPage() {
  const { t } = useLanguage();
  const [expenses, setExpenses] = useState([]);
  const [summary, setSummary] = useState({ today: 0, month: 0, byCategory: [] });
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editExpense, setEditExpense] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState(getMonthRange());

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const [expData, sumData] = await Promise.all([
        api.get(`/expenses?startDate=${filter.start}&endDate=${filter.end}`),
        api.get('/expenses/summary'),
      ]);
      setExpenses(expData);
      setSummary(sumData);
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setLoading(false);
    }
  }, [filter.start, filter.end]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const flash = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const openAdd = () => {
    setEditExpense(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (expense) => {
    setEditExpense(expense);
    setForm({
      category: expense.category,
      amount: expense.amount,
      note: expense.note || '',
      date: expense.date ? expense.date.split('T')[0] : today(),
    });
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
      if (editExpense) {
        await api.put(`/expenses/${editExpense._id}`, {
          ...form,
          amount: parseFloat(form.amount),
        });
        flash('Expense updated');
      } else {
        await api.post('/expenses', {
          ...form,
          amount: parseFloat(form.amount),
        });
        flash('Expense added');
      }
      setShowModal(false);
      fetchAll();
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this expense?')) return;
    try {
      await api.delete(`/expenses/${id}`);
      flash('Expense deleted');
      setExpenses((prev) => prev.filter((e) => e._id !== id));
    } catch (e) {
      flash(e.message, 'error');
    }
  };

  const handleExport = () => {
    exportToCSV(
      expenses.map((e) => ({
        date: formatDate(e.date),
        category: e.category,
        amount: e.amount,
        note: e.note || '',
      })),
      [
        { key: 'date', label: 'Date' },
        { key: 'category', label: 'Category' },
        { key: 'amount', label: 'Amount (NPR)' },
        { key: 'note', label: 'Note' },
      ],
      `expenses-${filter.start}-to-${filter.end}.csv`
    );
  };

  const periodTotal = expenses.reduce((sum, e) => sum + e.amount, 0);

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.expenses}</h1>
          <p className="text-sm text-gray-500">
            Today: {formatCurrency(summary.today)} · Month: {formatCurrency(summary.month)}
          </p>
        </div>
        <button
          onClick={openAdd}
          className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm hover:bg-indigo-700 transition"
        >
          <Plus size={16} />
          Add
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

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-indigo-50 rounded-2xl p-4">
          <p className="text-xs text-indigo-600 font-medium">{t.todayExpenses}</p>
          <p className="text-xl font-bold text-indigo-900 mt-1">{formatCurrency(summary.today)}</p>
        </div>
        <div className="bg-purple-50 rounded-2xl p-4">
          <p className="text-xs text-purple-600 font-medium">{t.monthExpenses}</p>
          <p className="text-xl font-bold text-purple-900 mt-1">{formatCurrency(summary.month)}</p>
        </div>
      </div>

      {/* Monthly category breakdown */}
      {summary.byCategory.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-3">This Month by Category</h3>
          <div className="space-y-2">
            {summary.byCategory.slice(0, 5).map((c) => (
              <div key={c._id} className="flex items-center justify-between text-sm">
                <span className="text-gray-600">{c._id}</span>
                <span className="font-semibold text-gray-900">{formatCurrency(c.total)}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Date filter + export */}
      <div className="flex flex-wrap gap-2 items-center mb-4">
        <input
          type="date"
          value={filter.start}
          onChange={(e) => setFilter((f) => ({ ...f, start: e.target.value }))}
          className="flex-1 min-w-0 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <span className="text-gray-400 text-sm">to</span>
        <input
          type="date"
          value={filter.end}
          onChange={(e) => setFilter((f) => ({ ...f, end: e.target.value }))}
          className="flex-1 min-w-0 px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        />
        <button
          onClick={handleExport}
          className="flex items-center gap-1 px-3 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50"
          title="Export to CSV"
        >
          <Download size={14} /> CSV
        </button>
      </div>

      {/* Period total */}
      {expenses.length > 0 && (
        <div className="mb-3 px-1 flex justify-between items-center">
          <p className="text-sm text-gray-500">{expenses.length} expenses in period</p>
          <p className="text-sm font-bold text-gray-900">{formatCurrency(periodTotal)}</p>
        </div>
      )}

      {/* Expense list */}
      {expenses.length === 0 ? (
        <div className="text-center py-16 text-gray-400 bg-white rounded-2xl border border-gray-100">
          <span className="text-5xl">🧾</span>
          <p className="mt-3 font-medium">No expenses in this period</p>
          <button
            onClick={openAdd}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            Add First Expense
          </button>
        </div>
      ) : (
        <div className="space-y-2">
          {expenses.map((expense) => (
            <div
              key={expense._id}
              className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center justify-between gap-3"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-gray-900">{expense.category}</span>
                </div>
                <div className="flex gap-2 mt-0.5">
                  <span className="text-xs text-gray-400">{formatDate(expense.date)}</span>
                  {expense.note && (
                    <span className="text-xs text-gray-500 truncate">· {expense.note}</span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-3 flex-shrink-0">
                <span className="font-bold text-gray-900">{formatCurrency(expense.amount)}</span>
                <button
                  onClick={() => openEdit(expense)}
                  className="text-indigo-500 text-xs hover:underline"
                >
                  {t.edit}
                </button>
                <button
                  onClick={() => handleDelete(expense._id)}
                  className="text-red-400 text-xs hover:underline"
                >
                  {t.delete}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editExpense ? 'Edit Expense' : 'Add Expense'}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Category <span className="text-red-500">*</span>
            </label>
            <select
              required
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            >
              <option value="">Select category...</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </select>
          </div>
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
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.note}</label>
            <input
              type="text"
              value={form.note}
              onChange={(e) => setForm({ ...form, note: e.target.value })}
              placeholder="e.g., Paid electricity bill for April"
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
              {submitting ? 'Saving...' : editExpense ? 'Update' : 'Add Expense'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
