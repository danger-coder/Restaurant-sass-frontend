'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  Users,
  Receipt,
  UserCheck,
  Truck,
  LogOut,
  Globe,
  ShoppingBag,
  BarChart3,
  MessageCircle,
  CreditCard,
  UserPlus,
  Shield,
  UtensilsCrossed,
  ClipboardList,
  MonitorSmartphone,
  Inbox,
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useLanguage } from '@/contexts/LanguageContext';

const navItems = [
  { href: '/dashboard', icon: LayoutDashboard, labelKey: 'dashboard' },
  { href: '/orders', icon: ClipboardList, label: 'Customer Orders' },
  { href: '/pos', icon: MonitorSmartphone, label: 'POS / Kitchen' },
  { href: '/menu-builder', icon: UtensilsCrossed, label: 'Menu Builder' },
  { href: '/sales', icon: ShoppingBag, label: 'Sales' },
  { href: '/reports', icon: BarChart3, label: 'P&L Report' },
  { href: '/inventory', icon: Package, labelKey: 'inventory' },
  { href: '/suppliers', icon: Users, labelKey: 'suppliers' },
  { href: '/expenses', icon: Receipt, labelKey: 'expenses' },
  { href: '/staff', icon: UserCheck, labelKey: 'staff' },
  { href: '/deliveries', icon: Truck, labelKey: 'deliveries' },
  { href: '/team', icon: UserPlus, label: 'Team' },
  { href: '/messages', icon: Inbox, label: 'Contact Messages' },
  { href: '/alerts', icon: MessageCircle, label: 'WhatsApp Alerts' },
  { href: '/subscription', icon: CreditCard, label: 'Subscription' },
];

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const { t, lang, toggleLang } = useLanguage();

  return (
    <div className="flex flex-col h-full bg-white border-r border-gray-200">
      {/* Brand */}
      <div className="px-5 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <span className="text-2xl">🍽️</span>
          <div className="min-w-0">
            <h1 className="font-bold text-indigo-600 text-base leading-tight">{t.appName}</h1>
            {user && (
              <p className="text-xs text-gray-500 truncate">{user.restaurantName}</p>
            )}
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {navItems.map(({ href, icon: Icon, labelKey, label }) => {
          const isActive = pathname === href || pathname.startsWith(href + '/');
          const displayLabel = label || (labelKey && t[labelKey]) || href;
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <Icon size={18} />
              {displayLabel}
            </Link>
          );
        })}
        {user?.isSuperAdmin && (
          <Link
            href="/admin"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors ${
              pathname === '/admin'
                ? 'bg-purple-50 text-purple-700'
                : 'text-purple-600 hover:bg-purple-50'
            }`}
          >
            <Shield size={18} /> Super Admin
          </Link>
        )}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 py-3 border-t border-gray-100 space-y-0.5">
        {user && (
          <div className="px-3 py-2 mb-1">
            <div className="flex items-center gap-2">
              <p className="text-xs font-medium text-gray-900 truncate">{user.name}</p>
              {user.role && user.role !== 'owner' && (
                <span className="text-[10px] bg-indigo-100 text-indigo-700 px-1.5 py-0.5 rounded-full capitalize">{user.role}</span>
              )}
            </div>
            <p className="text-xs text-gray-400 truncate">{user.email}</p>
            {user.subscription?.plan && user.subscription.plan !== 'free' && (
              <p className="text-[10px] text-green-600 font-medium capitalize mt-0.5">{user.subscription.plan} plan ✓</p>
            )}
          </div>
        )}
        <button
          onClick={toggleLang}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-50 w-full transition-colors"
        >
          <Globe size={18} />
          {lang === 'en' ? 'नेपाली मा बदल्नुहोस्' : 'Switch to English'}
        </button>
        <button
          onClick={logout}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 w-full transition-colors"
        >
          <LogOut size={18} />
          {t.logout}
        </button>
      </div>
    </div>
  );
}

