'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ShoppingBag,
  Receipt,
  ClipboardList,
  UtensilsCrossed,
} from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';

// Mobile bottom nav shows the 5 most important tabs
const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Home' },
  { href: '/orders', icon: ClipboardList, label: 'Orders' },
  { href: '/menu-builder', icon: UtensilsCrossed, label: 'Menu' },
  { href: '/sales', icon: ShoppingBag, label: 'Sales' },
  { href: '/expenses', icon: Receipt, label: 'Expenses' },
];

export default function BottomNav() {
  const pathname = usePathname();
  const { lang } = useLanguage();

  return (
    <nav className="bg-white border-t border-gray-200 flex items-center safe-area-inset-bottom">
      {navItems.map(({ href, icon: Icon, label }) => {
        const isActive = pathname === href || pathname.startsWith(href + '/');
        return (
          <Link
            key={href}
            href={href}
            className={`flex-1 flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium transition-colors ${
              isActive ? 'text-indigo-600' : 'text-gray-400'
            }`}
          >
            <Icon size={20} strokeWidth={isActive ? 2.5 : 2} />
            <span className="truncate w-full text-center px-0.5">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
