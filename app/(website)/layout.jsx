import dynamic from 'next/dynamic';
import PublicFooter from '@/components/website/PublicFooter';
import { publicApi } from '@/lib/publicApi';
import { ChefHat } from 'lucide-react';

// Load PublicNavbar client-side only — it uses usePathname, useCartStore (zustand persist),
// and framer-motion hooks that require client React context which is unavailable during SSR
// in Next.js 14 Server Component layouts (known issue with 14.2.x).
const PublicNavbar = dynamic(() => import('@/components/website/PublicNavbar'), {
  ssr: false,
  loading: () => (
    <nav className="fixed top-0 left-0 right-0 z-50 h-16 md:h-20 bg-transparent">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
            <ChefHat size={18} className="text-white" />
          </div>
        </div>
      </div>
    </nav>
  ),
});

export default async function WebsiteLayout({ children }) {
  let siteData = null;
  try {
    siteData = await publicApi.getSite();
  } catch {
    // fallback — public site still renders with defaults
  }

  const restaurantName = siteData?.restaurant?.restaurantName || 'Restaurant';
  const content = siteData?.content || {};

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white">
      <PublicNavbar restaurantName={restaurantName} />
      <main>{children}</main>
      <PublicFooter content={content} restaurantName={restaurantName} />
    </div>
  );
}
