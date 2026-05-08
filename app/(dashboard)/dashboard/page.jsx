'use client';
import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  TrendingDown, TrendingUp, AlertTriangle, Users, Truck, Receipt,
  Package, ShoppingBag, RefreshCw, Clock, ChefHat, DollarSign,
  BarChart2, PieChart, ArrowUpRight, ArrowDownRight, Wallet,
  Utensils, Bike, Star, X, CreditCard, Banknote, UserCheck,
  ClipboardList, Plus, Settings,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/AuthContext';
import StatsCard from '@/components/ui/StatsCard';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { formatCurrency, formatDate } from '@/lib/utils';
import { useSocketEvent } from '@/contexts/SocketContext';

const ORDER_STATUS_COLOR = {
  pending: 'bg-yellow-100 text-yellow-700',
  confirmed: 'bg-blue-100 text-blue-700',
  preparing: 'bg-purple-100 text-purple-700',
  ready: 'bg-green-100 text-green-700',
  delivered: 'bg-emerald-100 text-emerald-700',
  cancelled: 'bg-red-100 text-red-700',
};

const ORDER_TYPE_ICON = {
  'dine-in': <Utensils size={13} />,
  delivery: <Bike size={13} />,
  pickup: <ShoppingBag size={13} />,
};

/* ── Inline SVG Bar Chart ───────────────────────────────────── */
function SalesBarChart({ data }) {
  if (!data?.length) return null;
  const maxVal = Math.max(...data.map((d) => Math.max(d.revenue, d.expenses)), 1);
  const H = 100; // viewBox height for bars
  const barW = 18;
  const gap = 10;
  const totalW = data.length * (barW * 2 + gap + 6);

  return (
    <div className="overflow-x-auto">
      <svg
        viewBox={`0 0 ${totalW} ${H + 32}`}
        className="w-full min-w-[320px]"
        style={{ height: 140 }}
      >
        {/* Grid lines */}
        {[0, 0.25, 0.5, 0.75, 1].map((frac) => (
          <line
            key={frac}
            x1={0} y1={H - frac * H}
            x2={totalW} y2={H - frac * H}
            stroke="#e5e7eb" strokeWidth="0.5" strokeDasharray="3,3"
          />
        ))}

        {data.map((d, i) => {
          const x = i * (barW * 2 + gap + 6) + 3;
          const revH = Math.max((d.revenue / maxVal) * H, 1);
          const expH = Math.max((d.expenses / maxVal) * H, 1);
          return (
            <g key={d.date}>
              {/* Revenue bar */}
              <rect
                x={x} y={H - revH} width={barW} height={revH}
                rx={3} fill="#6366f1" fillOpacity="0.85"
              />
              {/* Expenses bar */}
              <rect
                x={x + barW + 2} y={H - expH} width={barW} height={expH}
                rx={3} fill="#f87171" fillOpacity="0.75"
              />
              {/* Day label */}
              <text
                x={x + barW} y={H + 14}
                textAnchor="middle" fontSize={9} fill="#9ca3af"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
      {/* Legend */}
      <div className="flex items-center gap-4 mt-1 px-1">
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <span className="w-3 h-3 rounded-sm bg-indigo-500 inline-block" /> Revenue
        </div>
        <div className="flex items-center gap-1.5 text-xs text-gray-500">
          <span className="w-3 h-3 rounded-sm bg-red-400 inline-block" /> Expenses
        </div>
      </div>
    </div>
  );
}

/* ── Donut-style order type chart ───────────────────────────── */
function OrderTypeBreakdown({ data }) {
  if (!data?.length) return <p className="text-xs text-gray-400 py-2">No order data yet.</p>;
  const total = data.reduce((s, d) => s + d.count, 0);
  const colors = { 'dine-in': 'bg-indigo-500', delivery: 'bg-amber-500', pickup: 'bg-emerald-500' };
  const textColors = { 'dine-in': 'text-indigo-600', delivery: 'text-amber-600', pickup: 'text-emerald-600' };

  return (
    <div className="space-y-2.5">
      {data.map((d) => {
        const pct = total > 0 ? Math.round((d.count / total) * 100) : 0;
        return (
          <div key={d._id}>
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-1.5 text-sm text-gray-700 capitalize">
                <span className={textColors[d._id] || 'text-gray-500'}>{ORDER_TYPE_ICON[d._id] || <Utensils size={13} />}</span>
                {d._id}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-gray-600">{d.count} orders</span>
                <span className={`text-xs font-bold ${textColors[d._id] || 'text-gray-500'}`}>{pct}%</span>
              </div>
            </div>
            <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full ${colors[d._id] || 'bg-gray-400'} transition-all duration-700`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ── Quick Actions ──────────────────────────────────────────── */
const QUICK_ACTIONS = [
  { label: 'New Sale', href: '/sales', icon: <Plus size={16} />, color: 'bg-indigo-50 text-indigo-600 border-indigo-100' },
  { label: 'Add Expense', href: '/expenses', icon: <Receipt size={16} />, color: 'bg-purple-50 text-purple-600 border-purple-100' },
  { label: 'POS / Kitchen', href: '/pos', icon: <Settings size={16} />, color: 'bg-amber-50 text-amber-600 border-amber-100' },
  { label: 'Orders', href: '/orders', icon: <ClipboardList size={16} />, color: 'bg-rose-50 text-rose-600 border-rose-100' },
  { label: 'Inventory', href: '/inventory', icon: <Package size={16} />, color: 'bg-green-50 text-green-600 border-green-100' },
  { label: 'Staff', href: '/staff', icon: <Users size={16} />, color: 'bg-blue-50 text-blue-600 border-blue-100' },
];

/* ── Main Page ──────────────────────────────────────────────── */
export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [lastUpdated, setLastUpdated] = useState(null);

  const loadData = useCallback(() => {
    setLoading((prev) => (prev === true ? true : false));
    api
      .get('/dashboard')
      .then((d) => { setData(d); setLastUpdated(new Date()); setError(''); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    loadData();
    // Refresh every 5 minutes as a fallback; socket handles real-time updates
    const interval = setInterval(loadData, 5 * 60 * 1000);
    return () => clearInterval(interval);
  }, [loadData]);

  // Real-time: refresh stats whenever a new order arrives
  useSocketEvent('new_order', useCallback(() => { loadData(); }, [loadData]));
  // Also refresh when order status changes (e.g. delivered = completed sale)
  useSocketEvent('order_status_changed', useCallback(() => { loadData(); }, [loadData]));

  if (loading && !data) return <LoadingSpinner />;

  const now = new Date();
  const greeting = now.getHours() < 12 ? 'Good Morning' : now.getHours() < 17 ? 'Good Afternoon' : 'Good Evening';

  return (
    <div className="space-y-6 pb-10">

      {/* ── Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            {greeting}, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p className="text-sm text-gray-500 mt-0.5">
            {user?.restaurantName} · {now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
        </div>
        <button
          onClick={loadData}
          className="flex items-center gap-1.5 text-sm text-gray-500 border border-gray-200 px-3 py-1.5 rounded-xl hover:bg-gray-50 transition"
        >
          <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
          {lastUpdated ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Refresh'}
        </button>
      </div>

      {error && (
        <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm flex items-center gap-2">
          <X size={14} /> {error}
        </div>
      )}

      {data && (
        <>
          {/* ── Quick Actions ── */}
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {QUICK_ACTIONS.map((a) => (
              <Link key={a.label} href={a.href}>
                <div className={`flex flex-col items-center gap-1.5 p-3 rounded-2xl border ${a.color} hover:scale-105 transition-transform cursor-pointer`}>
                  {a.icon}
                  <span className="text-[11px] font-semibold">{a.label}</span>
                </div>
              </Link>
            ))}
          </div>

          {/* ── Revenue KPIs ── */}
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <DollarSign size={14} /> Revenue Overview
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Today's Sales */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-500">Today's Sales</span>
                  <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center">
                    <DollarSign size={14} className="text-indigo-600" />
                  </div>
                </div>
                <div className="text-2xl font-black text-gray-900">{formatCurrency(data.todaySales || 0)}</div>
                {data.salesChangePercent !== null && (
                  <div className={`flex items-center gap-1 mt-1 text-xs font-semibold ${data.salesChangePercent >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                    {data.salesChangePercent >= 0 ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                    {Math.abs(data.salesChangePercent)}% vs yesterday
                  </div>
                )}
                {data.todayCovers > 0 && <div className="text-xs text-gray-400 mt-1">{data.todayCovers} covers</div>}
              </div>

              {/* Month Revenue */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-500">Month Revenue</span>
                  <div className="w-8 h-8 bg-green-50 rounded-xl flex items-center justify-center">
                    <TrendingUp size={14} className="text-green-600" />
                  </div>
                </div>
                <div className="text-2xl font-black text-gray-900">{formatCurrency(data.monthRevenue || 0)}</div>
                <div className="text-xs text-gray-400 mt-1">{data.monthCovers || 0} covers this month</div>
              </div>

              {/* Net Profit */}
              <div className={`rounded-2xl border shadow-sm p-4 ${(data.netProfit || 0) >= 0 ? 'bg-emerald-50 border-emerald-100' : 'bg-red-50 border-red-100'}`}>
                <div className="flex items-center justify-between mb-2">
                  <span className={`text-xs font-medium ${(data.netProfit || 0) >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>Net Profit (Month)</span>
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${(data.netProfit || 0) >= 0 ? 'bg-emerald-100' : 'bg-red-100'}`}>
                    {(data.netProfit || 0) >= 0 ? <TrendingUp size={14} className="text-emerald-600" /> : <TrendingDown size={14} className="text-red-500" />}
                  </div>
                </div>
                <div className={`text-2xl font-black ${(data.netProfit || 0) >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {formatCurrency(Math.abs(data.netProfit || 0))}
                </div>
                <div className={`text-xs mt-1 ${(data.netProfit || 0) >= 0 ? 'text-emerald-600' : 'text-red-500'}`}>
                  {(data.netProfit || 0) >= 0 ? 'Profitable ✓' : 'Revenue < Expenses'}
                </div>
              </div>

              {/* Udhaaro (credit balance) */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-500">Udhaaro Balance</span>
                  <div className="w-8 h-8 bg-orange-50 rounded-xl flex items-center justify-center">
                    <Wallet size={14} className="text-orange-600" />
                  </div>
                </div>
                <div className="text-2xl font-black text-orange-600">{formatCurrency(data.totalUdhaaro || 0)}</div>
                <div className="text-xs text-gray-400 mt-1">Outstanding credit</div>
              </div>
            </div>
          </div>

          {/* ── Payment Split (Today) ── */}
          {(data.todayCash > 0 || data.todayOnline > 0) && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <h3 className="text-sm font-semibold text-gray-700 mb-3 flex items-center gap-2">
                <CreditCard size={14} /> Today's Payment Split
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-3 bg-green-50 rounded-xl p-3">
                  <Banknote size={20} className="text-green-600" />
                  <div>
                    <div className="text-xs text-gray-500">Cash</div>
                    <div className="font-bold text-green-700">{formatCurrency(data.todayCash)}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 bg-blue-50 rounded-xl p-3">
                  <CreditCard size={20} className="text-blue-600" />
                  <div>
                    <div className="text-xs text-gray-500">Online / Card</div>
                    <div className="font-bold text-blue-700">{formatCurrency(data.todayOnline)}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ── Order Stats ── */}
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <ShoppingBag size={14} /> Orders
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatsCard title="Today's Orders" value={data.todayOrders} subtitle={formatCurrency(data.todayOrdersRevenue) + ' revenue'} icon={<ShoppingBag size={18} />} color="indigo" />
              <StatsCard title="Active Orders" value={data.pendingOrders} subtitle="Pending / In Progress" icon={<Clock size={18} />} color={data.pendingOrders > 0 ? 'yellow' : 'green'} />
              <StatsCard title="Cancelled Today" value={data.cancelledToday || 0} subtitle="Needs attention" icon={<X size={18} />} color={data.cancelledToday > 0 ? 'red' : 'green'} />
              <StatsCard title="Pending Deliveries" value={data.pendingDeliveries} subtitle="Awaiting dispatch" icon={<Truck size={18} />} color={data.pendingDeliveries > 0 ? 'yellow' : 'green'} />
            </div>
          </div>

          {/* ── 7-Day Sales Chart + Order Type Breakdown ── */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {/* 7-Day Chart */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <BarChart2 size={16} className="text-indigo-500" /> 7-Day Sales Report
                </h3>
                <Link href="/reports" className="text-xs text-indigo-600 font-medium hover:underline flex items-center gap-0.5">
                  Full report <ArrowUpRight size={11} />
                </Link>
              </div>
              <SalesBarChart data={data.sevenDayChart} />
            </div>

            {/* Order Type Breakdown */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <PieChart size={16} className="text-amber-500" /> Order Types (30 days)
                </h3>
              </div>
              <OrderTypeBreakdown data={data.orderTypeBreakdown} />

              {/* Active order status mini pills */}
              {data.orderStatusBreakdown?.length > 0 && (
                <div className="mt-4 pt-4 border-t border-gray-50">
                  <p className="text-xs text-gray-400 mb-2">Active order pipeline</p>
                  <div className="flex flex-wrap gap-2">
                    {data.orderStatusBreakdown.map((s) => (
                      <span key={s._id} className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${ORDER_STATUS_COLOR[s._id] || 'bg-gray-100 text-gray-600'}`}>
                        {s._id} · {s.count}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* ── Top Selling Items ── */}
          {data.topMenuItems?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Star size={15} className="text-amber-500 fill-amber-400" /> Top Selling Items (30 days)
                </h3>
                <Link href="/menu-builder" className="text-xs text-indigo-600 font-medium hover:underline">
                  Manage menu
                </Link>
              </div>
              <div className="space-y-2">
                {data.topMenuItems.map((item, idx) => (
                  <div key={item._id} className="flex items-center gap-3 py-2 border-b border-gray-50 last:border-0">
                    <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black
                      ${idx === 0 ? 'bg-amber-100 text-amber-700' : idx === 1 ? 'bg-gray-100 text-gray-600' : 'bg-orange-50 text-orange-600'}`}>
                      #{idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-800 truncate">{item._id}</p>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold text-gray-900">{item.count} sold</div>
                      <div className="text-xs text-gray-400">{formatCurrency(item.revenue)}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Recent Orders ── */}
          {data.recentOrders?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <ClipboardList size={15} className="text-indigo-500" /> Recent Orders
                </h3>
                <Link href="/orders" className="text-xs text-indigo-600 font-medium hover:underline">View all</Link>
              </div>
              <div className="space-y-2">
                {data.recentOrders.map((order) => (
                  <div key={order._id} className="flex items-center justify-between py-2.5 border-b border-gray-50 last:border-0">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-indigo-50 rounded-xl flex items-center justify-center text-indigo-600">
                        {ORDER_TYPE_ICON[order.orderType] || <ShoppingBag size={13} />}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-gray-800">{order.customer?.name}</p>
                        <p className="text-xs text-gray-400">{order.orderNumber} · <span className="capitalize">{order.orderType}</span></p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-xs font-semibold px-2 py-0.5 rounded-full capitalize ${ORDER_STATUS_COLOR[order.status] || 'bg-gray-100 text-gray-600'}`}>
                        {order.status}
                      </span>
                      <span className="text-sm font-bold text-gray-900">{formatCurrency(order.total)}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── Operations ── */}
          <div>
            <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <Settings size={14} /> Operations
            </h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <StatsCard title="Month Expenses" value={formatCurrency(data.monthExpenses)} icon={<TrendingDown size={18} />} color="red" />
              <StatsCard title="Today Expenses" value={formatCurrency(data.todayExpenses)} icon={<Receipt size={18} />} color="purple" />
              <StatsCard title="Staff Members" value={data.staffCount} icon={<UserCheck size={18} />} color="blue" />
              <StatsCard title="Low Stock Items" value={data.lowStockCount} subtitle={`${data.pendingDeliveries} pending deliveries`} icon={<AlertTriangle size={18} />} color={data.lowStockCount > 0 ? 'yellow' : 'green'} />
            </div>
          </div>

          {/* ── Low Stock Alerts ── */}
          {data.lowStockItems?.length > 0 && (
            <div className="bg-yellow-50 border border-yellow-200 rounded-2xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={16} className="text-yellow-600" />
                <h3 className="font-semibold text-yellow-800">Low Stock Alerts</h3>
                <span className="ml-auto text-xs bg-yellow-200 text-yellow-700 font-bold px-2 py-0.5 rounded-full">{data.lowStockItems.length} items</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {data.lowStockItems.map((item) => (
                  <div key={item._id} className="flex items-center justify-between bg-white rounded-xl px-3 py-2 text-sm">
                    <div>
                      <p className="font-medium text-gray-800">{item.name}</p>
                      {item.category && <p className="text-xs text-gray-400">{item.category}</p>}
                    </div>
                    <span className="text-red-600 font-bold ml-3">{item.quantity} {item.unit}</span>
                  </div>
                ))}
              </div>
              <Link href="/inventory" className="mt-3 block text-center text-xs font-medium text-yellow-700 hover:underline">
                Manage inventory →
              </Link>
            </div>
          )}

          {/* ── Recent Expenses ── */}
          {data.recentExpenses?.length > 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                  <Receipt size={15} className="text-purple-500" /> Recent Expenses
                </h3>
                <Link href="/expenses" className="text-xs text-indigo-600 font-medium hover:underline">View all</Link>
              </div>
              <div className="space-y-2">
                {data.recentExpenses.map((expense) => (
                  <div key={expense._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 bg-purple-50 rounded-xl flex items-center justify-center">
                        <Receipt size={13} className="text-purple-500" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-800">{expense.category}</p>
                        <p className="text-xs text-gray-400">{formatDate(expense.date)}</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-gray-900">{formatCurrency(expense.amount)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Empty state */}
          {data.recentExpenses?.length === 0 && data.lowStockItems?.length === 0 && !data.recentOrders?.length && (
            <div className="text-center py-16 text-gray-400">
              <ChefHat size={48} className="mx-auto mb-3 opacity-30" />
              <p className="font-medium">Everything looks good!</p>
              <p className="text-sm mt-1">Start by recording sales and expenses.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}


