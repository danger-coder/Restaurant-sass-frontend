'use client';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import {
  Search, Package, Clock, CheckCircle, ChefHat, Truck, XCircle,
  MapPin, CreditCard, ArrowRight, ShoppingBag, Phone, Mail,
} from 'lucide-react';
import { publicApi } from '@/lib/publicApi';

const STATUS_CONFIG = {
  pending:   { label: 'Order Placed',  color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/30', icon: Clock },
  confirmed: { label: 'Confirmed',     color: 'text-blue-400',   bg: 'bg-blue-400/10 border-blue-400/30',   icon: CheckCircle },
  preparing: { label: 'Preparing',     color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/30', icon: ChefHat },
  ready:     { label: 'Ready',         color: 'text-green-400',  bg: 'bg-green-400/10 border-green-400/30', icon: Package },
  delivered: { label: 'Delivered',     color: 'text-emerald-400',bg: 'bg-emerald-400/10 border-emerald-400/30', icon: Truck },
  cancelled: { label: 'Cancelled',     color: 'text-red-400',    bg: 'bg-red-400/10 border-red-400/30',     icon: XCircle },
};

function StatusBadge({ status }) {
  const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold border ${cfg.bg} ${cfg.color}`}>
      <Icon size={12} /> {cfg.label}
    </span>
  );
}

function OrderCard({ order }) {
  const [expanded, setExpanded] = useState(false);
  const date = new Date(order.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric', month: 'short', year: 'numeric',
  });
  const time = new Date(order.createdAt).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-gray-900 border border-white/10 rounded-2xl overflow-hidden"
    >
      {/* Header */}
      <div className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-11 h-11 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center shrink-0">
            <ShoppingBag size={18} className="text-amber-400" />
          </div>
          <div>
            <p className="text-white font-bold text-base">#{order.orderNumber}</p>
            <p className="text-gray-500 text-xs mt-0.5">{date} at {time}</p>
            <div className="flex flex-wrap items-center gap-2 mt-2">
              <StatusBadge status={order.status} />
              <span className="text-gray-500 text-xs capitalize border border-white/10 px-2 py-0.5 rounded-full">
                {order.orderType}
              </span>
              <span className="text-gray-500 text-xs border border-white/10 px-2 py-0.5 rounded-full capitalize">
                {order.paymentMethod}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-4 sm:flex-col sm:items-end">
          <p className="text-amber-400 font-black text-xl">Rs. {order.total}</p>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setExpanded((e) => !e)}
              className="text-xs text-gray-400 hover:text-white border border-white/10 hover:border-white/30 px-3 py-1.5 rounded-lg transition"
            >
              {expanded ? 'Hide Details' : 'View Details'}
            </button>
            <Link
              href={`/order-tracking?id=${order._id}`}
              className="text-xs bg-amber-400 text-gray-900 font-semibold px-3 py-1.5 rounded-lg hover:bg-amber-300 transition flex items-center gap-1"
            >
              Track <ArrowRight size={12} />
            </Link>
          </div>
        </div>
      </div>

      {/* Expanded items */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <div className="border-t border-white/10 px-5 py-4 space-y-3">
              {/* Items list */}
              <h4 className="text-gray-400 text-xs font-semibold uppercase tracking-wide mb-2">Items Ordered</h4>
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between items-start">
                  <div>
                    <p className="text-white text-sm font-medium">
                      {item.name} <span className="text-gray-500">× {item.quantity}</span>
                    </p>
                    {item.addons?.length > 0 && (
                      <p className="text-gray-600 text-xs mt-0.5">
                        + {item.addons.map((a) => a.name).join(', ')}
                      </p>
                    )}
                  </div>
                  <p className="text-gray-300 text-sm font-semibold whitespace-nowrap ml-4">
                    Rs. {item.subtotal}
                  </p>
                </div>
              ))}

              {/* Totals */}
              <div className="border-t border-white/10 pt-3 space-y-1.5">
                <div className="flex justify-between text-sm text-gray-400">
                  <span>Subtotal</span><span>Rs. {order.subtotal}</span>
                </div>
                {order.deliveryFee > 0 && (
                  <div className="flex justify-between text-sm text-gray-400">
                    <span>Delivery Fee</span><span>Rs. {order.deliveryFee}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-bold text-white pt-1">
                  <span>Total</span><span className="text-amber-400">Rs. {order.total}</span>
                </div>
              </div>

              {/* Delivery address */}
              {order.orderType === 'delivery' && order.deliveryAddress?.street && (
                <div className="flex gap-2 text-sm text-gray-400 pt-1">
                  <MapPin size={14} className="text-amber-400 mt-0.5 shrink-0" />
                  <span>
                    {order.deliveryAddress.street}
                    {order.deliveryAddress.city ? `, ${order.deliveryAddress.city}` : ''}
                  </span>
                </div>
              )}

              {/* Special instructions */}
              {order.specialInstructions && (
                <p className="text-gray-500 text-xs italic border-l-2 border-amber-400/40 pl-3">
                  "{order.specialInstructions}"
                </p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function MyOrdersPage() {
  const [lookup, setLookup] = useState('email'); // 'email' | 'phone'
  const [value, setValue] = useState('');
  const [orders, setOrders] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  // Auto-load orders if customer info is saved from a previous order
  useEffect(() => {
    const savedEmail = localStorage.getItem('customer_email');
    const savedPhone = localStorage.getItem('customer_phone');
    if (savedEmail) {
      setLookup('email');
      setValue(savedEmail);
      fetchOrders('email', savedEmail);
    } else if (savedPhone) {
      setLookup('phone');
      setValue(savedPhone);
      fetchOrders('phone', savedPhone);
    }
  }, []);

  const fetchOrders = async (type, val) => {
    if (!val?.trim()) return;
    setLoading(true); setError(''); setOrders(null); setSearched(true);
    try {
      const params = type === 'email'
        ? { email: val.trim().toLowerCase() }
        : { phone: val.trim() };
      const data = await publicApi.getMyOrders(params);
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Could not fetch orders. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e) => {
    e.preventDefault();
    fetchOrders(lookup, value);
  };

  return (
    <div className="min-h-screen bg-gray-950 pt-20">
      <div className="max-w-3xl mx-auto px-4 py-12">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex w-16 h-16 rounded-2xl bg-amber-400/10 border border-amber-400/20 items-center justify-center mb-4">
            <ShoppingBag size={28} className="text-amber-400" />
          </div>
          <h1 className="text-4xl font-black text-white">My Orders</h1>
          <p className="text-gray-400 mt-2">
            {searched
              ? <>Showing orders for <span className="text-amber-400 font-semibold">{value}</span></>
              : 'Look up your order history using your email or phone number'}
          </p>
          {searched && (
            <button
              onClick={() => {
                localStorage.removeItem('customer_email');
                localStorage.removeItem('customer_phone');
                setOrders(null); setSearched(false); setValue(''); setError('');
              }}
              className="mt-2 text-xs text-gray-500 hover:text-gray-300 underline transition"
            >
              Not you? Clear &amp; search again
            </button>
          )}
        </motion.div>

        {/* Search form */}
        <motion.form
          onSubmit={handleSearch}
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-gray-900 border border-white/10 rounded-2xl p-6 mb-8"
        >
          {/* Toggle */}
          <div className="flex gap-2 mb-4">
            <button
              type="button"
              onClick={() => { setLookup('email'); setValue(''); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${lookup === 'email' ? 'bg-amber-400 text-gray-900' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
            >
              <Mail size={14} /> Email
            </button>
            <button
              type="button"
              onClick={() => { setLookup('phone'); setValue(''); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition ${lookup === 'phone' ? 'bg-amber-400 text-gray-900' : 'bg-gray-800 text-gray-400 hover:text-white'}`}
            >
              <Phone size={14} /> Phone
            </button>
          </div>

          <div className="flex gap-3">
            <input
              type={lookup === 'email' ? 'email' : 'tel'}
              value={value}
              onChange={(e) => setValue(e.target.value)}
              placeholder={lookup === 'email' ? 'Enter your email address' : 'Enter your phone number'}
              className="flex-1 bg-gray-800 border border-white/10 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-amber-400 placeholder:text-gray-600 text-sm transition"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-amber-400 text-gray-900 font-bold px-5 py-3 rounded-xl hover:bg-amber-300 transition flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <span className="w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Search size={18} />
              )}
              <span className="hidden sm:inline">Search</span>
            </button>
          </div>
        </motion.form>

        {/* Error */}
        {error && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
            className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-5 py-4 text-sm mb-6"
          >
            {error}
          </motion.div>
        )}

        {/* Results */}
        {searched && !loading && orders !== null && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {orders.length === 0 ? (
              <div className="text-center py-20">
                <div className="text-6xl mb-4">📦</div>
                <h3 className="text-xl font-bold text-white mb-2">No orders found</h3>
                <p className="text-gray-400 text-sm">
                  We couldn't find any orders for this {lookup}.
                  <br />Double-check the {lookup} you used when placing the order.
                </p>
                <Link href="/menu" className="inline-block mt-6 bg-amber-400 text-gray-900 font-bold px-6 py-3 rounded-xl hover:bg-amber-300 transition">
                  Place Your First Order →
                </Link>
              </div>
            ) : (
              <div>
                <p className="text-gray-400 text-sm mb-4">
                  Found <span className="text-white font-semibold">{orders.length}</span> order{orders.length !== 1 ? 's' : ''}
                </p>
                <div className="space-y-4">
                  {orders.map((order) => (
                    <OrderCard key={order._id} order={order} />
                  ))}
                </div>
              </div>
            )}
          </motion.div>
        )}

        {/* CTA if not yet searched */}
        {!searched && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }}
            className="text-center text-gray-600 text-sm"
          >
            <p>
              Want to track a specific order?{' '}
              <Link href="/order-tracking" className="text-amber-400 hover:text-amber-300 transition">
                Track by Order ID →
              </Link>
            </p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
