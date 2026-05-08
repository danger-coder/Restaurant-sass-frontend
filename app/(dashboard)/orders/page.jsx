'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { RefreshCw, ChevronRight, Clock, CheckCircle, Package, ChefHat, Truck, XCircle, Wifi, WifiOff } from 'lucide-react';
import { api } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import { useSocket, useSocketEvent } from '@/contexts/SocketContext';

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'bg-yellow-100 text-yellow-700', icon: Clock },
  confirmed: { label: 'Confirmed', color: 'bg-blue-100 text-blue-700', icon: CheckCircle },
  preparing: { label: 'Preparing', color: 'bg-purple-100 text-purple-700', icon: ChefHat },
  ready: { label: 'Ready', color: 'bg-green-100 text-green-700', icon: Package },
  delivered: { label: 'Delivered', color: 'bg-emerald-100 text-emerald-700', icon: Truck },
  cancelled: { label: 'Cancelled', color: 'bg-red-100 text-red-700', icon: XCircle },
};

const NEXT_STATUS = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'delivered',
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${cfg.color}`}>
      <Icon size={11} />{cfg.label}
    </span>
  );
}

export default function OrdersManagementPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [expanded, setExpanded] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [newOrderIds, setNewOrderIds] = useState(new Set());
  const { connected } = useSocket();

  const loadOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = filter !== 'all' ? `/menu/orders?status=${filter}` : '/menu/orders';
      const data = await api.get(params);
      setOrders(data.orders || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [filter]);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Socket: real-time new order – prepend and flash highlight
  useSocketEvent('new_order', useCallback((order) => {
    setOrders((prev) => {
      if (prev.some((o) => o._id === order._id)) return prev;
      return [order, ...prev];
    });
    setNewOrderIds((prev) => new Set([...prev, order._id]));
    // Remove highlight after 6 seconds
    setTimeout(() => setNewOrderIds((prev) => { const s = new Set(prev); s.delete(order._id); return s; }), 6000);
  }, []));

  // Socket: real-time status change
  useSocketEvent('order_status_changed', useCallback(({ orderId, status }) => {
    setOrders((prev) => prev.map((o) => o._id === orderId ? { ...o, status } : o));
  }, []));

  const updateStatus = async (orderId, status) => {
    setUpdating(orderId);
    try {
      await api.patch(`/menu/orders/${orderId}/status`, { status });
      setOrders((prev) => prev.map((o) => o._id === orderId ? { ...o, status } : o));
    } catch (e) { alert(e.message); }
    finally { setUpdating(null); }
  };

  const tabs = ['all', 'pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Orders</h1>
          <p className="text-sm text-gray-500 mt-0.5">{orders.length} orders shown</p>
        </div>
        <div className="flex items-center gap-2">
          <div className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-xl ${connected ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-500'}`}>
            {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            {connected ? 'Live' : 'Offline'}
          </div>
          <button onClick={loadOrders} className="flex items-center gap-2 text-sm text-gray-600 border border-gray-200 px-3 py-2 rounded-xl hover:bg-gray-50 transition">
            <RefreshCw size={14} /> Refresh
          </button>
        </div>
      </div>

      {/* Status filter tabs */}
      <div className="flex gap-1.5 overflow-x-auto pb-2 mb-6">
        {tabs.map((t) => (
          <button key={t} onClick={() => setFilter(t)}
            className={`shrink-0 px-4 py-2 rounded-xl text-xs font-semibold capitalize transition ${filter === t ? 'bg-indigo-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {t}
          </button>
        ))}
      </div>

      {loading ? <LoadingSpinner /> : (
        <div className="space-y-3">
          {orders.length === 0 ? (
            <div className="text-center py-16 text-gray-400">
              <Package size={32} className="mx-auto mb-3 opacity-50" />
              <p>No orders {filter !== 'all' ? `with status "${filter}"` : 'yet'}.</p>
            </div>
          ) : orders.map((order) => (
            <motion.div key={order._id} layout className={`bg-white border rounded-2xl shadow-sm overflow-hidden transition-colors duration-500 ${newOrderIds.has(order._id) ? 'border-green-400 ring-2 ring-green-100' : 'border-gray-100'}`}>
              {/* Header row */}
              <div className="flex items-center gap-4 p-4 cursor-pointer hover:bg-gray-50/50 transition" onClick={() => setExpanded(expanded === order._id ? null : order._id)}>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-bold text-gray-900 text-sm">{order.orderNumber}</span>
                    <StatusBadge status={order.status} />
                    <span className="text-xs text-gray-400 capitalize">{order.orderType}</span>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {order.customer?.name} · {order.customer?.phone} · {new Date(order.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-gray-900">Rs. {order.total}</p>
                  <p className="text-xs text-gray-400 capitalize">{order.paymentMethod}</p>
                </div>
                <ChevronRight size={16} className={`text-gray-400 transition-transform ${expanded === order._id ? 'rotate-90' : ''}`} />
              </div>

              {/* Expanded */}
              {expanded === order._id && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} className="border-t border-gray-100 p-4">
                  {/* Items */}
                  <div className="mb-4">
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Items</p>
                    <div className="space-y-1.5">
                      {order.items?.map((item, i) => (
                        <div key={i} className="flex justify-between text-sm">
                          <span className="text-gray-700">{item.name} × {item.quantity}</span>
                          <span className="text-gray-900 font-semibold">Rs. {item.subtotal}</span>
                        </div>
                      ))}
                      <div className="border-t border-gray-100 pt-1.5 flex justify-between text-sm font-bold">
                        <span>Total</span><span>Rs. {order.total}</span>
                      </div>
                    </div>
                  </div>

                  {/* Delivery info */}
                  {order.orderType === 'delivery' && order.deliveryAddress?.street && (
                    <div className="mb-4 text-sm text-gray-600 bg-gray-50 rounded-xl p-3">
                      📍 {[order.deliveryAddress.street, order.deliveryAddress.city].filter(Boolean).join(', ')}
                      {order.deliveryAddress.note && <p className="text-xs text-gray-400 mt-0.5">{order.deliveryAddress.note}</p>}
                    </div>
                  )}

                  {order.specialInstructions && (
                    <div className="mb-4 text-sm text-gray-600 bg-amber-50 border border-amber-100 rounded-xl p-3">
                      💬 {order.specialInstructions}
                    </div>
                  )}

                  {/* Status actions */}
                  {NEXT_STATUS[order.status] && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateStatus(order._id, NEXT_STATUS[order.status])}
                        disabled={updating === order._id}
                        className="flex-1 bg-indigo-600 text-white font-semibold py-2 rounded-xl text-sm hover:bg-indigo-700 transition disabled:opacity-60 capitalize"
                      >
                        {updating === order._id ? 'Updating...' : `Mark as ${NEXT_STATUS[order.status]}`}
                      </button>
                      {order.status !== 'cancelled' && (
                        <button onClick={() => updateStatus(order._id, 'cancelled')} disabled={updating === order._id}
                          className="px-4 py-2 border border-red-200 text-red-500 rounded-xl text-sm hover:bg-red-50 transition disabled:opacity-60">
                          Cancel
                        </button>
                      )}
                    </div>
                  )}
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
