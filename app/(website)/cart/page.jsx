'use client';
import { motion, AnimatePresence } from 'framer-motion';
import Image from 'next/image';
import Link from 'next/link';
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, ArrowRight } from 'lucide-react';
import { useCartStore } from '@/lib/cartStore';

export default function CartPage() {
  const { items, updateQty, removeItem, clearCart } = useCartStore();
  const subtotal = items.reduce((s, i) => s + (i.price + i.addonTotal) * i.quantity, 0);
  const deliveryFee = subtotal > 0 ? (subtotal >= 500 ? 0 : 50) : 0;
  const total = subtotal + deliveryFee;

  return (
    <div className="min-h-screen bg-gray-950 pt-20">
      <div className="max-w-5xl mx-auto px-4 py-10">
        <Link href="/menu" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8 transition group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Continue Shopping
        </Link>

        <h1 className="text-4xl font-black text-white mb-8">Your Cart 🛒</h1>

        {items.length === 0 ? (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center py-28">
            <div className="text-7xl mb-6">🛒</div>
            <h2 className="text-2xl font-bold text-white mb-3">Your cart is empty</h2>
            <p className="text-gray-400 mb-8">Add some delicious items from our menu!</p>
            <Link href="/menu" className="inline-block bg-amber-400 text-gray-900 font-bold px-8 py-4 rounded-2xl hover:bg-amber-300 transition">
              Browse Menu →
            </Link>
          </motion.div>
        ) : (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Items list */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {items.map((item) => (
                  <motion.div
                    key={item._key}
                    layout initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20, height: 0 }}
                    className="bg-gray-900 border border-white/5 rounded-2xl p-4 flex gap-4 items-start"
                  >
                    {/* Image */}
                    <div className="relative w-20 h-20 rounded-xl overflow-hidden bg-gray-800 shrink-0">
                      {item.image ? (
                        <Image src={item.image} alt={item.name} fill className="object-cover" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-2xl">🍽️</div>
                      )}
                    </div>

                    {/* Details */}
                    <div className="flex-1 min-w-0">
                      <h3 className="text-white font-semibold truncate">{item.name}</h3>
                      {item.addons?.length > 0 && (
                        <p className="text-gray-500 text-xs mt-0.5">+ {item.addons.map((a) => a.name).join(', ')}</p>
                      )}
                      <p className="text-amber-400 text-sm font-semibold mt-1">Rs. {item.price + item.addonTotal} each</p>

                      <div className="flex items-center justify-between mt-3">
                        {/* Qty controls */}
                        <div className="flex items-center gap-2 bg-gray-800 rounded-xl p-1">
                          <button onClick={() => updateQty(item._key, item.quantity - 1)} className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-white transition rounded-lg hover:bg-gray-700">
                            <Minus size={13} />
                          </button>
                          <span className="text-white text-sm font-bold w-5 text-center">{item.quantity}</span>
                          <button onClick={() => updateQty(item._key, item.quantity + 1)} className="w-7 h-7 flex items-center justify-center text-gray-400 hover:text-white transition rounded-lg hover:bg-gray-700">
                            <Plus size={13} />
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          <span className="text-white font-bold">Rs. {(item.price + item.addonTotal) * item.quantity}</span>
                          <button onClick={() => removeItem(item._key)} className="text-gray-600 hover:text-red-400 transition">
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              <button onClick={clearCart} className="text-sm text-gray-600 hover:text-red-400 transition flex items-center gap-1 mt-2">
                <Trash2 size={13} /> Clear cart
              </button>
            </div>

            {/* Summary */}
            <div className="lg:col-span-1">
              <div className="bg-gray-900 border border-white/5 rounded-2xl p-6 sticky top-24">
                <h2 className="text-white font-bold text-xl mb-6">Order Summary</h2>
                <div className="space-y-3 text-sm mb-6">
                  <div className="flex justify-between text-gray-400">
                    <span>Subtotal</span>
                    <span>Rs. {subtotal}</span>
                  </div>
                  <div className="flex justify-between text-gray-400">
                    <span>Delivery fee</span>
                    <span>{deliveryFee === 0 ? <span className="text-green-400">Free</span> : `Rs. ${deliveryFee}`}</span>
                  </div>
                  {subtotal < 500 && subtotal > 0 && (
                    <p className="text-xs text-amber-400">Add Rs. {500 - subtotal} more for free delivery</p>
                  )}
                  <div className="border-t border-white/10 pt-3 flex justify-between text-white font-bold text-base">
                    <span>Total</span>
                    <span>Rs. {total}</span>
                  </div>
                </div>

                <Link href="/checkout">
                  <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                    className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-amber-400/20 transition-all">
                    Proceed to Checkout <ArrowRight size={16} />
                  </motion.button>
                </Link>

                <Link href="/menu" className="block text-center text-gray-500 hover:text-gray-300 text-sm mt-4 transition">
                  ← Add more items
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
