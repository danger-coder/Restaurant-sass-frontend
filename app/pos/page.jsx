'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus, Minus, Trash2, ShoppingCart, Clock, ChefHat,
  CheckCircle, Package, Search, Wifi, WifiOff,
} from 'lucide-react';
import { api } from '@/lib/api';
import { useSocket, useSocketEvent } from '@/contexts/SocketContext';
import { useAuth } from '@/contexts/AuthContext';

// ── Status badge ────────────────────────────────────────────────────────────
const STATUS_COLORS = {
  confirmed: 'bg-blue-500/20 text-blue-400 border-blue-500/30',
  preparing: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  ready: 'bg-green-500/20 text-green-400 border-green-500/30',
  delivered: 'bg-gray-500/20 text-gray-400 border-gray-500/30',
  cancelled: 'bg-red-500/20 text-red-400 border-red-500/30',
};

const NEXT_STATUS = { confirmed: 'preparing', preparing: 'ready', ready: 'delivered' };
const STATUS_LABELS = { confirmed: 'Start Cooking', preparing: 'Mark Ready', ready: 'Delivered' };

function StatusBadge({ status }) {
  const cls = STATUS_COLORS[status] || STATUS_COLORS.confirmed;
  return (
    <span className={`text-xs font-bold px-2.5 py-1 rounded-full border capitalize ${cls}`}>
      {status}
    </span>
  );
}

// ── Cart item row ────────────────────────────────────────────────────────────
function CartRow({ item, onQtyChange, onRemove }) {
  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-white/5 last:border-0">
      <div className="flex-1 min-w-0">
        <p className="text-white text-sm font-semibold truncate">{item.name}</p>
        <p className="text-gray-400 text-xs">Rs. {item.price} × {item.qty}</p>
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        <button
          onClick={() => onQtyChange(item.menuItemId, item.qty - 1)}
          className="w-7 h-7 flex items-center justify-center rounded-lg bg-white/10 text-white hover:bg-white/20 transition"
        >
          <Minus size={12} />
        </button>
        <span className="text-white text-sm w-5 text-center font-bold">{item.qty}</span>
        <button
          onClick={() => onQtyChange(item.menuItemId, item.qty + 1)}
          className="w-7 h-7 flex items-center justify-center rounded-lg bg-amber-400 text-gray-900 hover:bg-amber-300 transition"
        >
          <Plus size={12} />
        </button>
      </div>
      <span className="text-amber-400 font-bold text-sm w-16 text-right shrink-0">
        Rs. {item.price * item.qty}
      </span>
      <button onClick={() => onRemove(item.menuItemId)} className="text-red-500/60 hover:text-red-400 transition ml-1">
        <Trash2 size={14} />
      </button>
    </div>
  );
}

// ── Active order card ────────────────────────────────────────────────────────
function OrderCard({ order, onAdvance, advancing }) {
  const age = Math.floor((Date.now() - new Date(order.createdAt).getTime()) / 60000);
  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="bg-gray-800 border border-white/10 rounded-2xl p-4 space-y-3"
    >
      <div className="flex justify-between items-start">
        <div>
          <p className="text-white font-bold text-sm">{order.orderNumber}</p>
          <p className="text-gray-400 text-xs">
            {order.customer?.name}
            {order.tableNumber && ` · Table ${order.tableNumber}`}
            {order.source === 'website' && ' · 🌐'}
          </p>
        </div>
        <div className="flex flex-col items-end gap-1">
          <StatusBadge status={order.status} />
          <span className="text-xs text-gray-500 flex items-center gap-1">
            <Clock size={10} /> {age}m ago
          </span>
        </div>
      </div>

      <div className="space-y-1">
        {order.items?.map((item, i) => (
          <div key={i} className="flex justify-between text-xs">
            <span className="text-gray-300">{item.name} × {item.quantity}</span>
            <span className="text-gray-400">Rs. {item.subtotal}</span>
          </div>
        ))}
      </div>

      {order.specialInstructions && (
        <p className="text-xs text-amber-400/80 bg-amber-400/5 border border-amber-400/20 rounded-lg px-2.5 py-1.5">
          💬 {order.specialInstructions}
        </p>
      )}

      <div className="flex items-center justify-between">
        <span className="text-amber-400 font-bold text-sm">Rs. {order.total}</span>
        {NEXT_STATUS[order.status] && (
          <button
            onClick={() => onAdvance(order._id, NEXT_STATUS[order.status])}
            disabled={advancing === order._id}
            className="bg-amber-400 text-gray-900 font-bold text-xs px-3 py-1.5 rounded-xl hover:bg-amber-300 transition disabled:opacity-60"
          >
            {advancing === order._id ? '…' : STATUS_LABELS[order.status]}
          </button>
        )}
      </div>
    </motion.div>
  );
}

// ── Main POS Page ────────────────────────────────────────────────────────────
export default function POSPage() {
  const { user } = useAuth();
  const { connected } = useSocket();

  // Menu state
  const [categories, setCategories] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [menuLoading, setMenuLoading] = useState(true);

  // Cart state
  const [cart, setCart] = useState([]); // [{ menuItemId, name, price, qty }]
  const [orderType, setOrderType] = useState('dine-in');
  const [tableNumber, setTableNumber] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [placing, setPlacing] = useState(false);

  // Active orders (kitchen queue)
  const [activeOrders, setActiveOrders] = useState([]);
  const [advancing, setAdvancing] = useState(null);
  const [tab, setTab] = useState('cart'); // 'cart' | 'orders'

  // Notification sound
  const audioRef = useRef(null);

  // ── Load menu ──────────────────────────────────────────────────────────────
  const loadMenu = useCallback(async () => {
    try {
      const [catData, itemData] = await Promise.all([
        api.get('/menu/categories'),
        api.get('/menu/items?limit=200'),
      ]);
      setCategories(catData);
      setMenuItems(itemData.items || []);
    } catch (e) {
      console.error('Menu load error:', e);
    } finally {
      setMenuLoading(false);
    }
  }, []);

  // ── Load active orders ─────────────────────────────────────────────────────
  const loadActiveOrders = useCallback(async () => {
    try {
      const data = await api.get('/pos/orders');
      setActiveOrders(data.orders || []);
    } catch (e) {
      console.error('Orders load error:', e);
    }
  }, []);

  useEffect(() => {
    loadMenu();
    loadActiveOrders();
  }, [loadMenu, loadActiveOrders]);

  // ── Socket: new order comes in (from website or other POS terminal) ────────
  useSocketEvent('new_order', useCallback((order) => {
    setActiveOrders((prev) => {
      const exists = prev.some((o) => o._id === order._id);
      if (exists) return prev;
      return [order, ...prev];
    });
    // Switch to orders tab and play notification for website orders
    if (order.source === 'website') {
      setTab('orders');
    }
  }, []));

  // ── Socket: order status changed ──────────────────────────────────────────
  useSocketEvent('order_status_changed', useCallback(({ orderId, status }) => {
    setActiveOrders((prev) => {
      if (status === 'delivered' || status === 'cancelled') {
        return prev.filter((o) => o._id !== orderId);
      }
      return prev.map((o) => o._id === orderId ? { ...o, status } : o);
    });
  }, []));

  // ── Socket: menu updated – refresh item list ───────────────────────────────
  useSocketEvent('menu_updated', useCallback(() => {
    loadMenu();
  }, [loadMenu]));

  // ── Filtered menu items ───────────────────────────────────────────────────
  const filteredItems = menuItems.filter((item) => {
    if (!item.isAvailable) return false;
    const matchCat = activeCategory === 'all' || item.category?._id === activeCategory || item.category === activeCategory;
    const matchSearch = !search || item.name.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  // ── Cart helpers ──────────────────────────────────────────────────────────
  const addToCart = (item) => {
    setCart((prev) => {
      const existing = prev.find((c) => c.menuItemId === item._id);
      if (existing) return prev.map((c) => c.menuItemId === item._id ? { ...c, qty: c.qty + 1 } : c);
      return [...prev, { menuItemId: item._id, name: item.name, price: item.discountedPrice || item.price, qty: 1 }];
    });
  };

  const updateQty = (menuItemId, qty) => {
    if (qty <= 0) return removeFromCart(menuItemId);
    setCart((prev) => prev.map((c) => c.menuItemId === menuItemId ? { ...c, qty } : c));
  };

  const removeFromCart = (menuItemId) => {
    setCart((prev) => prev.filter((c) => c.menuItemId !== menuItemId));
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.price * c.qty, 0);

  const clearCart = () => {
    setCart([]);
    setCustomerName('');
    setTableNumber('');
    setSpecialInstructions('');
  };

  // ── Place order ───────────────────────────────────────────────────────────
  const placeOrder = async () => {
    if (cart.length === 0) return;
    setPlacing(true);
    try {
      const order = await api.post('/pos/orders', {
        customer: customerName ? { name: customerName, email: 'pos@local', phone: '0000000000' } : null,
        orderType,
        tableNumber: tableNumber || null,
        paymentMethod,
        specialInstructions,
        items: cart.map((c) => ({ menuItemId: c.menuItemId, name: c.name, quantity: c.qty })),
      });

      // Add immediately to local orders list (socket echo will be deduped)
      setActiveOrders((prev) => [order, ...prev]);
      clearCart();
      setTab('orders');
    } catch (e) {
      alert(e.message || 'Failed to place order');
    } finally {
      setPlacing(false);
    }
  };

  // ── Advance order status ──────────────────────────────────────────────────
  const advanceOrder = async (orderId, status) => {
    setAdvancing(orderId);
    try {
      await api.patch(`/pos/orders/${orderId}/status`, { status });
      // Socket event will update state; local update as fallback
      setActiveOrders((prev) => {
        if (status === 'delivered' || status === 'cancelled') return prev.filter((o) => o._id !== orderId);
        return prev.map((o) => o._id === orderId ? { ...o, status } : o);
      });
    } catch (e) {
      alert(e.message || 'Failed to update status');
    } finally {
      setAdvancing(null);
    }
  };

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <div className="flex h-full" style={{ height: 'calc(100vh - 57px)' }}>
      {/* ── LEFT: Menu ────────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col overflow-hidden border-r border-white/10">
        {/* Search + connection indicator */}
        <div className="p-3 border-b border-white/10 flex items-center gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search menu..."
              className="w-full bg-gray-800 text-white text-sm pl-9 pr-4 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-amber-400 placeholder:text-gray-600"
            />
          </div>
          <div className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-xl ${connected ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
            {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            {connected ? 'Live' : 'Offline'}
          </div>
        </div>

        {/* Category pills */}
        <div className="flex gap-2 px-3 py-2 overflow-x-auto shrink-0 border-b border-white/10">
          <button
            onClick={() => setActiveCategory('all')}
            className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition ${activeCategory === 'all' ? 'bg-amber-400 text-gray-900' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat._id}
              onClick={() => setActiveCategory(cat._id)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold transition ${activeCategory === cat._id ? 'bg-amber-400 text-gray-900' : 'bg-gray-800 text-gray-300 hover:bg-gray-700'}`}
            >
              {cat.icon && <span className="mr-1">{cat.icon}</span>}{cat.name}
            </button>
          ))}
        </div>

        {/* Menu grid */}
        <div className="flex-1 overflow-y-auto p-3">
          {menuLoading ? (
            <div className="flex items-center justify-center h-40">
              <div className="w-8 h-8 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="text-center py-16 text-gray-600">
              <p>No items found</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2.5">
              {filteredItems.map((item) => {
                const inCart = cart.find((c) => c.menuItemId === item._id);
                return (
                  <motion.button
                    key={item._id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => addToCart(item)}
                    className={`relative text-left p-3 rounded-2xl border transition-all duration-200 ${
                      inCart
                        ? 'bg-amber-400/10 border-amber-400/40'
                        : 'bg-gray-800 border-white/10 hover:border-amber-400/30 hover:bg-gray-750'
                    }`}
                  >
                    {inCart && (
                      <span className="absolute top-2 right-2 w-5 h-5 bg-amber-400 text-gray-900 text-xs font-black rounded-full flex items-center justify-center">
                        {inCart.qty}
                      </span>
                    )}
                    {item.category?.icon && (
                      <span className="text-2xl block mb-1">{item.category.icon}</span>
                    )}
                    <p className="text-white text-xs font-bold leading-tight line-clamp-2">{item.name}</p>
                    <p className="text-amber-400 text-sm font-black mt-1">
                      Rs. {item.discountedPrice || item.price}
                    </p>
                    {item.discountedPrice && (
                      <p className="text-gray-500 text-xs line-through">Rs. {item.price}</p>
                    )}
                  </motion.button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* ── RIGHT: Cart + Orders ──────────────────────────────────────────── */}
      <div className="w-80 xl:w-96 flex flex-col bg-gray-900 shrink-0">
        {/* Tabs */}
        <div className="flex border-b border-white/10 shrink-0">
          <button
            onClick={() => setTab('cart')}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition ${
              tab === 'cart' ? 'text-amber-400 border-b-2 border-amber-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <ShoppingCart size={14} /> Cart
            {cart.length > 0 && (
              <span className="bg-amber-400 text-gray-900 text-xs font-black w-5 h-5 rounded-full flex items-center justify-center">
                {cart.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setTab('orders')}
            className={`flex-1 py-3 text-sm font-bold flex items-center justify-center gap-2 transition ${
              tab === 'orders' ? 'text-amber-400 border-b-2 border-amber-400' : 'text-gray-500 hover:text-gray-300'
            }`}
          >
            <ChefHat size={14} /> Queue
            {activeOrders.length > 0 && (
              <span className="bg-blue-500 text-white text-xs font-black w-5 h-5 rounded-full flex items-center justify-center">
                {activeOrders.length}
              </span>
            )}
          </button>
        </div>

        {/* Cart tab */}
        {tab === 'cart' && (
          <div className="flex-1 flex flex-col overflow-hidden">
            <div className="flex-1 overflow-y-auto px-4 py-3">
              {cart.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-40 text-gray-600">
                  <ShoppingCart size={32} className="mb-2 opacity-30" />
                  <p className="text-sm">Tap items to add</p>
                </div>
              ) : (
                <div>
                  {cart.map((item) => (
                    <CartRow
                      key={item.menuItemId}
                      item={item}
                      onQtyChange={updateQty}
                      onRemove={removeFromCart}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Order details */}
            {cart.length > 0 && (
              <div className="border-t border-white/10 p-4 space-y-3">
                {/* Total */}
                <div className="flex justify-between text-white font-black text-lg">
                  <span>Total</span>
                  <span className="text-amber-400">Rs. {cartTotal}</span>
                </div>

                {/* Order type */}
                <div className="flex gap-2">
                  {['dine-in', 'pickup', 'delivery'].map((type) => (
                    <button
                      key={type}
                      onClick={() => setOrderType(type)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                        orderType === type
                          ? 'bg-amber-400 text-gray-900'
                          : 'bg-gray-800 text-gray-400 hover:text-white'
                      }`}
                    >
                      {type}
                    </button>
                  ))}
                </div>

                {/* Table / customer */}
                <div className="grid grid-cols-2 gap-2">
                  <input
                    value={tableNumber}
                    onChange={(e) => setTableNumber(e.target.value)}
                    placeholder="Table #"
                    className="bg-gray-800 text-white text-sm px-3 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-amber-400 placeholder:text-gray-600"
                  />
                  <input
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Customer name"
                    className="bg-gray-800 text-white text-sm px-3 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-amber-400 placeholder:text-gray-600"
                  />
                </div>

                {/* Payment */}
                <div className="flex gap-2">
                  {['cash', 'esewa', 'card'].map((method) => (
                    <button
                      key={method}
                      onClick={() => setPaymentMethod(method)}
                      className={`flex-1 py-1.5 rounded-xl text-xs font-bold capitalize transition ${
                        paymentMethod === method
                          ? 'bg-green-500 text-white'
                          : 'bg-gray-800 text-gray-400 hover:text-white'
                      }`}
                    >
                      {method}
                    </button>
                  ))}
                </div>

                {/* Special instructions */}
                <textarea
                  value={specialInstructions}
                  onChange={(e) => setSpecialInstructions(e.target.value)}
                  placeholder="Special instructions..."
                  rows={2}
                  className="w-full bg-gray-800 text-white text-xs px-3 py-2 rounded-xl border border-white/10 focus:outline-none focus:border-amber-400 placeholder:text-gray-600 resize-none"
                />

                {/* Actions */}
                <div className="flex gap-2">
                  <button
                    onClick={clearCart}
                    className="px-4 py-2.5 rounded-xl bg-gray-800 text-gray-400 hover:text-red-400 text-sm font-bold transition flex items-center gap-1.5"
                  >
                    <Trash2 size={14} /> Clear
                  </button>
                  <button
                    onClick={placeOrder}
                    disabled={placing || cart.length === 0}
                    className="flex-1 py-2.5 rounded-xl bg-amber-400 text-gray-900 font-black text-sm hover:bg-amber-300 transition disabled:opacity-60"
                  >
                    {placing ? 'Placing…' : `✓ Place Order · Rs. ${cartTotal}`}
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Orders tab */}
        {tab === 'orders' && (
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {activeOrders.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-40 text-gray-600">
                <Package size={32} className="mb-2 opacity-30" />
                <p className="text-sm">No active orders</p>
              </div>
            ) : (
              <AnimatePresence>
                {activeOrders.map((order) => (
                  <OrderCard
                    key={order._id}
                    order={order}
                    onAdvance={advanceOrder}
                    advancing={advancing}
                  />
                ))}
              </AnimatePresence>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
