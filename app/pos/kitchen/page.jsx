'use client';
import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Clock, Wifi, WifiOff, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import { useSocket, useSocketEvent } from '@/contexts/SocketContext';

const COLUMNS = [
  { key: 'confirmed', label: '🔵 New Orders', color: 'border-blue-500/40 bg-blue-500/5' },
  { key: 'preparing', label: '🟡 Preparing', color: 'border-amber-500/40 bg-amber-500/5' },
  { key: 'ready', label: '🟢 Ready', color: 'border-green-500/40 bg-green-500/5' },
];

const NEXT = { confirmed: 'preparing', preparing: 'ready', ready: 'delivered' };
const NEXT_LABEL = { confirmed: '▶ Start Cooking', preparing: '✓ Mark Ready', ready: '🛎 Delivered' };

function OrderTicket({ order, onAdvance, advancing }) {
  const age = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000);
  const isOld = age > 20;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      className={`bg-gray-900 border rounded-2xl p-4 space-y-3 ${isOld ? 'border-red-500/40' : 'border-white/10'}`}
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-white font-black text-base">{order.orderNumber}</p>
          <p className="text-gray-400 text-xs mt-0.5">
            {order.customer?.name}
            {order.tableNumber && ` · Table ${order.tableNumber}`}
            {order.source === 'website' && ' · 🌐 Online'}
          </p>
        </div>
        <div className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1.5 rounded-xl ${isOld ? 'bg-red-500/20 text-red-400 animate-pulse' : 'bg-gray-800 text-gray-400'}`}>
          <Clock size={11} /> {age}m
        </div>
      </div>

      {/* Items – large text for kitchen readability */}
      <div className="space-y-1.5">
        {order.items?.map((item, i) => (
          <div key={i} className="flex items-baseline gap-2">
            <span className="text-amber-400 font-black text-xl leading-tight w-7 shrink-0">{item.quantity}×</span>
            <span className="text-white font-semibold text-sm">{item.name}</span>
          </div>
        ))}
      </div>

      {order.specialInstructions && (
        <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl px-3 py-2 text-amber-300 text-xs font-semibold">
          ⚠️ {order.specialInstructions}
        </div>
      )}

      {order.orderType !== 'dine-in' && (
        <div className="text-xs font-bold px-2.5 py-1.5 rounded-xl bg-purple-500/20 text-purple-400 inline-block capitalize">
          {order.orderType}
        </div>
      )}

      {NEXT[order.status] && (
        <button
          onClick={() => onAdvance(order._id, NEXT[order.status])}
          disabled={advancing === order._id}
          className={`w-full py-2.5 rounded-xl font-black text-sm transition disabled:opacity-60 ${
            order.status === 'confirmed'
              ? 'bg-blue-500 hover:bg-blue-400 text-white'
              : order.status === 'preparing'
              ? 'bg-green-500 hover:bg-green-400 text-white'
              : 'bg-gray-600 hover:bg-gray-500 text-white'
          }`}
        >
          {advancing === order._id ? 'Updating…' : NEXT_LABEL[order.status]}
        </button>
      )}
    </motion.div>
  );
}

export default function KitchenPage() {
  const { connected } = useSocket();
  const [orders, setOrders] = useState([]);
  const [advancing, setAdvancing] = useState(null);
  const [lastUpdate, setLastUpdate] = useState(null);

  const loadOrders = useCallback(async () => {
    try {
      const data = await api.get('/pos/orders?status=confirmed,preparing,ready');
      setOrders(data.orders || []);
      setLastUpdate(new Date());
    } catch (e) {
      console.error('Kitchen load error:', e);
    }
  }, []);

  useEffect(() => {
    loadOrders();
  }, [loadOrders]);

  // Socket: new order arrives
  useSocketEvent('new_order', useCallback((order) => {
    if (['confirmed', 'preparing', 'ready'].includes(order.status)) {
      setOrders((prev) => {
        if (prev.some((o) => o._id === order._id)) return prev;
        return [order, ...prev];
      });
      setLastUpdate(new Date());
    }
  }, []));

  // Socket: order status updated
  useSocketEvent('order_status_changed', useCallback(({ orderId, status }) => {
    setOrders((prev) => {
      if (status === 'delivered' || status === 'cancelled') {
        return prev.filter((o) => o._id !== orderId);
      }
      if (!['confirmed', 'preparing', 'ready'].includes(status)) {
        return prev.filter((o) => o._id !== orderId);
      }
      return prev.map((o) => o._id === orderId ? { ...o, status } : o);
    });
    setLastUpdate(new Date());
  }, []));

  const advanceOrder = async (orderId, status) => {
    setAdvancing(orderId);
    try {
      await api.patch(`/pos/orders/${orderId}/status`, { status });
      setOrders((prev) =>
        status === 'delivered' || status === 'cancelled'
          ? prev.filter((o) => o._id !== orderId)
          : prev.map((o) => o._id === orderId ? { ...o, status } : o)
      );
    } catch (e) {
      alert(e.message || 'Failed to update');
    } finally {
      setAdvancing(null);
    }
  };

  const ordersFor = (status) => orders.filter((o) => o.status === status);
  const totalActive = orders.length;

  return (
    <div className="h-full flex flex-col bg-gray-950">
      {/* Status bar */}
      <div className="px-6 py-3 border-b border-white/10 flex items-center justify-between bg-gray-900">
        <div className="flex items-center gap-3">
          <span className="text-2xl">👨‍🍳</span>
          <div>
            <p className="text-white font-black text-sm">Kitchen Display</p>
            <p className="text-gray-400 text-xs">
              {totalActive > 0 ? `${totalActive} active order${totalActive !== 1 ? 's' : ''}` : 'All clear'}
              {lastUpdate && ` · updated ${lastUpdate.toLocaleTimeString()}`}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={loadOrders}
            className="p-2 text-gray-400 hover:text-white hover:bg-white/10 rounded-xl transition"
          >
            <RefreshCw size={14} />
          </button>
          <div className={`flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-xl ${connected ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
            {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            {connected ? 'Live' : 'Reconnecting…'}
          </div>
        </div>
      </div>

      {/* Kanban columns */}
      <div className="flex-1 grid grid-cols-3 gap-4 p-4 overflow-hidden">
        {COLUMNS.map((col) => {
          const colOrders = ordersFor(col.key);
          return (
            <div key={col.key} className={`flex flex-col rounded-2xl border ${col.color} overflow-hidden`}>
              <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between shrink-0">
                <span className="text-white font-black text-sm">{col.label}</span>
                {colOrders.length > 0 && (
                  <span className="bg-white/10 text-white text-xs font-black w-6 h-6 rounded-full flex items-center justify-center">
                    {colOrders.length}
                  </span>
                )}
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-3">
                {colOrders.length === 0 ? (
                  <div className="text-center py-12 text-gray-700">
                    <p className="text-sm">—</p>
                  </div>
                ) : (
                  <AnimatePresence>
                    {colOrders.map((order) => (
                      <OrderTicket
                        key={order._id}
                        order={order}
                        onAdvance={advanceOrder}
                        advancing={advancing}
                      />
                    ))}
                  </AnimatePresence>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
