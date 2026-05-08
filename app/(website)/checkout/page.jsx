'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, User, Truck, ShoppingBag, ArrowLeft, Check } from 'lucide-react';
import Link from 'next/link';
import { useCartStore } from '@/lib/cartStore';
import { publicApi } from '@/lib/publicApi';

const INPUT = 'w-full bg-gray-900 border border-white/10 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-amber-400 placeholder:text-gray-600 text-sm transition';
const LABEL = 'block text-gray-400 text-xs font-semibold mb-1.5 uppercase tracking-wide';

export default function CheckoutPage() {
  const router = useRouter();
  const { items, clearCart } = useCartStore();
  const subtotal = items.reduce((s, i) => s + (i.price + i.addonTotal) * i.quantity, 0);

  const [form, setForm] = useState({ name: '', email: '', phone: '', street: '', city: '', note: '', orderType: 'pickup', paymentMethod: 'cash', specialInstructions: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const deliveryFee = form.orderType === 'delivery' ? (subtotal >= 500 ? 0 : 50) : 0;
  const total = subtotal + deliveryFee;

  const upd = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (items.length === 0) { setError('Your cart is empty'); return; }
    setLoading(true); setError('');
    try {
      const body = {
        customer: { name: form.name, email: form.email, phone: form.phone },
        deliveryAddress: { street: form.street, city: form.city, note: form.note },
        orderType: form.orderType,
        items: items.map((i) => ({ menuItemId: i.id, name: i.name, quantity: i.quantity, addons: i.addons })),
        paymentMethod: form.paymentMethod,
        specialInstructions: form.specialInstructions,
      };
      const result = await publicApi.placeOrder(body);
      clearCart();
      // Save customer identity so My Orders page can auto-load their history
      if (typeof window !== 'undefined') {
        localStorage.setItem('customer_email', form.email.toLowerCase().trim());
        localStorage.setItem('customer_phone', form.phone.trim());
      }
      router.push(`/order-tracking?id=${result.orderId}&num=${result.orderNumber}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-950 pt-24 flex items-center justify-center text-center px-4">
        <div>
          <div className="text-6xl mb-4">🛒</div>
          <h2 className="text-2xl font-bold text-white mb-3">Nothing to checkout</h2>
          <Link href="/menu" className="inline-block bg-amber-400 text-gray-900 font-bold px-8 py-4 rounded-2xl">Browse Menu</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950 pt-20">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <Link href="/cart" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8 transition group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Cart
        </Link>

        <h1 className="text-4xl font-black text-white mb-10">Checkout</h1>

        <form onSubmit={handleSubmit} className="grid lg:grid-cols-3 gap-8">
          {/* Left: form */}
          <div className="lg:col-span-2 space-y-8">
            {/* Order type */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <h2 className="text-white font-bold text-lg mb-4">Order Type</h2>
              <div className="grid grid-cols-3 gap-3">
                {[{ key: 'pickup', label: 'Pickup', icon: ShoppingBag }, { key: 'delivery', label: 'Delivery', icon: Truck }, { key: 'dine-in', label: 'Dine In', icon: User }].map(({ key, label, icon: Icon }) => (
                  <button key={key} type="button" onClick={() => upd('orderType', key)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 transition font-semibold text-sm ${form.orderType === key ? 'border-amber-400 bg-amber-400/10 text-amber-400' : 'border-white/10 text-gray-400 hover:border-white/30'}`}>
                    <Icon size={20} />{label}
                  </button>
                ))}
              </div>
            </div>

            {/* Contact */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <h2 className="text-white font-bold text-lg mb-5">Your Details</h2>
              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className={LABEL}><User size={11} className="inline mr-1" />Full Name *</label>
                  <input required value={form.name} onChange={(e) => upd('name', e.target.value)} className={INPUT} placeholder="Miranda Jade" />
                </div>
                <div>
                  <label className={LABEL}><Phone size={11} className="inline mr-1" />Phone *</label>
                  <input required value={form.phone} onChange={(e) => upd('phone', e.target.value)} className={INPUT} placeholder="98XXXXXXXX" />
                </div>
                <div className="sm:col-span-2">
                  <label className={LABEL}><Mail size={11} className="inline mr-1" />Email *</label>
                  <input required type="email" value={form.email} onChange={(e) => upd('email', e.target.value)} className={INPUT} placeholder="you@example.com" />
                </div>
              </div>
            </div>

            {/* Delivery address */}
            {form.orderType === 'delivery' && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="bg-gray-900 border border-white/5 rounded-2xl p-6">
                <h2 className="text-white font-bold text-lg mb-5"><MapPin size={16} className="inline mr-2 text-amber-400" />Delivery Address</h2>
                <div className="space-y-4">
                  <div>
                    <label className={LABEL}>Street / Area</label>
                    <input value={form.street} onChange={(e) => upd('street', e.target.value)} className={INPUT} placeholder="Thamel, Kathmandu" />
                  </div>
                  <div>
                    <label className={LABEL}>City</label>
                    <input value={form.city} onChange={(e) => upd('city', e.target.value)} className={INPUT} placeholder="Kathmandu" />
                  </div>
                  <div>
                    <label className={LABEL}>Delivery Note</label>
                    <input value={form.note} onChange={(e) => upd('note', e.target.value)} className={INPUT} placeholder="Landmark, floor number, etc." />
                  </div>
                </div>
              </motion.div>
            )}

            {/* Payment */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <h2 className="text-white font-bold text-lg mb-4">Payment Method</h2>
              <div className="grid grid-cols-3 gap-3">
                {[{ key: 'cash', label: 'Cash on Delivery', icon: '💵' }, { key: 'esewa', label: 'eSewa', icon: '📱' }, { key: 'card', label: 'Card', icon: '💳' }].map(({ key, label, icon }) => (
                  <button key={key} type="button" onClick={() => upd('paymentMethod', key)}
                    className={`flex flex-col items-center gap-1.5 p-3 rounded-xl border-2 transition text-xs font-semibold ${form.paymentMethod === key ? 'border-amber-400 bg-amber-400/10 text-amber-400' : 'border-white/10 text-gray-400 hover:border-white/30'}`}>
                    <span className="text-xl">{icon}</span>{label}
                  </button>
                ))}
              </div>
              {form.paymentMethod !== 'cash' && (
                <p className="text-amber-400 text-xs mt-3">ℹ️ {form.paymentMethod === 'esewa' ? 'eSewa' : 'Card'} payment will be available soon. We&apos;ll contact you to confirm.</p>
              )}
            </div>

            {/* Special instructions */}
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6">
              <h2 className="text-white font-bold text-lg mb-4">Special Instructions</h2>
              <textarea value={form.specialInstructions} onChange={(e) => upd('specialInstructions', e.target.value)} className={INPUT + ' resize-none'} rows={3} placeholder="Allergies, spice level, etc." />
            </div>
          </div>

          {/* Right: summary */}
          <div>
            <div className="bg-gray-900 border border-white/5 rounded-2xl p-6 sticky top-24">
              <h2 className="text-white font-bold text-lg mb-5">Order Summary</h2>
              <div className="space-y-3 mb-5">
                {items.map((item) => (
                  <div key={item._key} className="flex justify-between text-sm">
                    <span className="text-gray-300">{item.name} × {item.quantity}</span>
                    <span className="text-white font-semibold">Rs. {(item.price + item.addonTotal) * item.quantity}</span>
                  </div>
                ))}
              </div>
              <div className="border-t border-white/10 pt-4 space-y-2 text-sm mb-6">
                <div className="flex justify-between text-gray-400"><span>Subtotal</span><span>Rs. {subtotal}</span></div>
                <div className="flex justify-between text-gray-400"><span>Delivery</span><span>{deliveryFee === 0 ? <span className="text-green-400">Free</span> : `Rs. ${deliveryFee}`}</span></div>
                <div className="flex justify-between text-white font-bold text-base border-t border-white/10 pt-2"><span>Total</span><span>Rs. {total}</span></div>
              </div>

              {error && <p className="text-red-400 text-sm mb-4 bg-red-500/10 border border-red-500/20 rounded-xl p-3">{error}</p>}

              <motion.button type="submit" disabled={loading} whileHover={{ scale: loading ? 1 : 1.02 }} whileTap={{ scale: 0.97 }}
                className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-black py-4 rounded-2xl text-lg disabled:opacity-60 flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-amber-400/20 transition-all">
                {loading ? <><div className="w-5 h-5 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" /> Placing...</> : <><Check size={18} /> Place Order — Rs. {total}</>}
              </motion.button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
