'use client';
import { useState, useEffect, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, ShoppingCart, X } from 'lucide-react';
import { publicApi } from '@/lib/publicApi';
import { useCartStore } from '@/lib/cartStore';

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } };

function SkeletonCard() {
  return (
    <div className="bg-gray-900 rounded-2xl overflow-hidden border border-white/5 animate-pulse">
      <div className="h-48 bg-gray-800" />
      <div className="p-4 space-y-3">
        <div className="h-3 bg-gray-800 rounded w-1/3" />
        <div className="h-4 bg-gray-800 rounded w-3/4" />
        <div className="h-3 bg-gray-800 rounded w-full" />
        <div className="h-3 bg-gray-800 rounded w-2/3" />
        <div className="h-8 bg-gray-800 rounded-xl" />
      </div>
    </div>
  );
}

function MenuItemCard({ item, onAddToCart }) {
  const price = item.discountedPrice || item.price;

  return (
    <motion.div
      layout variants={fadeUp} initial="hidden" animate="visible"
      whileHover={{ y: -4 }}
      className="bg-gray-900 rounded-2xl overflow-hidden border border-white/5 hover:border-amber-400/30 transition-all flex flex-col group shadow-sm"
    >
      <Link href={`/menu/${item._id}`} className="relative h-48 bg-gray-800 block overflow-hidden">
        {item.images?.[0] && (item.images[0].startsWith('/') || item.images[0].startsWith('http://') || item.images[0].startsWith('https://')) ? (
          <Image src={item.images[0]} alt={item.name} fill sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" unoptimized className="object-cover group-hover:scale-105 transition-transform duration-500" />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-800 text-5xl">🍽️</div>
        )}
        {item.discountedPrice && (
          <span className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            {Math.round(((item.price - item.discountedPrice) / item.price) * 100)}% OFF
          </span>
        )}
        {item.tags?.includes('bestseller') && (
          <span className="absolute top-3 right-3 bg-amber-400 text-gray-900 text-xs font-bold px-2 py-0.5 rounded-full">🔥 Best</span>
        )}
      </Link>

      <div className="p-4 flex flex-col flex-1">
        <div className="text-xs text-amber-400 mb-1">{item.category?.icon} {item.category?.name}</div>
        <Link href={`/menu/${item._id}`}>
          <h3 className="text-white font-semibold mb-1 hover:text-amber-400 transition line-clamp-1">{item.name}</h3>
        </Link>
        <p className="text-gray-400 text-sm line-clamp-2 flex-1 mb-3">{item.description}</p>

        <div className="flex items-center justify-between">
          <div>
            <span className="text-amber-400 font-bold text-lg">Rs. {price}</span>
            {item.discountedPrice && <span className="text-gray-500 text-sm line-through ml-2">Rs. {item.price}</span>}
          </div>
          <motion.button
            whileHover={{ scale: 1.08 }} whileTap={{ scale: 0.95 }}
            onClick={() => onAddToCart(item)}
            className="bg-amber-400 text-gray-900 font-bold text-sm px-3 py-2 rounded-xl hover:bg-amber-300 transition flex items-center gap-1"
          >
            <ShoppingCart size={14} /> Add
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
}

export default function MenuPage() {
  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const addItem = useCartStore((s) => s.addItem);
  const cartCount = useCartStore((s) => s.items.reduce((sum, i) => sum + i.quantity, 0));
  const [addedId, setAddedId] = useState(null);
  const [activeTag, setActiveTag] = useState('all');

  const TAG_FILTERS = [
    { key: 'all', label: 'All' },
    { key: 'veg', label: '🌿 Veg' },
    { key: 'bestseller', label: '🔥 Bestseller' },
    { key: 'spicy', label: '🌶️ Spicy' },
    { key: 'new', label: '✨ New' },
  ];

  useEffect(() => {
    publicApi.getCategories()
      .then(setCategories)
      .catch(console.error);
  }, []);

  const fetchItems = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (activeCategory !== 'all') params.category = activeCategory;
      if (search) params.search = search;
      if (activeTag !== 'all') params.tag = activeTag;
      const { items: data } = await publicApi.getMenu(params);
      setItems(data);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [activeCategory, search]);

  useEffect(() => { fetchItems(); }, [fetchItems, activeTag]);

  useEffect(() => {
    const t = setTimeout(() => setSearch(searchInput), 400);
    return () => clearTimeout(t);
  }, [searchInput]);

  const handleAdd = (item) => {
    addItem({ id: item._id, name: item.name, price: item.discountedPrice || item.price, images: item.images, addons: [] });
    setAddedId(item._id);
    setTimeout(() => setAddedId(null), 1200);
  };

  return (
    <div className="min-h-screen bg-gray-950 pt-20">
      {/* Header */}
      <div className="bg-gradient-to-b from-gray-900 to-gray-950 py-16 px-4 text-center">
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-amber-400 text-sm font-semibold uppercase tracking-widest mb-2">Our Menu</motion.p>
        <motion.h1 initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="text-5xl font-black text-white mb-4">What Are You Craving?</motion.h1>
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="text-gray-400 text-lg max-w-xl mx-auto">
          Browse our full menu — filter by category or search for your favourite.
        </motion.p>
      </div>

      <div className="max-w-7xl mx-auto px-4 pb-20">
        {/* Search + Cart bar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text" value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search dishes..."
              className="w-full bg-gray-900 border border-white/10 text-white pl-10 pr-10 py-3 rounded-xl focus:outline-none focus:border-amber-400 placeholder:text-gray-500 text-sm"
            />
            {searchInput && (
              <button onClick={() => { setSearchInput(''); setSearch(''); }} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                <X size={14} />
              </button>
            )}
          </div>
          <Link href="/cart" className="relative flex items-center gap-2 bg-amber-400 text-gray-900 font-bold px-5 py-3 rounded-xl hover:bg-amber-300 transition">
            <ShoppingCart size={18} /> Cart
            {cartCount > 0 && <span className="bg-gray-900 text-amber-400 text-xs font-bold w-5 h-5 rounded-full flex items-center justify-center">{cartCount}</span>}
          </Link>
        </div>

        {/* Tag / dietary filters */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-4 scrollbar-hide">
          {TAG_FILTERS.map((tag) => (
            <motion.button key={tag.key} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={() => { setActiveTag(tag.key); setActiveCategory('all'); }}
              className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-semibold transition-all border ${
                activeTag === tag.key
                  ? 'bg-amber-400/20 border-amber-400 text-amber-400'
                  : 'bg-gray-900 text-gray-400 border-white/10 hover:border-amber-400/40'
              }`}
            >
              {tag.label}
            </motion.button>
          ))}
        </div>

        {/* Category filters */}
        <div className="flex gap-2 overflow-x-auto pb-3 mb-8 scrollbar-hide">
          <motion.button
            whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
            onClick={() => setActiveCategory('all')}
            className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeCategory === 'all' ? 'bg-amber-400 text-gray-900' : 'bg-gray-900 text-gray-300 border border-white/10 hover:border-amber-400/50'}`}
          >
            All 🍽️
          </motion.button>
          {categories.map((cat) => (
            <motion.button key={cat._id} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.97 }}
              onClick={() => setActiveCategory(cat._id)}
              className={`shrink-0 px-4 py-2 rounded-xl text-sm font-semibold transition-all ${activeCategory === cat._id ? 'bg-amber-400 text-gray-900' : 'bg-gray-900 text-gray-300 border border-white/10 hover:border-amber-400/50'}`}
            >
              {cat.icon} {cat.name}
            </motion.button>
          ))}
        </div>

        {!loading && (
          <p className="text-gray-500 text-sm mb-5">{items.length} item{items.length !== 1 ? 's' : ''} found</p>
        )}

        <AnimatePresence mode="wait">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {Array.from({ length: 8 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : items.length === 0 ? (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24 text-gray-500">
              <div className="text-5xl mb-4">🔍</div>
              <p className="text-lg">No items found. Try a different filter.</p>
            </motion.div>
          ) : (
            <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {items.map((item) => (
                <MenuItemCard key={item._id} item={item} onAddToCart={handleAdd} />
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {addedId && (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}
              className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-amber-400 text-gray-900 font-bold px-6 py-3 rounded-2xl shadow-xl z-50">
              ✓ Added to cart!
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
