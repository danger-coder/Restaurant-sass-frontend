'use client';
import { useState, useEffect } from 'react';
import { UserPlus, Trash2, Users, Shield } from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';

const EMPTY_FORM = { name: '', email: '', password: '', role: 'manager' };

const ROLE_COLORS = { owner: 'indigo', manager: 'green', staff: 'yellow' };

export default function TeamPage() {
  const { user } = useAuth();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user?.role === 'owner') {
      api.get('/auth/team')
        .then(setMembers)
        .catch((e) => setError(e.message))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [user]);

  const handleInvite = async (e) => {
    e.preventDefault();
    setError('');
    setSaving(true);
    try {
      const member = await api.post('/auth/invite-team', form);
      setMembers([...members, member]);
      setModalOpen(false);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleRemove = async (id, name) => {
    if (!confirm(`Remove ${name} from your team?`)) return;
    try {
      await api.delete(`/auth/team/${id}`);
      setMembers(members.filter((m) => m._id !== id));
    } catch (e) {
      alert(e.message);
    }
  };

  if (loading) return <LoadingSpinner />;

  // Non-owners: show their own role info
  if (user?.role !== 'owner') {
    return (
      <div>
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Team</h1>
        <div className="bg-white rounded-2xl border border-gray-100 p-6 text-center">
          <Shield size={40} className="mx-auto mb-3 text-gray-300" />
          <p className="text-gray-600 font-medium">Your role: <span className="text-indigo-600 capitalize">{user?.role}</span></p>
          <p className="text-sm text-gray-400 mt-1">Only the restaurant owner can manage team members.</p>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Team</h1>
          <p className="text-sm text-gray-500 mt-0.5">Manage your restaurant team</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition"
        >
          <UserPlus size={16} /> Invite Member
        </button>
      </div>

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>}

      {/* Owner card */}
      <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 mb-4 flex items-center gap-3">
        <div className="w-10 h-10 bg-indigo-200 rounded-full flex items-center justify-center font-bold text-indigo-700">
          {user?.name?.[0]?.toUpperCase()}
        </div>
        <div className="flex-1">
          <p className="font-semibold text-gray-900">{user?.name} (You)</p>
          <p className="text-xs text-gray-500">{user?.email}</p>
        </div>
        <Badge color="indigo">Owner</Badge>
      </div>

      {members.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Users size={40} className="mx-auto mb-3 opacity-30" />
          <p>No team members yet. Invite your first one!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {members.map((m) => (
            <div key={m._id} className="bg-white rounded-2xl border border-gray-100 p-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center font-bold text-gray-500">
                {m.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-gray-900 truncate">{m.name}</p>
                <p className="text-xs text-gray-500 truncate">{m.email}</p>
              </div>
              <Badge color={ROLE_COLORS[m.role] || 'gray'}>{m.role}</Badge>
              <button onClick={() => handleRemove(m._id, m.name)} className="p-1.5 text-gray-300 hover:text-red-500 transition">
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={modalOpen} onClose={() => { setModalOpen(false); setForm(EMPTY_FORM); setError(''); }} title="Invite Team Member">
        <form onSubmit={handleInvite} className="space-y-4">
          {error && <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
            <input type="text" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="Full name" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
            <input type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="their@email.com" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Temporary Password</label>
            <input type="password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              placeholder="They can change this later" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Role</label>
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500">
              <option value="manager">Manager – can edit everything</option>
              <option value="staff">Staff – view only</option>
            </select>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => { setModalOpen(false); setForm(EMPTY_FORM); }}
              className="flex-1 py-3 border border-gray-200 text-gray-600 rounded-xl text-sm font-medium hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={saving}
              className="flex-1 py-3 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60">
              {saving ? 'Inviting...' : 'Invite'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
