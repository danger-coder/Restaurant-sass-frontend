'use client';
import { useState, useEffect } from 'react';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { motion } from 'framer-motion';
import { ShoppingCart, ArrowLeft, Clock, Flame, Plus, Minus, Check, ArrowRight } from 'lucide-react';
import Link from 'next/link';
import { publicApi } from '@/lib/publicApi';
import { useCartStore } from '@/lib/cartStore';

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [selectedAddons, setSelectedAddons] = useState([]);
  const [added, setAdded] = useState(false);
  const [related, setRelated] = useState([]);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    publicApi.getMenuItem(id)
      .then((data) => {
        setItem(data);
        // Fetch related items from same category
        if (data?.category?._id) {
          publicApi.getMenu({ category: data.category._id, limit: '5' })
            .then(({ items }) => setRelated(items.filter((i) => i._id !== data._id).slice(0, 4)))
            .catch(() => {});
        }
      })
      .catch(() => router.push('/menu'))
      .finally(() => setLoading(false));
  }, [id, router]);

  const toggleAddon = (addon) => {
    setSelectedAddons((prev) =>
      prev.find((a) => a.name === addon.name)
        ? prev.filter((a) => a.name !== addon.name)
        : [...prev, addon]
    );
  };

  const basePrice = item ? (item.discountedPrice || item.price) : 0;
  const addonTotal = selectedAddons.reduce((s, a) => s + a.price, 0);
  const total = (basePrice + addonTotal) * quantity;

  const handleAdd = () => {
    addItem({ id: item._id, name: item.name, price: basePrice, images: item.images, addons: selectedAddons });
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950 pt-24 flex items-center justify-center">
        <div className="w-10 h-10 border-2 border-amber-400 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!item) return null;

  return (
    <div className="min-h-screen bg-gray-950 pt-20">
      <div className="max-w-5xl mx-auto px-4 py-10">
        {/* Back */}
        <Link href="/menu" className="inline-flex items-center gap-2 text-gray-400 hover:text-white text-sm mb-8 transition group">
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Menu
        </Link>

        <div className="grid md:grid-cols-2 gap-10">
          {/* Image */}
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} className="relative rounded-3xl overflow-hidden h-80 md:h-[460px] bg-gray-900">
            {item.images?.[0] && (item.images[0].startsWith('/') || item.images[0].startsWith('http://') || item.images[0].startsWith('https://')) ? (
              <Image src={item.images[0]} alt={item.name} fill className="object-cover" />
            ) : (
              <div className="absolute inset-0 flex items-center justify-center text-8xl">🍽️</div>
            )}
            {item.discountedPrice && (
              <span className="absolute top-4 left-4 bg-red-500 text-white text-sm font-bold px-3 py-1 rounded-full">
                {Math.round(((item.price - item.discountedPrice) / item.price) * 100)}% OFF
              </span>
            )}
          </motion.div>

          {/* Details */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} className="flex flex-col justify-center">
            {/* Category */}
            <div className="text-amber-400 text-sm font-semibold mb-2">{item.category?.icon} {item.category?.name}</div>

            {/* Name */}
            <h1 className="text-3xl md:text-4xl font-black text-white mb-3">{item.name}</h1>

            {/* Tags */}
            {item.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-4">
                {item.tags.map((tag) => (
                  <span key={tag} className="bg-gray-800 text-gray-300 text-xs px-3 py-1 rounded-full capitalize">{tag}</span>
                ))}
              </div>
            )}

            {/* Meta */}
            <div className="flex gap-4 mb-5 text-sm text-gray-400">
              <span className="flex items-center gap-1"><Clock size={14} className="text-amber-400" /> {item.preparationTime} min</span>
              {item.calories && <span className="flex items-center gap-1"><Flame size={14} className="text-orange-400" /> {item.calories} cal</span>}
            </div>

            {/* Description */}
            <p className="text-gray-300 leading-relaxed mb-6">{item.description || 'A delicious dish crafted with care.'}</p>

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              <span className="text-4xl font-black text-amber-400">Rs. {basePrice}</span>
              {item.discountedPrice && <span className="text-gray-500 text-xl line-through">Rs. {item.price}</span>}
            </div>

            {/* Add-ons */}
            {item.addons?.length > 0 && (
              <div className="mb-6">
                <h3 className="text-white font-semibold mb-3">Add-ons</h3>
                <div className="grid grid-cols-2 gap-2">
                  {item.addons.map((addon) => {
                    const selected = selectedAddons.find((a) => a.name === addon.name);
                    return (
                      <motion.button key={addon.name} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                        onClick={() => toggleAddon(addon)}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-sm border transition ${selected ? 'bg-amber-400/20 border-amber-400 text-amber-400' : 'bg-gray-900 border-white/10 text-gray-300 hover:border-white/30'}`}
                      >
                        <span>{addon.name}</span>
                        <span className="font-semibold">+Rs. {addon.price}</span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-6">
              <span className="text-gray-300 text-sm">Quantity</span>
              <div className="flex items-center gap-3 bg-gray-900 border border-white/10 rounded-xl p-1">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition">
                  <Minus size={14} />
                </button>
                <span className="text-white font-bold w-6 text-center">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="w-8 h-8 flex items-center justify-center text-gray-400 hover:text-white transition">
                  <Plus size={14} />
                </button>
              </div>
            </div>

            {/* Add to cart */}
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.97 }}
                onClick={handleAdd}
                className={`flex-1 flex items-center justify-center gap-2 py-4 rounded-2xl font-bold text-lg transition-all ${added ? 'bg-green-500 text-white' : 'bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 hover:shadow-xl hover:shadow-amber-400/20'}`}
              >
                {added ? <><Check size={20} /> Added!</> : <><ShoppingCart size={20} /> Add to Cart — Rs. {total}</>}
              </motion.button>
              <Link href="/cart" className="px-6 py-4 border border-white/20 text-white rounded-2xl hover:bg-white/10 transition font-semibold">
                View Cart
              </Link>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Related Items */}
      {related.length > 0 && (
        <div className="max-w-5xl mx-auto px-4 pb-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-black text-white">You May Also Like</h2>
            <Link href={`/menu?category=${item?.category?._id}`} className="text-amber-400 hover:text-amber-300 text-sm font-semibold flex items-center gap-1 transition">
              See all <ArrowRight size={14} />
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {related.map((rel) => {
              const relPrice = rel.discountedPrice || rel.price;
              const validImg = rel.images?.[0] && (rel.images[0].startsWith('/') || rel.images[0].startsWith('http'));
              return (
                <Link key={rel._id} href={`/menu/${rel._id}`}>
                  <motion.div
                    whileHover={{ y: -4 }}
                    className="bg-gray-900 border border-white/5 hover:border-amber-400/30 rounded-2xl overflow-hidden transition-all group"
                  >
                    <div className="relative h-36 bg-gray-800">
                      {validImg ? (
                        <Image src={rel.images[0]} alt={rel.name} fill className="object-cover group-hover:scale-105 transition-transform duration-500" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-4xl">🍽️</div>
                      )}
                      {rel.discountedPrice && (
                        <span className="absolute top-2 left-2 bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {Math.round(((rel.price - rel.discountedPrice) / rel.price) * 100)}% OFF
                        </span>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-white text-sm font-semibold line-clamp-1">{rel.name}</p>
                      <p className="text-amber-400 text-sm font-bold mt-1">Rs. {relPrice}</p>
                    </div>
                  </motion.div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
