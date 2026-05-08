'use client';
import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Search, Users, CreditCard, Trash2, Shield, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [subModal, setSubModal] = useState(null); // { userId, currentPlan }

  const fetchUsers = useCallback(async (p = 1, q = '') => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ page: p, limit: 20, search: q }).toString();
      const [u, s] = await Promise.all([api.get(`/admin/users?${params}`), api.get('/admin/stats')]);
      setUsers(u.users);
      setTotal(u.total);
      setStats(s);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading) {
      if (!user?.isSuperAdmin) {
        router.replace('/dashboard');
        return;
      }
      fetchUsers(page, search);
    }
  }, [authLoading, user, router, page, search, fetchUsers]);

  const handleDelete = async (id, name) => {
    if (!confirm(`Delete user "${name}" and all their data? This cannot be undone.`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers(users.filter((u) => u._id !== id));
      setTotal(total - 1);
    } catch (e) {
      alert(e.message);
    }
  };

  const handleSubUpdate = async (userId, plan, days) => {
    try {
      await api.patch(`/admin/users/${userId}/subscription`, { plan, days });
      setUsers(users.map((u) => u._id === userId ? { ...u, subscription: { ...u.subscription, plan } } : u));
      setSubModal(null);
    } catch (e) {
      alert(e.message);
    }
  };

  if (authLoading || loading) return <LoadingSpinner />;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-indigo-100 rounded-xl">
          <Shield className="text-indigo-600" size={24} />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Super Admin Panel</h1>
          <p className="text-sm text-gray-500">Platform management</p>
        </div>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>}

      {/* Stats */}
      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6">
          {[
            { label: 'Total Restaurants', value: stats.totalOwners, icon: '🍽️' },
            { label: 'Team Members', value: stats.totalTeamMembers, icon: '👥' },
            { label: 'Basic Plan', value: stats.plans.basic, icon: '⚡' },
            { label: 'Pro Plan', value: stats.plans.pro, icon: '👑' },
          ].map(({ label, value, icon }) => (
            <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4">
              <p className="text-2xl mb-1">{icon}</p>
              <p className="text-2xl font-bold text-gray-900">{value}</p>
              <p className="text-xs text-gray-500">{label}</p>
            </div>
          ))}
        </div>
      )}

      {/* Search + table */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-center gap-3 mb-4">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              placeholder="Search by name, email, or restaurant..."
              className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button onClick={() => fetchUsers(page, search)} className="p-2.5 border border-gray-200 rounded-xl hover:bg-gray-50 transition">
            <RefreshCw size={16} className="text-gray-500" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-left text-xs text-gray-400 uppercase tracking-wide">
                <th className="pb-3 pr-4">Restaurant / Owner</th>
                <th className="pb-3 pr-4">Email</th>
                <th className="pb-3 pr-4">Plan</th>
                <th className="pb-3 pr-4">Expires</th>
                <th className="pb-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {users.map((u) => (
                <tr key={u._id} className="hover:bg-gray-50">
                  <td className="py-3 pr-4">
                    <p className="font-medium text-gray-900">{u.restaurantName}</p>
                    <p className="text-xs text-gray-500">{u.name}</p>
                  </td>
                  <td className="py-3 pr-4 text-gray-600">{u.email}</td>
                  <td className="py-3 pr-4">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-medium capitalize ${
                      u.subscription?.plan === 'pro' ? 'bg-yellow-100 text-yellow-700' :
                      u.subscription?.plan === 'basic' ? 'bg-indigo-100 text-indigo-700' :
                      'bg-gray-100 text-gray-600'
                    }`}>
                      {u.subscription?.plan || 'free'}
                    </span>
                  </td>
                  <td className="py-3 pr-4 text-gray-500 text-xs">
                    {u.subscription?.expiresAt ? new Date(u.subscription.expiresAt).toLocaleDateString() : '—'}
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSubModal({ userId: u._id, name: u.name, currentPlan: u.subscription?.plan || 'free' })}
                        title="Manage subscription"
                        className="p-1.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition"
                      >
                        <CreditCard size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(u._id, u.name)}
                        title="Delete user"
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between mt-4 text-sm text-gray-500">
          <span>Showing {users.length} of {total}</span>
          <div className="flex gap-2">
            <button disabled={page === 1} onClick={() => setPage(p => p - 1)}
              className="px-3 py-1.5 border rounded-lg disabled:opacity-40 hover:bg-gray-50 transition">
              Prev
            </button>
            <button disabled={users.length < 20} onClick={() => setPage(p => p + 1)}
              className="px-3 py-1.5 border rounded-lg disabled:opacity-40 hover:bg-gray-50 transition">
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Subscription modal */}
      {subModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="font-bold text-gray-900 mb-1">Manage Subscription</h3>
            <p className="text-sm text-gray-500 mb-4">{subModal.name} – currently on <strong>{subModal.currentPlan}</strong></p>
            <div className="space-y-2">
              {['free', 'basic', 'pro'].map((plan) => (
                <button key={plan} onClick={() => handleSubUpdate(subModal.userId, plan, plan === 'free' ? 0 : 30)}
                  className={`w-full py-2.5 rounded-xl text-sm font-medium capitalize transition border ${
                    subModal.currentPlan === plan
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'border-gray-200 text-gray-700 hover:bg-gray-50'
                  }`}>
                  Set to {plan} {plan !== 'free' ? '(30 days)' : ''}
                </button>
              ))}
            </div>
            <button onClick={() => setSubModal(null)} className="w-full mt-3 py-2.5 text-sm text-gray-500 hover:text-gray-700 transition">
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
