'use client';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { ArrowLeft, Search, ShoppingBag } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="text-center max-w-md"
      >
        {/* Big 404 */}
        <div className="relative mb-6">
          <p className="text-[10rem] font-black text-white/5 leading-none select-none">404</p>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-6xl">🍽️</div>
          </div>
        </div>

        <h1 className="text-3xl font-black text-white mb-3">Page Not Found</h1>
        <p className="text-gray-400 mb-10 leading-relaxed">
          Looks like this dish isn&apos;t on the menu. The page you&apos;re looking for doesn&apos;t exist or has been moved.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/home" className="flex items-center justify-center gap-2 bg-amber-400 text-gray-900 font-bold px-6 py-3 rounded-xl hover:bg-amber-300 transition">
            <ArrowLeft size={16} /> Go Home
          </Link>
          <Link href="/menu" className="flex items-center justify-center gap-2 border border-white/20 text-white font-semibold px-6 py-3 rounded-xl hover:border-white/40 hover:bg-white/5 transition">
            <Search size={16} /> Browse Menu
          </Link>
          <Link href="/my-orders" className="flex items-center justify-center gap-2 border border-amber-400/30 text-amber-400 font-semibold px-6 py-3 rounded-xl hover:border-amber-400/50 transition">
            <ShoppingBag size={16} /> My Orders
          </Link>
        </div>
      </motion.div>
    </div>
  );
}
