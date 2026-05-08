'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Menu, X, ChefHat } from 'lucide-react';
import { useCartStore, selectItemCount } from '@/lib/cartStore';

const links = [
  { href: '/home', label: 'Home' },
  { href: '/menu', label: 'Menu' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
  { href: '/my-orders', label: 'My Orders' },
  { href: '/order-tracking', label: 'Track Order' },
];

export default function PublicNavbar({ restaurantName }) {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const itemCount = useCartStore(selectItemCount);

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', fn);
    return () => window.removeEventListener('scroll', fn);
  }, []);

  return (
    <>
      <motion.nav
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? 'bg-gray-950/95 backdrop-blur-md shadow-2xl shadow-black/50'
            : 'bg-transparent'
        }`}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 md:h-20">
            {/* Logo */}
            <Link href="/home" className="flex items-center gap-2 group">
              <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform">
                <ChefHat size={18} className="text-white" />
              </div>
              <span className="text-white font-bold text-lg tracking-tight">
                {restaurantName || 'Restaurant'}
              </span>
            </Link>

            {/* Desktop links */}
            <div className="hidden md:flex items-center gap-8">
              {links.map((l) => (
                <Link
                  key={l.href}
                  href={l.href}
                  className={`text-sm font-medium transition-colors relative group ${
                    pathname === l.href
                      ? 'text-amber-400'
                      : 'text-gray-300 hover:text-white'
                  }`}
                >
                  {l.label}
                  <span className={`absolute -bottom-0.5 left-0 h-px bg-amber-400 transition-all ${pathname === l.href ? 'w-full' : 'w-0 group-hover:w-full'}`} />
                </Link>
              ))}
            </div>

            {/* Cart + mobile menu */}
            <div className="flex items-center gap-2">
              <Link href="/cart" className="relative p-2 rounded-xl hover:bg-white/10 transition group">
                <ShoppingCart size={20} className="text-gray-300 group-hover:text-white" />
                {itemCount > 0 && (
                  <motion.span
                    key={itemCount}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute -top-1 -right-1 w-5 h-5 bg-amber-400 text-gray-900 text-xs font-bold rounded-full flex items-center justify-center"
                  >
                    {itemCount}
                  </motion.span>
                )}
              </Link>
              <Link href="/login" className="hidden md:block text-sm text-gray-300 hover:text-white border border-white/20 px-4 py-1.5 rounded-lg hover:border-white/40 transition">
                Staff Login
              </Link>
              <button onClick={() => setOpen(true)} className="md:hidden p-2 text-gray-300 hover:text-white">
                <Menu size={22} />
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      {/* Mobile drawer */}
      <AnimatePresence>
        {open && (
          <>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setOpen(false)} className="fixed inset-0 bg-black/70 z-50" />
            <motion.div
              initial={{ x: '100%' }} animate={{ x: 0 }} exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed right-0 top-0 h-full w-72 bg-gray-950 z-50 p-6 shadow-2xl"
            >
              <div className="flex justify-between items-center mb-8">
                <span className="text-white font-bold text-lg">{restaurantName || 'Menu'}</span>
                <button onClick={() => setOpen(false)} className="text-gray-400 hover:text-white"><X size={22} /></button>
              </div>
              <nav className="flex flex-col gap-4">
                {links.map((l) => (
                  <Link key={l.href} href={l.href} onClick={() => setOpen(false)}
                    className={`text-lg font-medium py-2 border-b border-white/10 ${pathname === l.href ? 'text-amber-400' : 'text-gray-300'}`}>
                    {l.label}
                  </Link>
                ))}
                <Link href="/my-orders" onClick={() => setOpen(false)} className="text-lg font-medium py-2 border-b border-white/10 text-gray-300 block">
                  My Orders
                </Link>
                <Link href="/order-tracking" onClick={() => setOpen(false)} className="text-lg font-medium py-2 border-b border-white/10 text-gray-300 block">
                  Track Order
                </Link>
                <Link href="/cart" onClick={() => setOpen(false)} className="flex items-center gap-2 text-lg font-medium py-2 border-b border-white/10 text-gray-300">
                  Cart {itemCount > 0 && <span className="bg-amber-400 text-gray-900 text-xs font-bold px-2 py-0.5 rounded-full">{itemCount}</span>}
                </Link>
                <Link href="/login" onClick={() => setOpen(false)} className="mt-4 text-center py-3 border border-amber-400 text-amber-400 rounded-xl font-semibold">
                  Staff Login
                </Link>
              </nav>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
