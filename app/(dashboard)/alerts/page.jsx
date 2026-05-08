'use client';
import { useState, useEffect } from 'react';
import { MessageCircle, Send, Bell, BellOff, CheckCircle } from 'lucide-react';
import { api } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function AlertsPage() {
  const [settings, setSettings] = useState({ enabled: false, phone: '', lowStock: true, dailySummary: false });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/alerts/settings')
      .then(setSettings)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError('');
    setMessage('');
    try {
      const updated = await api.put('/alerts/settings', settings);
      setSettings(updated);
      setMessage('Alert settings saved!');
    } catch (e) {
      setError(e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    setTesting(true);
    setError('');
    setMessage('');
    try {
      await api.post('/alerts/test-whatsapp', {});
      setMessage('Test message sent! Check your WhatsApp.');
    } catch (e) {
      setError(e.message);
    } finally {
      setTesting(false);
    }
  };

  const handleLowStockAlert = async () => {
    try {
      const res = await api.post('/alerts/send-low-stock', {});
      setMessage(res.message);
    } catch (e) {
      setError(e.message);
    }
  };

  const handleDailySummary = async () => {
    try {
      const res = await api.post('/alerts/send-daily-summary', {});
      setMessage(`Daily summary sent! Revenue: रू ${res.revenue}, Profit: रू ${res.profit}`);
    } catch (e) {
      setError(e.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <MessageCircle className="text-green-500" size={24} /> WhatsApp Alerts
        </h1>
        <p className="text-sm text-gray-500 mt-0.5">Get instant alerts on WhatsApp for low stock and daily summaries</p>
      </div>

      {message && (
        <div className="mb-4 p-3 bg-green-50 border border-green-200 text-green-700 rounded-xl text-sm flex items-center gap-2">
          <CheckCircle size={15} /> {message}
        </div>
      )}
      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>}

      <form onSubmit={handleSave} className="bg-white rounded-2xl border border-gray-100 p-6 space-y-5 mb-5">
        {/* Enable toggle */}
        <div className="flex items-center justify-between">
          <div>
            <p className="font-semibold text-gray-900">Enable WhatsApp Alerts</p>
            <p className="text-sm text-gray-500">Receive alerts on WhatsApp for your restaurant</p>
          </div>
          <button
            type="button"
            onClick={() => setSettings({ ...settings, enabled: !settings.enabled })}
            className={`relative w-12 h-6 rounded-full transition-colors ${settings.enabled ? 'bg-green-500' : 'bg-gray-300'}`}
          >
            <span className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${settings.enabled ? 'translate-x-7' : 'translate-x-1'}`} />
          </button>
        </div>

        {/* Phone number */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            WhatsApp Phone Number
          </label>
          <input
            type="tel"
            value={settings.phone || ''}
            onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
            placeholder="+977 98XXXXXXXX"
            className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
          <p className="text-xs text-gray-400 mt-1">Include country code, e.g. +977 for Nepal</p>
        </div>

        {/* Alert types */}
        <div className="space-y-3">
          <p className="font-medium text-gray-800 text-sm">Alert Types</p>

          <label className="flex items-center justify-between p-3 border border-gray-100 rounded-xl cursor-pointer hover:bg-gray-50">
            <div className="flex items-center gap-3">
              <Bell size={18} className="text-amber-500" />
              <div>
                <p className="font-medium text-sm text-gray-800">Low Stock Alerts</p>
                <p className="text-xs text-gray-500">Alert when items are below minimum threshold</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.lowStock ?? true}
              onChange={(e) => setSettings({ ...settings, lowStock: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded"
            />
          </label>

          <label className="flex items-center justify-between p-3 border border-gray-100 rounded-xl cursor-pointer hover:bg-gray-50">
            <div className="flex items-center gap-3">
              <BellOff size={18} className="text-indigo-500" />
              <div>
                <p className="font-medium text-sm text-gray-800">Daily P&amp;L Summary</p>
                <p className="text-xs text-gray-500">End-of-day revenue, expenses, and profit</p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.dailySummary ?? false}
              onChange={(e) => setSettings({ ...settings, dailySummary: e.target.checked })}
              className="w-4 h-4 text-indigo-600 rounded"
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-60 text-sm"
        >
          {saving ? 'Saving...' : 'Save Settings'}
        </button>
      </form>

      {/* Manual triggers */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h3 className="font-semibold text-gray-900 mb-4">Send Now</h3>
        <div className="space-y-3">
          <button
            onClick={handleTest}
            disabled={testing}
            className="w-full flex items-center justify-center gap-2 py-3 border border-green-200 text-green-700 rounded-xl text-sm font-medium hover:bg-green-50 transition disabled:opacity-60"
          >
            <Send size={16} /> {testing ? 'Sending...' : 'Send Test Message'}
          </button>
          <button
            onClick={handleLowStockAlert}
            className="w-full flex items-center justify-center gap-2 py-3 border border-amber-200 text-amber-700 rounded-xl text-sm font-medium hover:bg-amber-50 transition"
          >
            <Bell size={16} /> Send Low Stock Alert Now
          </button>
          <button
            onClick={handleDailySummary}
            className="w-full flex items-center justify-center gap-2 py-3 border border-indigo-200 text-indigo-700 rounded-xl text-sm font-medium hover:bg-indigo-50 transition"
          >
            <MessageCircle size={16} /> Send Today&apos;s P&amp;L Summary
          </button>
        </div>
      </div>
    </div>
  );
}
