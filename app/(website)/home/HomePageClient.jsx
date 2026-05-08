'use client';
import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { motion, useScroll, useTransform } from 'framer-motion';
import { Star, Clock, ArrowRight, Flame, Award, Leaf, MapPin, Phone, ChefHat, Utensils, Heart } from 'lucide-react';

const fadeUp = { hidden: { opacity: 0, y: 40 }, visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: 'easeOut' } } };
const fadeIn = { hidden: { opacity: 0 }, visible: { opacity: 1, transition: { duration: 0.8 } } };
const stagger = { visible: { transition: { staggerChildren: 0.12 } } };

function Divider() {
  return (
    <div className="flex items-center justify-center gap-4 my-2">
      <div className="h-px w-16 bg-gradient-to-r from-transparent to-amber-400/60" />
      <Utensils size={16} className="text-amber-400 rotate-45" />
      <div className="h-px w-16 bg-gradient-to-l from-transparent to-amber-400/60" />
    </div>
  );
}

function SectionLabel({ children }) {
  return (
    <div className="flex flex-col items-center gap-1 mb-4">
      <p className="text-amber-400 text-xs font-bold uppercase tracking-[0.25em]">{children}</p>
      <Divider />
    </div>
  );
}

function MenuCard({ item }) {
  const price = item.discountedPrice || item.price;
  const validImg = item.images?.[0] && (
    item.images[0].startsWith('/') ||
    item.images[0].startsWith('http://') ||
    item.images[0].startsWith('https://')
  );

  return (
    <motion.div
      variants={fadeUp}
      whileHover={{ y: -8 }}
      className="group relative bg-[#111] rounded-3xl overflow-hidden border border-white/5 hover:border-amber-400/40 shadow-xl hover:shadow-amber-400/10 transition-all duration-500"
    >
      <div className="relative h-52 bg-gray-900 overflow-hidden">
        {validImg ? (
          <Image src={item.images[0]} alt={item.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" unoptimized className="object-cover group-hover:scale-110 transition-transform duration-700" />
        ) : (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-gray-900 to-gray-800">
            <span className="text-7xl mb-2">🍽️</span>
          </div>
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#111] via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {item.isFeatured && (
            <span className="bg-amber-400 text-gray-900 text-[10px] font-black px-2.5 py-1 rounded-full flex items-center gap-1">
              <Star size={10} fill="currentColor" /> Chef's Pick
            </span>
          )}
          {item.discountedPrice && (
            <span className="bg-red-500 text-white text-[10px] font-black px-2.5 py-1 rounded-full">
              {Math.round(((item.price - item.discountedPrice) / item.price) * 100)}% OFF
            </span>
          )}
        </div>
      </div>

      <div className="p-5">
        <div className="text-[11px] text-amber-400/80 font-semibold tracking-wider uppercase mb-1">
          {item.category?.icon} {item.category?.name}
        </div>
        <Link href={`/menu/${item._id}`}>
          <h3 className="text-white font-bold text-base leading-snug mb-2 hover:text-amber-400 transition line-clamp-1">{item.name}</h3>
        </Link>
        <p className="text-gray-500 text-sm line-clamp-2 mb-4 leading-relaxed">{item.description}</p>

        <div className="flex items-center justify-between border-t border-white/5 pt-3">
          <div>
            <span className="text-amber-400 font-black text-xl">Rs. {price}</span>
            {item.discountedPrice && (
              <span className="text-gray-600 text-xs line-through ml-2">Rs. {item.price}</span>
            )}
          </div>
          <Link href={`/menu/${item._id}`}>
            <motion.span
              whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
              className="inline-flex items-center gap-1 bg-amber-400/10 hover:bg-amber-400 text-amber-400 hover:text-gray-900 text-xs font-bold px-3 py-1.5 rounded-xl transition-all duration-300 border border-amber-400/30 hover:border-amber-400 cursor-pointer"
            >
              Order <ArrowRight size={12} />
            </motion.span>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}

function TestimonialCard({ name, role, text, rating, emoji }) {
  return (
    <motion.div
      variants={fadeUp}
      className="bg-[#111] border border-white/5 hover:border-amber-400/20 rounded-3xl p-6 flex flex-col gap-4 transition-all shadow-sm"
    >
      <div className="flex gap-0.5">
        {Array.from({ length: rating }).map((_, i) => (
          <Star key={i} size={14} className="text-amber-400 fill-amber-400" />
        ))}
      </div>
      <p className="text-gray-300 text-sm leading-relaxed italic">"{text}"</p>
      <div className="flex items-center gap-3 mt-auto">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-amber-400 to-orange-500 flex items-center justify-center text-lg font-black text-gray-900">
          {emoji}
        </div>
        <div>
          <div className="text-white font-semibold text-sm">{name}</div>
          <div className="text-gray-500 text-xs">{role}</div>
        </div>
      </div>
    </motion.div>
  );
}

const TICKER_ITEMS = [
  '🍛 Butter Chicken', '🍜 Thukpa Special', '🥘 Dal Makhani', '🍱 Chef\'s Thali',
  '🫕 Mutton Curry', '🧆 Veg Platter', '🍢 Momos Special', '🥗 Fresh Salads',
  '🍰 Dessert of the Day', '🥤 Fresh Lassi',
];

function Ticker() {
  return (
    <div className="relative overflow-hidden py-3 bg-amber-400 border-y border-amber-500">
      <motion.div
        animate={{ x: ['0%', '-50%'] }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        className="flex whitespace-nowrap"
      >
        {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
          <span key={i} className="text-gray-900 font-bold text-sm px-8 flex items-center gap-2">
            {item}
            <span className="text-gray-900/40">✦</span>
          </span>
        ))}
      </motion.div>
    </div>
  );
}

export default function HomePageClient({ siteData, featuredItems }) {
  const heroRef = useRef(null);
  const statsRef = useRef(null);
  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [0, 500], [1, 0]);
  const heroY = useTransform(scrollY, [0, 500], [0, 120]);

  const content = siteData?.content || {};
  const hero = content.hero || {};
  const restaurantName = siteData?.restaurant?.restaurantName || 'Restaurant';

  useEffect(() => {
    let gsapCtx;
    (async () => {
      const { gsap } = await import('gsap');
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsap.registerPlugin(ScrollTrigger);
      gsapCtx = gsap.context(() => {
        if (statsRef.current) {
          gsap.fromTo(
            statsRef.current.querySelectorAll('.stat-item'),
            { opacity: 0, y: 50 },
            { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: statsRef.current, start: 'top 80%' } }
          );
        }
      });
    })();
    return () => gsapCtx?.revert();
  }, []);

  return (
    <div className="bg-[#0a0a0a]">

      {/* HERO */}
      <section ref={heroRef} className="relative min-h-screen flex items-center overflow-hidden bg-[#0a0a0a]">
        <div className="absolute inset-0 bg-[#06040200]" style={{ background: 'linear-gradient(135deg,#0c0700 0%,#100800 40%,#0e0500 100%)' }} />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_65%_85%_at_72%_48%,_rgba(180,83,9,0.45)_0%,_rgba(120,53,15,0.15)_45%,_transparent_70%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_30%_40%_at_68%_50%,_rgba(234,88,12,0.22)_0%,_transparent_65%)]" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_50%_60%_at_0%_50%,_rgba(251,191,36,0.07)_0%,_transparent_55%)]" />
        <div className="absolute top-0 left-0 right-0 h-48 bg-gradient-to-b from-black/60 to-transparent" />
        <div className="absolute bottom-0 left-0 right-0 h-52 bg-gradient-to-t from-[#0a0a0a] to-transparent" />
        <div className="absolute inset-0 opacity-[0.03]" style={{ backgroundImage: 'radial-gradient(circle, #f59e0b 1px, transparent 1px)', backgroundSize: '32px 32px' }} />
        {[
          { top: '18%', left: '12%', size: 3, delay: 0 },
          { top: '72%', left: '7%', size: 2, delay: 1.2 },
          { top: '35%', left: '28%', size: 2, delay: 2.5 },
          { top: '85%', left: '38%', size: 3, delay: 0.7 },
          { top: '10%', left: '55%', size: 2, delay: 1.8 },
          { top: '60%', left: '85%', size: 3, delay: 0.4 },
          { top: '22%', left: '90%', size: 2, delay: 3.1 },
        ].map((s, i) => (
          <motion.div
            key={i}
            animate={{ opacity: [0, 1, 0], scale: [0.5, 1.4, 0.5] }}
            transition={{ duration: 3 + i * 0.4, repeat: Infinity, delay: s.delay, ease: 'easeInOut' }}
            style={{ top: s.top, left: s.left, width: s.size, height: s.size }}
            className="absolute rounded-full bg-amber-400"
          />
        ))}

        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-20">
          <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 items-center min-h-[calc(100vh-96px)]">

            <motion.div style={{ opacity: heroOpacity, y: heroY }}>
              <motion.div
                initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
                className="inline-flex items-center gap-2.5 bg-amber-400/10 border border-amber-400/25 text-amber-400 text-sm font-semibold px-4 py-2 rounded-full mb-7 backdrop-blur-sm"
              >
                <span className="relative flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-60" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-amber-400" />
                </span>
                Now Open &nbsp;·&nbsp; {restaurantName}
              </motion.div>

              <div className="mb-6 overflow-hidden">
                <motion.div
                  initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.75, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="text-[3.6rem] sm:text-[4.5rem] lg:text-[5.2rem] font-black leading-[1.0] tracking-tight">
                    {hero.headline ? (
                      <span className="text-white">{hero.headline}</span>
                    ) : (
                      <>
                        <span className="block text-white">Food That</span>
                        <span className="block relative">
                          <span className="bg-gradient-to-r from-amber-300 via-orange-400 to-red-400 bg-clip-text text-transparent drop-shadow-[0_0_30px_rgba(251,191,36,0.4)]">
                            Warms the
                          </span>
                        </span>
                        <span className="block text-white/90">Soul&nbsp;
                          <span className="text-amber-400">✦</span>
                        </span>
                      </>
                    )}
                  </h1>
                </motion.div>
              </div>

              <motion.div
                initial={{ opacity: 0, scaleX: 0 }} animate={{ opacity: 1, scaleX: 1 }}
                transition={{ duration: 0.7, delay: 0.32, ease: 'easeOut' }}
                className="flex items-center gap-3 mb-5 origin-left"
              >
                <div className="h-[2px] w-14 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full" />
                <Utensils size={14} className="text-amber-400" />
                <div className="h-[2px] w-6 bg-amber-400/30 rounded-full" />
              </motion.div>

              <motion.p
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.7, delay: 0.35, ease: 'easeOut' }}
                className="text-gray-400 text-lg max-w-[420px] leading-[1.75] mb-9"
              >
                {hero.subheadline || 'Fresh ingredients, traditional recipes, and a passion for great food — served with love, every single day.'}
              </motion.p>

              <motion.div
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.46, ease: 'easeOut' }}
                className="flex flex-wrap gap-3 mb-10"
              >
                <Link href="/menu">
                  <motion.button
                    whileHover={{ scale: 1.05, boxShadow: '0 0 50px rgba(251,191,36,0.45)' }}
                    whileTap={{ scale: 0.96 }}
                    className="group relative overflow-hidden flex items-center gap-2 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 text-gray-900 font-black px-8 py-4 rounded-2xl text-base shadow-2xl shadow-amber-900/50 transition-all"
                  >
                    <span className="absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-700 bg-gradient-to-r from-transparent via-white/25 to-transparent skew-x-12 pointer-events-none" />
                    <Flame size={17} />
                    {hero.cta || 'Order Now'}
                    <ArrowRight size={15} className="group-hover:translate-x-1.5 transition-transform duration-200" />
                  </motion.button>
                </Link>
                <Link href="/menu">
                  <motion.button
                    whileHover={{ scale: 1.03, borderColor: 'rgba(251,191,36,0.5)', backgroundColor: 'rgba(255,255,255,0.05)' }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 border border-white/15 text-white font-semibold px-6 py-4 rounded-2xl text-sm transition-all backdrop-blur-sm"
                  >
                    <Utensils size={15} /> Browse Menu
                  </motion.button>
                </Link>
                <Link href="/order-tracking">
                  <motion.button
                    whileHover={{ scale: 1.03, borderColor: 'rgba(251,191,36,0.55)' }}
                    whileTap={{ scale: 0.97 }}
                    className="flex items-center gap-2 border border-amber-400/25 text-amber-400 font-semibold px-6 py-4 rounded-2xl text-sm transition-all"
                  >
                    <Clock size={15} /> Track Order
                  </motion.button>
                </Link>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.62, duration: 0.7 }}
                className="flex flex-wrap items-center gap-6 pt-6 border-t border-white/[0.07]"
              >
                {[
                  { value: '4.9', unit: '★', label: 'Guest Rating' },
                  { value: '30', unit: 'min', label: 'Avg Delivery' },
                  { value: '100', unit: '+', label: 'Menu Items' },
                  { value: 'Rs.500', unit: '+', label: 'Free Delivery' },
                ].map((s, i) => (
                  <div key={s.label} className={`flex flex-col ${i !== 0 ? 'pl-6 border-l border-white/10' : ''}`}>
                    <span className="text-white font-black text-xl leading-none">
                      {s.value}<span className="text-amber-400 text-base">{s.unit}</span>
                    </span>
                    <span className="text-gray-600 text-[11px] mt-1 font-medium">{s.label}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* RIGHT — food visual */}
            <div className="relative hidden lg:flex items-center justify-center h-[640px]">
              <div className="absolute w-96 h-96 bg-amber-700/25 rounded-full blur-[80px]" />
              <div className="absolute w-56 h-56 bg-orange-600/25 rounded-full blur-[40px]" />

              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}
                className="absolute w-[530px] h-[530px] rounded-full"
                style={{ border: '1px solid rgba(251,191,36,0.05)' }}
              >
                {[0, 90, 180, 270].map((deg) => (
                  <div key={deg} className="absolute w-1.5 h-1.5 rounded-full bg-amber-400/30"
                    style={{ top: '50%', left: '50%', transform: `rotate(${deg}deg) translateX(265px) translate(-50%,-50%)` }} />
                ))}
              </motion.div>

              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
                className="absolute w-[420px] h-[420px] rounded-full border border-amber-400/12"
              >
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-amber-400 rounded-full shadow-[0_0_8px_rgba(251,191,36,0.8)]" />
                <div className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 w-2 h-2 bg-orange-400 rounded-full shadow-[0_0_6px_rgba(249,115,22,0.6)]" />
                <div className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-1/2 w-1.5 h-1.5 bg-amber-300 rounded-full" />
              </motion.div>

              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 44, repeat: Infinity, ease: 'linear' }}
                className="absolute w-[310px] h-[310px] rounded-full"
                style={{ border: '1px dashed rgba(251,191,36,0.15)' }}
              />

              <motion.div
                initial={{ opacity: 0, scale: 0.3, rotate: -20 }}
                animate={{ opacity: 1, scale: 1, rotate: 0 }}
                transition={{ duration: 1.0, delay: 0.3, type: 'spring', damping: 12, stiffness: 90 }}
                className="relative z-10"
              >
                <div className="absolute -inset-4 rounded-full bg-amber-600/15 blur-2xl" />
                <div className="absolute -inset-1 rounded-full shadow-[0_0_70px_18px_rgba(180,83,9,0.35)]" />
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
                  className="w-60 h-60 rounded-full bg-gradient-to-br from-gray-700 via-gray-800 to-[#0e0a04] border-[3px] border-amber-400/50 absolute inset-0"
                  style={{ boxShadow: 'inset 0 0 40px rgba(0,0,0,0.6), 0 0 0 1px rgba(251,191,36,0.1)' }}
                />
                <div className="w-60 h-60 rounded-full flex items-center justify-center relative overflow-hidden">
                  <div className="absolute inset-0 rounded-full bg-gradient-to-br from-gray-800/60 via-gray-900 to-[#0e0a04]" />
                  <div className="absolute inset-4 rounded-full border border-amber-400/20" />
                  <div className="absolute inset-8 rounded-full border border-amber-400/10" />
                  <div className="absolute inset-12 rounded-full border border-amber-400/06" />
                  <div className="absolute top-6 left-10 w-16 h-7 bg-white/[0.06] rounded-full blur-lg rotate-[25deg]" />
                  <div className="absolute bottom-8 right-8 w-10 h-5 bg-white/[0.03] rounded-full blur-md" />
                  <motion.span
                    animate={{ y: [0, -6, 0], rotate: [0, 3, 0, -2, 0] }}
                    transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                    className="text-[6rem] relative z-10 select-none drop-shadow-2xl"
                  >
                    🍛
                  </motion.span>
                </div>
                {[{ xl: -16, delay: 0, h: 40 }, { xl: 2, delay: 1.1, h: 52 }, { xl: 20, delay: 2.0, h: 36 }].map((p, i) => (
                  <motion.div
                    key={i}
                    animate={{ y: [0, -50, -90], opacity: [0, 0.45, 0], scaleX: [1, 1.4, 0.6] }}
                    transition={{ duration: 3.2, repeat: Infinity, delay: p.delay, ease: 'easeOut' }}
                    className="absolute -top-5 left-1/2 w-3 rounded-full blur-[4px] bg-gradient-to-t from-white/25 to-transparent"
                    style={{ marginLeft: p.xl, height: p.h }}
                  />
                ))}
              </motion.div>

              {[
                { emoji: '🍜', label: 'Thukpa', angle: -60, r: 198, price: '180' },
                { emoji: '🥘', label: 'Dal Makhani', angle: 34, r: 200, price: '220' },
                { emoji: '🍱', label: "Chef's Thali", angle: 148, r: 195, price: '350' },
                { emoji: '🧆', label: 'Momos', angle: 238, r: 200, price: '150' },
              ].map(({ emoji, label, angle, r, price }, idx) => {
                const rad = (angle * Math.PI) / 180;
                const x = Math.cos(rad) * r;
                const y = Math.sin(rad) * r;
                return (
                  <motion.div
                    key={label}
                    initial={{ opacity: 0, scale: 0, rotate: -30 }}
                    animate={{ opacity: 1, scale: 1, rotate: 0 }}
                    transition={{ duration: 0.7, delay: 0.65 + idx * 0.18, type: 'spring', damping: 11, stiffness: 120 }}
                    style={{ position: 'absolute', left: '50%', top: '50%', x: x - 44, y: y - 44 }}
                    whileHover={{ scale: 1.22, zIndex: 30 }}
                  >
                    <motion.div
                      animate={{ y: [0, idx % 2 === 0 ? -11 : -8, 0] }}
                      transition={{ duration: 3.8 + idx * 0.7, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.6 }}
                      className="group w-[88px] h-[88px] rounded-[20px] bg-gradient-to-br from-gray-800/95 to-gray-900/95 border border-amber-400/25 hover:border-amber-400/60 shadow-[0_8px_32px_rgba(0,0,0,0.5)] flex flex-col items-center justify-center gap-1 cursor-default backdrop-blur-sm transition-all duration-300 hover:shadow-amber-900/50 hover:shadow-xl"
                    >
                      <motion.span
                        animate={{ rotate: [0, 6, 0, -4, 0] }}
                        transition={{ duration: 5 + idx, repeat: Infinity, ease: 'easeInOut', delay: idx * 0.8 }}
                        className="text-[2rem] drop-shadow-md"
                      >
                        {emoji}
                      </motion.span>
                      <span className="text-gray-400 text-[9px] font-semibold leading-none text-center px-1 group-hover:text-amber-400 transition-colors">{label}</span>
                      <span className="text-amber-400/80 text-[9px] font-bold">Rs.{price}</span>
                    </motion.div>
                  </motion.div>
                );
              })}

              {/* Chef's Pick card */}
              <motion.div
                initial={{ opacity: 0, x: 30, y: -10 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ delay: 1.4, duration: 0.7, ease: 'easeOut' }}
              >
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                  className="absolute top-12 right-4 bg-gray-900/90 border border-amber-400/30 backdrop-blur-xl rounded-2xl px-4 py-3 flex items-center gap-3 shadow-2xl"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400/20 to-orange-500/10 border border-amber-400/25 flex items-center justify-center text-2xl">
                    👨‍🍳
                  </div>
                  <div>
                    <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-wide">Chef&apos;s Pick</p>
                    <p className="text-white text-xs font-bold mt-0.5">Butter Chicken Thali</p>
                    <p className="text-amber-400 text-[10px] font-bold">Rs. 350 only</p>
                  </div>
                </motion.div>
              </motion.div>

              {/* Free delivery card */}
              <motion.div
                initial={{ opacity: 0, x: -30, y: 10 }}
                animate={{ opacity: 1, x: 0, y: 0 }}
                transition={{ delay: 1.6, duration: 0.7, ease: 'easeOut' }}
              >
                <motion.div
                  animate={{ y: [0, -6, 0] }}
                  transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
                  className="absolute bottom-20 left-4 bg-gray-900/90 border border-green-500/30 backdrop-blur-xl rounded-2xl px-4 py-3 flex items-center gap-3 shadow-2xl"
                >
                  <div className="w-10 h-10 rounded-xl bg-green-500/10 border border-green-500/20 flex items-center justify-center text-xl">
                    🛵
                  </div>
                  <div>
                    <p className="text-gray-400 text-[10px] font-semibold uppercase tracking-wide">Delivery</p>
                    <p className="text-white text-xs font-bold mt-0.5">Free above Rs. 500</p>
                    <p className="text-green-400 text-[10px] font-bold">Est. 30 min</p>
                  </div>
                </motion.div>
              </motion.div>

              {/* Rating pill */}
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.85, duration: 0.55, type: 'spring', damping: 10 }}
              >
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: 'easeInOut', delay: 0.8 }}
                  className="absolute top-[44%] -right-3 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 rounded-2xl px-3.5 py-2.5 flex items-center gap-1.5 shadow-xl shadow-amber-900/60"
                >
                  <Star size={13} fill="currentColor" />
                  <div>
                    <p className="text-xs font-black leading-none">4.9</p>
                    <p className="text-[9px] font-bold opacity-80 leading-none mt-0.5">Rating</p>
                  </div>
                </motion.div>
              </motion.div>

              {/* New Season badge */}
              <motion.div
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 2.1, duration: 0.5, type: 'spring' }}
              >
                <motion.div
                  animate={{ y: [0, -5, 0] }}
                  transition={{ duration: 4.2, repeat: Infinity, ease: 'easeInOut', delay: 2 }}
                  className="absolute top-[15%] left-[14%] bg-red-500/90 border border-red-400/40 backdrop-blur-sm text-white rounded-xl px-3 py-1.5 text-[10px] font-black shadow-lg flex items-center gap-1.5"
                >
                  <Flame size={11} /> New Season Menu
                </motion.div>
              </motion.div>
            </div>
          </div>
        </div>

        <motion.div
          animate={{ y: [0, 8, 0] }} transition={{ repeat: Infinity, duration: 2.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-[10px] uppercase tracking-[0.2em] text-gray-700">Scroll</span>
          <div className="w-5 h-9 border border-gray-700/80 rounded-full flex justify-center pt-1.5">
            <motion.div
              animate={{ y: [0, 10, 0], opacity: [1, 0, 1] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-1 h-2 bg-amber-400 rounded-full"
            />
          </div>
        </motion.div>
      </section>

      {/* TICKER */}
      <Ticker />

      {/* STATS */}
      <section ref={statsRef} className="py-16 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-amber-950/20 via-orange-950/10 to-amber-950/20" />
        <div className="relative max-w-5xl mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-0 divide-x divide-white/5">
            {[
              { icon: '⭐', value: '4.9', label: 'Guest Rating', sub: 'Out of 5.0' },
              { icon: '🏆', value: '5+', label: 'Years Open', sub: 'Serving Since 2019' },
              { icon: '🥬', value: '100%', label: 'Fresh Daily', sub: 'Farm to Table' },
              { icon: '🛵', value: '30 min', label: 'Avg Delivery', sub: 'Hot & Fresh' },
            ].map((s) => (
              <div key={s.label} className="stat-item flex flex-col items-center gap-1 py-8 px-4 text-center">
                <span className="text-3xl mb-2">{s.icon}</span>
                <div className="text-3xl font-black text-white">{s.value}</div>
                <div className="text-amber-400 font-semibold text-sm">{s.label}</div>
                <div className="text-gray-600 text-xs">{s.sub}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURED DISHES */}
      {featuredItems?.length > 0 && (
        <section className="py-24 px-4">
          <div className="max-w-7xl mx-auto">
            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}
              className="text-center mb-14"
            >
              <motion.div variants={fadeIn}><SectionLabel>Must Try</SectionLabel></motion.div>
              <motion.h2 variants={fadeUp} className="text-4xl md:text-6xl font-black text-white leading-tight">
                Featured <span className="bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">Dishes</span>
              </motion.h2>
              <motion.p variants={fadeUp} className="text-gray-500 mt-4 text-lg max-w-xl mx-auto">
                Handpicked by our chefs, loved by our guests
              </motion.p>
            </motion.div>

            <motion.div
              initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} variants={stagger}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {featuredItems.map((item) => <MenuCard key={item._id} item={item} />)}
            </motion.div>

            <div className="text-center mt-14">
              <Link href="/menu">
                <motion.button
                  whileHover={{ scale: 1.05, boxShadow: '0 0 30px rgba(251,191,36,0.25)' }}
                  whileTap={{ scale: 0.97 }}
                  className="inline-flex items-center gap-2 bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-black px-10 py-4 rounded-2xl text-base shadow-xl transition-all"
                >
                  View Full Menu <ArrowRight size={16} />
                </motion.button>
              </Link>
            </div>
          </div>
        </section>
      )}

      {/* EXPERIENCE BANNER */}
      <section className="py-20 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-950/40 via-[#0a0a0a] to-orange-950/30" />
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none overflow-hidden">
          <span className="text-[18vw] font-black text-white/[0.02] whitespace-nowrap">RESTAURANT</span>
        </div>

        <div className="relative max-w-6xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
              <motion.div variants={fadeIn}><SectionLabel>The Experience</SectionLabel></motion.div>
              <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white leading-tight mb-6">
                More Than Just a <span className="text-amber-400">Meal</span>
              </motion.h2>
              <motion.p variants={fadeUp} className="text-gray-400 text-lg leading-relaxed mb-8">
                Every dish tells a story. From our kitchen to your table, we craft experiences rooted in tradition, elevated by passion, and shared with heart.
              </motion.p>
              <motion.div variants={stagger} className="space-y-4">
                {[
                  { icon: <ChefHat size={18} />, title: 'Master Chefs', desc: 'Over 15 years of combined culinary excellence' },
                  { icon: <Leaf size={18} />, title: 'Locally Sourced', desc: 'Partnered with farms within 50km of Kathmandu' },
                  { icon: <Heart size={18} />, title: 'Made with Love', desc: 'Every recipe perfected through generations' },
                ].map((pt) => (
                  <motion.div key={pt.title} variants={fadeUp} className="flex items-start gap-4 group">
                    <div className="flex-shrink-0 w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 group-hover:bg-amber-400 group-hover:text-gray-900 transition-all">
                      {pt.icon}
                    </div>
                    <div>
                      <div className="text-white font-semibold">{pt.title}</div>
                      <div className="text-gray-500 text-sm">{pt.desc}</div>
                    </div>
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>

            <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-2 gap-4">
              {[
                { emoji: '🥬', label: 'Fresh Veggies', color: 'from-green-900/40 to-green-950/20', border: 'border-green-500/10' },
                { emoji: '🍖', label: 'Prime Meats', color: 'from-red-900/40 to-red-950/20', border: 'border-red-500/10' },
                { emoji: '🧑‍🍳', label: 'Expert Chefs', color: 'from-amber-900/40 to-amber-950/20', border: 'border-amber-500/10' },
                { emoji: '🚴', label: 'Fast Delivery', color: 'from-blue-900/40 to-blue-950/20', border: 'border-blue-500/10' },
              ].map((box) => (
                <motion.div
                  key={box.label} variants={fadeUp}
                  whileHover={{ scale: 1.04 }}
                  className={`bg-gradient-to-br ${box.color} border ${box.border} rounded-2xl p-6 flex flex-col items-center justify-center gap-3 text-center cursor-default`}
                >
                  <span className="text-5xl">{box.emoji}</span>
                  <span className="text-white font-semibold text-sm">{box.label}</span>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-24 px-4 bg-[#0d0d0d] border-y border-white/5">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.div variants={fadeIn}><SectionLabel>Our Promise</SectionLabel></motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white">Why Guests Love Us</motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { emoji: '🥬', title: 'Farm-Fresh Daily', desc: 'We source ingredients from local farms every morning — no compromise on freshness.', accent: 'from-green-500/10 to-transparent', border: 'hover:border-green-500/30' },
              { emoji: '👨‍🍳', title: 'Passionate Chefs', desc: 'Our culinary team brings decades of experience and a genuine love for cooking.', accent: 'from-amber-500/10 to-transparent', border: 'hover:border-amber-400/30' },
              { emoji: '⚡', title: '30-Min Delivery', desc: 'We guarantee hot, fresh food at your doorstep within 30 minutes — every time.', accent: 'from-orange-500/10 to-transparent', border: 'hover:border-orange-500/30' },
            ].map((f) => (
              <motion.div
                key={f.title} variants={fadeUp}
                whileHover={{ y: -6 }}
                className={`relative overflow-hidden text-center p-8 rounded-3xl bg-[#111] border border-white/5 ${f.border} transition-all duration-500 group shadow-sm`}
              >
                <div className={`absolute inset-0 bg-gradient-to-b ${f.accent} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                <div className="relative">
                  <div className="text-6xl mb-5 inline-block group-hover:scale-110 transition-transform duration-300">{f.emoji}</div>
                  <h3 className="text-white font-bold text-xl mb-3">{f.title}</h3>
                  <p className="text-gray-500 leading-relaxed">{f.desc}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="text-center mb-14">
            <motion.div variants={fadeIn}><SectionLabel>Guest Reviews</SectionLabel></motion.div>
            <motion.h2 variants={fadeUp} className="text-4xl md:text-5xl font-black text-white">
              What People <span className="text-amber-400">Say</span>
            </motion.h2>
          </motion.div>
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: 'Priya S.', role: 'Food Blogger', text: 'Absolutely the best dal makhani I\'ve had in Kathmandu. The flavours take you straight to a home kitchen — rich, buttery, and perfectly spiced.', rating: 5, emoji: 'P' },
              { name: 'Rajan T.', role: 'Regular Customer', text: 'I order here at least twice a week. The delivery is always on time and the food arrives hot. The momos are simply unmatched!', rating: 5, emoji: 'R' },
              { name: 'Anisha K.', role: 'Office Manager', text: 'We ordered for a team lunch of 15 people and everything was perfect. Great variety, fresh ingredients, and fantastic presentation.', rating: 5, emoji: 'A' },
            ].map((t) => <TestimonialCard key={t.name} {...t} />)}
          </motion.div>
        </div>
      </section>

      {/* HOURS & LOCATION */}
      <section className="py-16 px-4 bg-[#0d0d0d] border-y border-white/5">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-10 items-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeIn}><SectionLabel>Visit Us</SectionLabel></motion.div>
            <motion.h2 variants={fadeUp} className="text-3xl font-black text-white mb-6">Opening Hours</motion.h2>
            <motion.div variants={fadeUp} className="space-y-3">
              {[
                { day: 'Monday – Friday', hours: '10:00 AM – 10:00 PM' },
                { day: 'Saturday – Sunday', hours: '9:00 AM – 11:00 PM' },
                { day: 'Public Holidays', hours: '11:00 AM – 9:00 PM' },
              ].map((h) => (
                <div key={h.day} className="flex justify-between items-center py-3 border-b border-white/5">
                  <span className="text-gray-400">{h.day}</span>
                  <span className="text-amber-400 font-semibold text-sm">{h.hours}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger} className="space-y-5">
            <motion.div variants={fadeIn}><SectionLabel>Contact</SectionLabel></motion.div>
            <motion.h2 variants={fadeUp} className="text-3xl font-black text-white mb-4">Find Us</motion.h2>
            {[
              { icon: <MapPin size={18} />, label: 'Address', value: 'Thamel, Kathmandu, Nepal' },
              { icon: <Phone size={18} />, label: 'Phone', value: '+977 01-XXXXXXX' },
              { icon: <Clock size={18} />, label: 'Delivery Radius', value: 'Up to 10 km' },
            ].map((c) => (
              <motion.div key={c.label} variants={fadeUp} className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 flex-shrink-0">
                  {c.icon}
                </div>
                <div>
                  <div className="text-gray-500 text-xs uppercase tracking-wider">{c.label}</div>
                  <div className="text-white font-semibold">{c.value}</div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-32 px-4 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-amber-950/50 via-[#0a0a0a] to-orange-950/40" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_80%_60%_at_50%_50%,_rgba(251,191,36,0.08)_0%,_transparent_100%)]" />
        <div className="absolute inset-0 overflow-hidden pointer-events-none select-none">
          <span className="absolute -bottom-8 -left-6 text-[18rem] opacity-[0.02] rotate-12">🍽️</span>
          <span className="absolute -top-8 -right-6 text-[14rem] opacity-[0.02] -rotate-12">🍴</span>
        </div>

        <div className="relative max-w-3xl mx-auto text-center">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true }} variants={stagger}>
            <motion.div variants={fadeIn}><SectionLabel>Hungry?</SectionLabel></motion.div>
            <motion.h2 variants={fadeUp} className="text-5xl md:text-7xl font-black text-white leading-tight mb-6">
              Taste the
              <span className="block bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                Difference
              </span>
            </motion.h2>
            <motion.p variants={fadeUp} className="text-gray-400 text-lg mb-12 max-w-lg mx-auto leading-relaxed">
              Browse our full menu and get your favourite dishes delivered fresh to your door.
            </motion.p>
            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/menu">
                <motion.button
                  whileHover={{ scale: 1.06, boxShadow: '0 0 60px rgba(251,191,36,0.35)' }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-3 bg-gradient-to-r from-amber-400 via-orange-400 to-amber-500 text-gray-900 font-black text-lg px-12 py-5 rounded-2xl shadow-2xl transition-all"
                >
                  <Flame size={22} /> Order Now
                </motion.button>
              </Link>
              <Link href="/contact">
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 border border-white/20 text-white font-semibold text-lg px-8 py-5 rounded-2xl hover:border-amber-400/40 hover:bg-white/5 transition-all"
                >
                  <Phone size={18} /> Reserve a Table
                </motion.button>
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>
    </div>
  );
}
