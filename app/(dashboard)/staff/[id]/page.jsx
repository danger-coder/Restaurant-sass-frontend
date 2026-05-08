'use client';
import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { api } from '@/lib/api';
import { useLanguage } from '@/contexts/LanguageContext';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatCurrency, formatDate } from '@/lib/utils';

const STATUS_COLORS = {
  present: 'bg-green-500 text-white',
  absent: 'bg-red-400 text-white',
  'half-day': 'bg-yellow-400 text-white',
};

const STATUS_LABELS = { present: 'P', absent: 'A', 'half-day': '½' };

function getDaysInMonth(year, month) {
  return new Date(year, month, 0).getDate();
}

export default function StaffDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const [member, setMember] = useState(null);
  const [attendanceData, setAttendanceData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState({ text: '', type: '' });

  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(now.getFullYear());

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [memberData, attData] = await Promise.all([
        api.get(`/staff/${id}`),
        api.get(`/staff/${id}/attendance?month=${month}&year=${year}`),
      ]);
      setMember(memberData);
      setAttendanceData(attData);
    } catch (e) {
      setMsg({ text: e.message, type: 'error' });
    } finally {
      setLoading(false);
    }
  }, [id, month, year]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const markDay = async (day, status) => {
    const dateStr = `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    try {
      await api.post(`/staff/${id}/attendance`, { date: dateStr, status });
      setMsg({ text: `Day ${day}: ${status}`, type: 'success' });
      setTimeout(() => setMsg({ text: '', type: '' }), 2000);
      // Refresh attendance
      const attData = await api.get(`/staff/${id}/attendance?month=${month}&year=${year}`);
      setAttendanceData(attData);
    } catch (e) {
      setMsg({ text: e.message, type: 'error' });
    }
  };

  const getStatus = (day) => {
    if (!attendanceData) return null;
    const rec = attendanceData.attendance.find((a) => {
      const d = new Date(a.date);
      return d.getDate() === day && d.getMonth() + 1 === month && d.getFullYear() === year;
    });
    return rec?.status || null;
  };

  if (loading) return <LoadingSpinner />;
  if (!member) return <p className="text-center py-12 text-gray-500">Staff member not found.</p>;

  const daysInMonth = getDaysInMonth(year, month);
  const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

  return (
    <div>
      <button
        onClick={() => router.back()}
        className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-5"
      >
        <ArrowLeft size={16} /> Back to Staff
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

      {/* Staff info */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-4">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-indigo-100 flex items-center justify-center text-xl font-bold text-indigo-600">
            {member.name[0].toUpperCase()}
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-900">{member.name}</h1>
            <p className="text-sm text-gray-500">
              {member.role} · Joined {formatDate(member.joinDate)}
            </p>
            {member.phone && <p className="text-sm text-gray-400">📞 {member.phone}</p>}
          </div>
        </div>
        <div className="mt-4 p-3 bg-indigo-50 rounded-xl">
          <p className="text-sm text-indigo-700">
            Monthly Salary: <strong>{formatCurrency(member.salary)}</strong>
          </p>
        </div>
      </div>

      {/* Month picker */}
      <div className="flex items-center gap-3 mb-4">
        <select
          value={month}
          onChange={(e) => setMonth(parseInt(e.target.value))}
          className="flex-1 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {monthNames.map((m, i) => (
            <option key={i + 1} value={i + 1}>{m}</option>
          ))}
        </select>
        <select
          value={year}
          onChange={(e) => setYear(parseInt(e.target.value))}
          className="w-28 px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          {[2024, 2025, 2026, 2027].map((y) => (
            <option key={y} value={y}>{y}</option>
          ))}
        </select>
      </div>

      {/* Salary summary */}
      {attendanceData && (
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="bg-green-50 rounded-2xl p-3 text-center">
            <p className="text-2xl font-bold text-green-700">{attendanceData.presentDays}</p>
            <p className="text-xs text-green-600 mt-0.5">Present</p>
          </div>
          <div className="bg-yellow-50 rounded-2xl p-3 text-center">
            <p className="text-2xl font-bold text-yellow-700">{attendanceData.halfDays}</p>
            <p className="text-xs text-yellow-600 mt-0.5">Half Day</p>
          </div>
          <div className="bg-red-50 rounded-2xl p-3 text-center">
            <p className="text-2xl font-bold text-red-700">{attendanceData.absentDays}</p>
            <p className="text-xs text-red-600 mt-0.5">Absent</p>
          </div>
          <div className="bg-indigo-50 rounded-2xl p-3 text-center">
            <p className="text-lg font-bold text-indigo-700">{formatCurrency(attendanceData.calculatedSalary)}</p>
            <p className="text-xs text-indigo-600 mt-0.5">Earned Salary</p>
          </div>
        </div>
      )}

      {/* Calendar grid */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <h2 className="font-semibold text-gray-900 mb-3 text-sm">
          Tap a day to mark attendance · {monthNames[month - 1]} {year}
        </h2>
        <p className="text-xs text-gray-400 mb-3">
          <span className="inline-block w-4 h-4 rounded bg-green-500 align-middle mr-1" /> P = Present &nbsp;
          <span className="inline-block w-4 h-4 rounded bg-red-400 align-middle mr-1" /> A = Absent &nbsp;
          <span className="inline-block w-4 h-4 rounded bg-yellow-400 align-middle mr-1" /> ½ = Half Day
        </p>
        <div className="grid grid-cols-7 gap-1.5">
          {Array.from({ length: daysInMonth }, (_, i) => i + 1).map((day) => {
            const status = getStatus(day);
            return (
              <div key={day} className="flex flex-col items-center gap-0.5">
                <span className="text-xs text-gray-400">{day}</span>
                <button
                  onClick={() => {
                    const next =
                      status === null ? 'present'
                      : status === 'present' ? 'absent'
                      : status === 'absent' ? 'half-day'
                      : null;
                    if (next) markDay(day, next);
                    else {
                      // remove by marking absent then cycling again handled via toggle
                      markDay(day, 'present');
                    }
                  }}
                  className={`w-9 h-9 rounded-xl text-xs font-bold transition hover:opacity-80 ${
                    status ? STATUS_COLORS[status] : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                  }`}
                  title={`${day} — tap to cycle: unmarked → present → absent → half-day`}
                >
                  {status ? STATUS_LABELS[status] : '-'}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
