import { publicApi } from '@/lib/publicApi';
import { Award, Users, Leaf, Clock } from 'lucide-react';

export const metadata = { title: 'About Us | Restaurant' };

export default async function AboutPage() {
  let content = {};
  let restaurantName = 'Restaurant';
  try {
    const d = await publicApi.getSite();
    content = d?.content || {};
    restaurantName = d?.restaurant?.restaurantName || restaurantName;
  } catch {}

  const about = content.about || {};

  return (
    <div className="min-h-screen bg-gray-950 pt-20">
      {/* Hero */}
      <section className="relative py-28 px-4 bg-gradient-to-b from-gray-900 to-gray-950 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'radial-gradient(circle at 50% 50%, #f59e0b 0%, transparent 70%)' }} />
        <p className="text-amber-400 text-sm font-semibold uppercase tracking-widest mb-3">Our Story</p>
        <h1 className="text-5xl md:text-7xl font-black text-white mb-6">{about.title || 'Crafted with Passion'}</h1>
        <p className="text-gray-300 text-lg max-w-2xl mx-auto leading-relaxed">{about.description || `Welcome to ${restaurantName} — where every dish tells a story of tradition, fresh ingredients, and love for food.`}</p>
      </section>

      {/* Stats */}
      <section className="py-16 px-4 bg-gray-900 border-y border-white/5">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          {[
            { icon: Award, value: about.foundedYear ? `Est. ${about.foundedYear}` : 'Est. 2020', label: 'Founded' },
            { icon: Users, value: '10,000+', label: 'Happy Customers' },
            { icon: Leaf, value: '100%', label: 'Fresh Ingredients' },
            { icon: Clock, value: '30 min', label: 'Avg Delivery' },
          ].map(({ icon: Icon, value, label }) => (
            <div key={label} className="flex flex-col items-center gap-2">
              <Icon size={24} className="text-amber-400" />
              <div className="text-2xl font-black text-white">{value}</div>
              <div className="text-gray-400 text-sm">{label}</div>
            </div>
          ))}
        </div>
      </section>

      {/* Story section */}
      <section className="py-20 px-4">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-12 items-center">
          <div>
            <p className="text-amber-400 text-sm font-semibold uppercase tracking-widest mb-3">Who We Are</p>
            <h2 className="text-4xl font-black text-white mb-6">
              {about.chefName ? `Meet Chef ${about.chefName}` : 'Passionate About Food'}
            </h2>
            <div className="space-y-4 text-gray-300 leading-relaxed">
              <p>At {restaurantName}, we believe that great food brings people together. Our kitchen uses the freshest local ingredients to craft dishes that honor tradition while embracing modern flavours.</p>
              <p>Every recipe is perfected over years, ensuring that each bite delivers the warmth and authenticity that keeps our guests coming back.</p>
              <p className="text-amber-400 font-semibold">From our kitchen to your table — made with love. 🍽️</p>
            </div>
          </div>
          <div className="relative">
            <div className="aspect-square rounded-3xl bg-gradient-to-br from-amber-400/20 to-orange-600/20 border border-amber-400/20 flex items-center justify-center overflow-hidden">
              {about.image ? (
                <img src={about.image} alt="About" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center">
                  <div className="text-8xl mb-4">👨‍🍳</div>
                  <p className="text-amber-400 font-bold">{restaurantName}</p>
                </div>
              )}
            </div>
            <div className="absolute -bottom-4 -right-4 bg-amber-400 text-gray-900 font-black text-sm px-5 py-3 rounded-2xl shadow-xl">
              Since {about.foundedYear || '2020'}
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-4 bg-gray-900">
        <div className="max-w-5xl mx-auto text-center mb-12">
          <h2 className="text-4xl font-black text-white">Our Values</h2>
        </div>
        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-6">
          {[
            { icon: '🌿', title: 'Fresh & Local', desc: 'We source ingredients from local farmers and markets every single day.' },
            { icon: '❤️', title: 'Made with Love', desc: 'Every dish is prepared with care, attention to detail, and genuine passion.' },
            { icon: '🤝', title: 'Community First', desc: 'We are proud to serve our community and give back through local partnerships.' },
          ].map((v) => (
            <div key={v.title} className="bg-gray-950 border border-white/5 rounded-2xl p-8 text-center hover:border-amber-400/30 transition shadow-sm">
              <div className="text-5xl mb-4">{v.icon}</div>
              <h3 className="text-white font-bold text-lg mb-3">{v.title}</h3>
              <p className="text-gray-400 text-sm leading-relaxed">{v.desc}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
