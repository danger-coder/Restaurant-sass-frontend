'use client';
import { useState, useEffect, useCallback } from 'react';
import { TrendingUp, TrendingDown, DollarSign, Users, BarChart3 } from 'lucide-react';
import { api } from '@/lib/api';
import { formatCurrency } from '@/lib/utils';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import StatsCard from '@/components/ui/StatsCard';

function getPeriodDates(period) {
  const now = new Date();
  if (period === 'thisMonth') {
    return {
      from: new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0],
      to: new Date(now.getFullYear(), now.getMonth() + 1, 0).toISOString().split('T')[0],
    };
  }
  if (period === 'lastMonth') {
    return {
      from: new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString().split('T')[0],
      to: new Date(now.getFullYear(), now.getMonth(), 0).toISOString().split('T')[0],
    };
  }
  if (period === 'thisWeek') {
    const day = now.getDay();
    const monday = new Date(now);
    monday.setDate(now.getDate() - ((day + 6) % 7));
    return {
      from: monday.toISOString().split('T')[0],
      to: now.toISOString().split('T')[0],
    };
  }
  return { from: '', to: '' };
}

export default function ReportsPage() {
  const [period, setPeriod] = useState('thisMonth');
  const [customFrom, setCustomFrom] = useState('');
  const [customTo, setCustomTo] = useState('');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const fetchReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      let from, to;
      if (period === 'custom') {
        from = customFrom;
        to = customTo;
      } else {
        ({ from, to } = getPeriodDates(period));
      }
      const params = new URLSearchParams({ from, to }).toString();
      const result = await api.get(`/reports/pnl?${params}`);
      setData(result);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [period, customFrom, customTo]);

  useEffect(() => {
    if (period !== 'custom') fetchReport();
  }, [period, fetchReport]);

  const profitColor = data?.netProfit >= 0 ? 'green' : 'red';

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Profit &amp; Loss</h1>
        <p className="text-sm text-gray-500 mt-0.5">Revenue, expenses, and net profit for any period</p>
      </div>

      {/* Period selector */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4 mb-5">
        <div className="flex flex-wrap gap-2 mb-3">
          {[
            { key: 'thisWeek', label: 'This Week' },
            { key: 'thisMonth', label: 'This Month' },
            { key: 'lastMonth', label: 'Last Month' },
            { key: 'custom', label: 'Custom' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setPeriod(key)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition ${
                period === key
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
        {period === 'custom' && (
          <div className="flex flex-wrap gap-3 items-end">
            <div>
              <label className="block text-xs text-gray-500 mb-1">From</label>
              <input
                type="date"
                value={customFrom}
                onChange={(e) => setCustomFrom(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">To</label>
              <input
                type="date"
                value={customTo}
                onChange={(e) => setCustomTo(e.target.value)}
                className="px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
            <button
              onClick={fetchReport}
              disabled={!customFrom || !customTo}
              className="px-5 py-2 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 transition disabled:opacity-50"
            >
              Generate
            </button>
          </div>
        )}
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>
      )}

      {loading && <LoadingSpinner />}

      {data && !loading && (
        <>
          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
            <StatsCard
              title="Revenue"
              value={formatCurrency(data.revenue.total)}
              icon={<TrendingUp size={18} />}
              color="green"
            />
            <StatsCard
              title="Expenses"
              value={formatCurrency(data.expenses.total)}
              icon={<TrendingDown size={18} />}
              color="red"
            />
            <StatsCard
              title="Payroll"
              value={formatCurrency(data.payroll.prorated)}
              icon={<Users size={18} />}
              color="purple"
            />
            <StatsCard
              title="Net Profit"
              value={formatCurrency(data.netProfit)}
              icon={<DollarSign size={18} />}
              color={data.netProfit >= 0 ? 'green' : 'red'}
              subtitle={`${data.profitMargin}% margin`}
            />
          </div>

          {/* Revenue breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <TrendingUp size={16} className="text-green-500" /> Revenue Breakdown
              </h3>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Cash Sales</span>
                  <span className="font-medium">{formatCurrency(data.revenue.cash)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Online / eSewa / Card</span>
                  <span className="font-medium">{formatCurrency(data.revenue.online)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Total Covers</span>
                  <span className="font-medium">{data.revenue.covers}</span>
                </div>
                {data.revenue.covers > 0 && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Avg. per Cover</span>
                    <span className="font-medium">{formatCurrency(Math.round(data.revenue.total / data.revenue.covers))}</span>
                  </div>
                )}
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Total</span>
                  <span className="text-green-600">{formatCurrency(data.revenue.total)}</span>
                </div>
              </div>
            </div>

            {/* Expense breakdown */}
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <TrendingDown size={16} className="text-red-400" /> Expense Breakdown
              </h3>
              <div className="space-y-2">
                {data.expenses.byCategory.length === 0 && (
                  <p className="text-sm text-gray-400">No expenses recorded for this period.</p>
                )}
                {data.expenses.byCategory.map((c) => (
                  <div key={c.category} className="flex justify-between text-sm">
                    <span className="text-gray-500 capitalize">{c.category}</span>
                    <span className="font-medium">{formatCurrency(c.amount)}</span>
                  </div>
                ))}
                <div className="border-t pt-2 flex justify-between font-semibold">
                  <span>Expenses Total</span>
                  <span className="text-red-500">{formatCurrency(data.expenses.total)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-500">Prorated Payroll ({data.payroll.staffCount} staff)</span>
                  <span className="font-medium text-purple-600">{formatCurrency(data.payroll.prorated)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Daily chart (simple bar-like view) */}
          {data.daily.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-5">
              <h3 className="font-semibold text-gray-800 mb-4 flex items-center gap-2">
                <BarChart3 size={16} className="text-indigo-500" /> Daily Revenue vs Expenses
              </h3>
              <div className="overflow-x-auto">
                <div className="flex items-end gap-2 min-w-0" style={{ minHeight: 120 }}>
                  {data.daily.map((d) => {
                    const max = Math.max(...data.daily.map((x) => Math.max(x.revenue, x.expenses)), 1);
                    const revH = Math.round((d.revenue / max) * 100);
                    const expH = Math.round((d.expenses / max) * 100);
                    return (
                      <div key={d.date} className="flex flex-col items-center gap-0.5 flex-1 min-w-[32px]">
                        <div className="flex items-end gap-0.5 h-24">
                          <div
                            className="w-3 bg-green-400 rounded-t"
                            style={{ height: `${revH}%` }}
                            title={`Revenue: ${formatCurrency(d.revenue)}`}
                          />
                          <div
                            className="w-3 bg-red-300 rounded-t"
                            style={{ height: `${expH}%` }}
                            title={`Expenses: ${formatCurrency(d.expenses)}`}
                          />
                        </div>
                        <span className="text-[9px] text-gray-400 rotate-45 origin-left mt-1">
                          {d.date.slice(5)}
                        </span>
                      </div>
                    );
                  })}
                </div>
                <div className="flex gap-4 mt-4 text-xs text-gray-500">
                  <span className="flex items-center gap-1"><span className="w-3 h-3 bg-green-400 rounded inline-block" /> Revenue</span>
                  <span className="flex items-center gap-1"><span className="w-3 h-3 bg-red-300 rounded inline-block" /> Expenses</span>
                </div>
              </div>
            </div>
          )}

          {/* Net profit summary */}
          <div className={`mt-4 rounded-2xl p-5 border ${data.netProfit >= 0 ? 'bg-green-50 border-green-200' : 'bg-red-50 border-red-200'}`}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Net Profit (after payroll)</p>
                <p className={`text-3xl font-bold mt-1 ${data.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatCurrency(data.netProfit)}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm text-gray-500">Profit Margin</p>
                <p className={`text-xl font-bold ${data.netProfit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {data.profitMargin}%
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
