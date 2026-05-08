'use client';
import { useState, useEffect, useRef, useCallback, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Clock, CheckCircle, Package, ChefHat, Truck, XCircle, Search } from 'lucide-react';
import { publicApi } from '@/lib/publicApi';
import { useSocket } from '@/contexts/SocketContext';

const STATUS_STEPS = [
  { key: 'pending', label: 'Order Placed', icon: Clock, desc: 'Your order is received' },
  { key: 'confirmed', label: 'Confirmed', icon: CheckCircle, desc: 'Restaurant confirmed' },
  { key: 'preparing', label: 'Preparing', icon: ChefHat, desc: 'Being prepared' },
  { key: 'ready', label: 'Ready', icon: Package, desc: 'Ready for pickup/dispatch' },
  { key: 'delivered', label: 'Delivered', icon: Truck, desc: 'Enjoy your meal! 🎉' },
];

function StatusBar({ status }) {
  const idx = STATUS_STEPS.findIndex((s) => s.key === status);
  if (status === 'cancelled') return (
    <div className="flex items-center gap-3 bg-red-500/10 border border-red-500/20 rounded-2xl p-4 text-red-400">
      <XCircle size={24} /> <span className="font-semibold">Order Cancelled</span>
    </div>
  );
  return (
    <div className="relative">
      {/* Progress line */}
      <div className="absolute top-6 left-0 right-0 h-0.5 bg-gray-800 z-0" />
      <div
        className="absolute top-6 left-0 h-0.5 bg-amber-400 z-0 transition-all duration-1000"
        style={{ width: `${idx >= 0 ? (idx / (STATUS_STEPS.length - 1)) * 100 : 0}%` }}
      />
      <div className="relative flex justify-between">
        {STATUS_STEPS.map((step, i) => {
          const Icon = step.icon;
          const done = i <= idx;
          const active = i === idx;
          return (
            <div key={step.key} className="flex flex-col items-center gap-2 flex-1">
              <motion.div
                animate={active ? { scale: [1, 1.15, 1] } : {}}
                transition={active ? { repeat: Infinity, duration: 2 } : {}}
                className={`w-12 h-12 rounded-full flex items-center justify-center border-2 z-10 transition-all ${done ? 'bg-amber-400 border-amber-400 text-gray-900' : 'bg-gray-950 border-gray-700 text-gray-600'}`}
              >
                <Icon size={20} />
              </motion.div>
              <div className="text-center">
                <p className={`text-xs font-semibold ${done ? 'text-amber-400' : 'text-gray-600'}`}>{step.label}</p>
                <p className={`text-xs hidden sm:block ${done ? 'text-gray-400' : 'text-gray-700'}`}>{step.desc}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function OrderTrackingContent() {
  const params = useSearchParams();
  const [orderId, setOrderId] = useState(params.get('id') || '');
  const [input, setInput] = useState(params.get('id') || '');
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const intervalRef = useRef(null);
  const { socket } = useSocket();

  const fetchOrder = useCallback(async (id) => {
    if (!id) return;
    setLoading(true); setError('');
    try {
      const data = await publicApi.trackOrder(id);
      if (data.message) { setError(data.message); setOrder(null); }
      else setOrder(data);
    } catch { setError('Order not found'); }
    finally { setLoading(false); }
  }, []);

  // Auto-fetch on mount if id in URL
  useEffect(() => {
    if (orderId) fetchOrder(orderId);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Socket: join order room for live tracking when order is loaded
  useEffect(() => {
    if (!socket || !order?._id) return;
    socket.emit('track_order', order._id);

    const handleStatusChange = ({ orderId: changedId, status }) => {
      if (changedId === order._id || changedId === String(order._id)) {
        setOrder((prev) => prev ? { ...prev, status } : prev);
      }
    };

    socket.on('order_status_changed', handleStatusChange);
    return () => socket.off('order_status_changed', handleStatusChange);
  }, [socket, order?._id]);

  // Fallback polling every 60s (socket is primary)
  useEffect(() => {
    const activeStatuses = ['pending', 'confirmed', 'preparing', 'ready'];
    if (order && activeStatuses.includes(order.status)) {
      intervalRef.current = setInterval(() => fetchOrder(order._id), 60000);
    }
    return () => clearInterval(intervalRef.current);
  }, [order, fetchOrder]);

  const handleSearch = (e) => { e.preventDefault(); setOrderId(input); fetchOrder(input); };

  return (
    <div className="min-h-screen bg-gray-950 pt-20">
      <div className="max-w-3xl mx-auto px-4 py-10">
        <div className="text-center mb-10">
          <div className="text-5xl mb-4">📦</div>
          <h1 className="text-4xl font-black text-white mb-2">Track Your Order</h1>
          <p className="text-gray-400">Enter your order ID to see the latest status</p>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-3 mb-10">
          <input value={input} onChange={(e) => setInput(e.target.value)}
            className="flex-1 bg-gray-900 border border-white/10 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-amber-400 placeholder:text-gray-600"
            placeholder="Enter Order ID..." />
          <motion.button type="submit" whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            className="bg-amber-400 text-gray-900 font-bold px-6 py-3 rounded-xl flex items-center gap-2">
            <Search size={16} /> Track
          </motion.button>
        </form>

        {loading && (
          <div className="flex justify-center py-16">
            <div className="w-10 h-10 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {error && <div className="text-center py-10 text-red-400">{error}</div>}

        {order && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
            {/* Order number */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <div className="flex justify-between items-start mb-2">
                <div>
                  <h2 className="text-white font-bold text-xl">{order.orderNumber}</h2>
                  <p className="text-gray-400 text-sm">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                <span className={`text-xs font-bold px-3 py-1.5 rounded-full uppercase ${order.status === 'delivered' ? 'bg-green-500/20 text-green-400' : order.status === 'cancelled' ? 'bg-red-500/20 text-red-400' : 'bg-amber-400/20 text-amber-400'}`}>
                  {order.status}
                </span>
              </div>
              <p className="text-gray-300 text-sm">
                <span className="font-semibold">Type:</span> {order.orderType} &nbsp;·&nbsp;
                <span className="font-semibold">Payment:</span> {order.paymentMethod}
              </p>
            </div>

            {/* Progress */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-8">Order Progress</h3>
              <StatusBar status={order.status} />
            </div>

            {/* Items */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4">Items Ordered</h3>
              <div className="space-y-3">
                {order.items.map((item, i) => (
                  <div key={i} className="flex justify-between text-sm">
                    <span className="text-gray-300">{item.name} × {item.quantity}</span>
                    <span className="text-white font-semibold">Rs. {item.subtotal}</span>
                  </div>
                ))}
                <div className="border-t border-white/10 pt-3 flex justify-between font-bold text-white">
                  <span>Total</span>
                  <span>Rs. {order.total}</span>
                </div>
              </div>
            </div>

            {order.status !== 'delivered' && order.status !== 'cancelled' && (
              <button onClick={() => fetchOrder(order._id)} className="w-full py-3 border border-white/10 text-gray-400 hover:text-white hover:border-white/30 rounded-xl text-sm transition">
                Refresh Status
              </button>
            )}

            {order.status === 'delivered' && (
              <div className="text-center py-6">
                <div className="text-5xl mb-3">🎉</div>
                <p className="text-white font-bold text-xl mb-2">Enjoy your meal!</p>
                <Link href="/menu" className="inline-block bg-amber-400 text-gray-900 font-bold px-8 py-3 rounded-2xl mt-3 hover:bg-amber-300 transition">Order Again</Link>
              </div>
            )}
          </motion.div>
        )}
      </div>
    </div>
  );
}

export default function OrderTrackingPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gray-950 pt-20 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    }>
      <OrderTrackingContent />
    </Suspense>
  );
}
