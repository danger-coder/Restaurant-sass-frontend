'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Plus, ChevronRight, Download } from 'lucide-react';
import { api } from '@/lib/api';
import { useLanguage } from '@/contexts/LanguageContext';
import Modal from '@/components/ui/Modal';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatCurrency, today } from '@/lib/utils';

const ROLES = ['Chef', 'Cook', 'Waiter', 'Cashier', 'Cleaner', 'Manager', 'Helper', 'Delivery', 'Other'];
const EMPTY_FORM = { name: '', role: '', salary: '', phone: '', joinDate: today() };

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

export default function StaffPage() {
  const { t } = useLanguage();
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editMember, setEditMember] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [attendanceModal, setAttendanceModal] = useState(false);
  const [attendanceMember, setAttendanceMember] = useState(null);
  const [attendanceDate, setAttendanceDate] = useState(today());
  const [attendanceStatus, setAttendanceStatus] = useState('present');
  const [msg, setMsg] = useState({ text: '', type: '' });
  const [submitting, setSubmitting] = useState(false);

  const fetchStaff = async () => {
    try {
      const data = await api.get('/staff');
      setStaff(data);
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchStaff(); }, []);

  const flash = (text, type = 'success') => {
    setMsg({ text, type });
    setTimeout(() => setMsg({ text: '', type: '' }), 3000);
  };

  const openAdd = () => {
    setEditMember(null);
    setForm(EMPTY_FORM);
    setShowModal(true);
  };

  const openEdit = (member) => {
    setEditMember(member);
    setForm({
      name: member.name,
      role: member.role,
      salary: member.salary,
      phone: member.phone || '',
      joinDate: member.joinDate ? member.joinDate.split('T')[0] : today(),
    });
    setShowModal(true);
  };

  const openAttendance = (member) => {
    setAttendanceMember(member);
    setAttendanceDate(today());
    setAttendanceStatus('present');
    setAttendanceModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (editMember) {
        await api.put(`/staff/${editMember._id}`, {
          ...form,
          salary: parseFloat(form.salary),
        });
        flash('Staff updated');
      } else {
        await api.post('/staff', {
          ...form,
          salary: parseFloat(form.salary),
        });
        flash('Staff member added');
      }
      setShowModal(false);
      fetchStaff();
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAttendance = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post(`/staff/${attendanceMember._id}/attendance`, {
        date: attendanceDate,
        status: attendanceStatus,
      });
      flash(`Attendance marked: ${attendanceStatus}`);
      setAttendanceModal(false);
    } catch (e) {
      flash(e.message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`Remove staff member "${name}"?`)) return;
    try {
      await api.delete(`/staff/${id}`);
      flash('Staff member removed');
      setStaff((prev) => prev.filter((s) => s._id !== id));
    } catch (e) {
      flash(e.message, 'error');
    }
  };

  const totalSalary = staff.reduce((sum, s) => sum + s.salary, 0);

  const downloadPayrollPDF = () => {
    const now = new Date();
    const month = now.getMonth() + 1;
    const year = now.getFullYear();
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : '';
    // Open PDF in new tab – auth via query param is not ideal; use fetch+blob for security
    fetch(`${API_URL}/staff/payroll/pdf?month=${month}&year=${year}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.blob())
      .then((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `payroll-${year}-${month}.pdf`;
        a.click();
        URL.revokeObjectURL(url);
      })
      .catch((e) => flash(e.message, 'error'));
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="flex items-center justify-between mb-5">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{t.staff}</h1>
          <p className="text-sm text-gray-500">
            {staff.length} members · Payroll: {formatCurrency(totalSalary)}/month
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={downloadPayrollPDF}
            title="Download Payroll PDF"
            className="flex items-center gap-1.5 border border-gray-200 text-gray-600 px-3 py-2.5 rounded-xl font-medium text-sm hover:bg-gray-50 transition"
          >
            <Download size={16} /> PDF
          </button>
          <button
            onClick={openAdd}
            className="flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-2.5 rounded-xl font-medium text-sm hover:bg-indigo-700 transition"
          >
            <Plus size={16} />
            {t.add}
          </button>
        </div>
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

      {staff.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <span className="text-5xl">👨‍🍳</span>
          <p className="mt-3 font-medium">No staff yet</p>
          <p className="text-sm">Add staff to track attendance and salary.</p>
          <button
            onClick={openAdd}
            className="mt-4 px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700"
          >
            Add First Staff
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          {staff.map((member) => (
            <div key={member._id} className="bg-white rounded-2xl border border-gray-100 p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-gray-900">{member.name}</h3>
                    <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                      {member.role}
                    </span>
                  </div>
                  {member.phone && (
                    <p className="text-sm text-gray-500 mt-0.5">📞 {member.phone}</p>
                  )}
                  <p className="text-sm font-medium text-gray-700 mt-1">
                    {formatCurrency(member.salary)}/month
                  </p>
                </div>
                <div className="flex flex-col gap-2 items-end flex-shrink-0">
                  <Link
                    href={`/staff/${member._id}`}
                    className="flex items-center gap-1 text-indigo-600 text-xs font-medium hover:underline"
                  >
                    Attendance <ChevronRight size={12} />
                  </Link>
                  <button
                    onClick={() => openAttendance(member)}
                    className="text-xs bg-green-50 text-green-700 px-2.5 py-1 rounded-lg font-medium hover:bg-green-100 transition"
                  >
                    Mark Today
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={() => openEdit(member)}
                      className="text-gray-500 text-xs hover:underline"
                    >
                      {t.edit}
                    </button>
                    <button
                      onClick={() => handleDelete(member._id, member.name)}
                      className="text-red-400 text-xs hover:underline"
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

      {/* Add/Edit Staff Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editMember ? 'Edit Staff' : 'Add Staff Member'}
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
              placeholder="Full name"
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.role} <span className="text-red-500">*</span>
              </label>
              <select
                required
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              >
                <option value="">Select...</option>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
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
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                {t.salary} <span className="text-red-500">*</span>
              </label>
              <input
                type="number"
                required
                min="0"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                placeholder="15000"
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Join Date</label>
              <input
                type="date"
                value={form.joinDate}
                onChange={(e) => setForm({ ...form, joinDate: e.target.value })}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
              />
            </div>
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
              {submitting ? 'Saving...' : editMember ? 'Update' : 'Add Staff'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Attendance Modal */}
      <Modal
        isOpen={attendanceModal}
        onClose={() => setAttendanceModal(false)}
        title={`Mark Attendance — ${attendanceMember?.name}`}
      >
        <form onSubmit={handleAttendance} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">{t.date}</label>
            <input
              type="date"
              value={attendanceDate}
              onChange={(e) => setAttendanceDate(e.target.value)}
              className="w-full px-3 py-2.5 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">{t.status}</label>
            <div className="grid grid-cols-3 gap-2">
              {['present', 'absent', 'half-day'].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setAttendanceStatus(s)}
                  className={`py-2.5 rounded-xl text-sm font-medium transition border ${
                    attendanceStatus === s
                      ? s === 'present'
                        ? 'bg-green-600 text-white border-green-600'
                        : s === 'absent'
                        ? 'bg-red-600 text-white border-red-600'
                        : 'bg-yellow-500 text-white border-yellow-500'
                      : 'border-gray-200 text-gray-600 hover:bg-gray-50'
                  }`}
                >
                  {s === 'present' ? '✓ Present' : s === 'absent' ? '✗ Absent' : '½ Half Day'}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={() => setAttendanceModal(false)}
              className="flex-1 py-2.5 border border-gray-200 rounded-xl text-gray-600 text-sm font-medium hover:bg-gray-50"
            >
              {t.cancel}
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 disabled:opacity-60"
            >
              {submitting ? 'Marking...' : 'Mark Attendance'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
