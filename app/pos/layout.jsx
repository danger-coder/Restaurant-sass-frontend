'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import LoadingSpinner from '@/components/ui/LoadingSpinner';
import Link from 'next/link';

export default function POSLayout({ children }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.replace('/login');
    }
  }, [user, loading, router]);

  if (loading) return <LoadingSpinner fullPage />;
  if (!user) return null;

  return (
    <div className="min-h-screen bg-gray-950 flex flex-col">
      {/* POS Top Bar */}
      <header className="bg-gray-900 border-b border-white/10 px-4 py-3 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <span className="text-2xl">🍽️</span>
          <div>
            <p className="text-white font-bold text-sm leading-tight">{user.restaurantName}</p>
            <p className="text-gray-400 text-xs">Point of Sale</p>
          </div>
        </div>

        <nav className="flex items-center gap-1">
          <Link
            href="/pos"
            className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/10 transition"
          >
            🧾 POS
          </Link>
          <Link
            href="/pos/kitchen"
            className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/10 transition"
          >
            👨‍🍳 Kitchen
          </Link>
          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-xl text-sm font-semibold text-gray-300 hover:text-white hover:bg-white/10 transition"
          >
            📊 Dashboard
          </Link>
          <button
            onClick={logout}
            className="ml-2 px-4 py-2 rounded-xl text-sm font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition"
          >
            Logout
          </button>
        </nav>
      </header>

      <main className="flex-1 overflow-hidden">{children}</main>
    </div>
  );
}
