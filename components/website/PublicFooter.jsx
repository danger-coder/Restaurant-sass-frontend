import Link from 'next/link';
import { ChefHat, MapPin, Phone, Mail, Clock, Instagram, Facebook } from 'lucide-react';

export default function PublicFooter({ content, restaurantName }) {
  const contact = content?.contact || {};
  const social = content?.social || {};

  return (
    <footer className="bg-gray-950 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-9 h-9 bg-gradient-to-br from-amber-400 to-orange-500 rounded-xl flex items-center justify-center">
                <ChefHat size={18} className="text-white" />
              </div>
              <span className="text-white font-bold text-lg">{restaurantName || 'Restaurant'}</span>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Fresh ingredients, traditional recipes, and a passion for great food.
            </p>
            <div className="flex gap-3 mt-5">
              {social.instagram && (
                <a href={social.instagram} target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center text-gray-400 hover:text-amber-400 hover:bg-amber-400/10 transition">
                  <Instagram size={16} />
                </a>
              )}
              {social.facebook && (
                <a href={social.facebook} target="_blank" rel="noopener noreferrer" className="w-9 h-9 bg-white/10 rounded-lg flex items-center justify-center text-gray-400 hover:text-amber-400 hover:bg-amber-400/10 transition">
                  <Facebook size={16} />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-white font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2.5">
              {[['Home', '/home'], ['Menu', '/menu'], ['About Us', '/about'], ['Contact', '/contact'], ['My Orders', '/my-orders'], ['Track Order', '/order-tracking'], ['Cart', '/cart']].map(([label, href]) => (
                <li key={href}><Link href={href} className="text-gray-400 hover:text-amber-400 text-sm transition">{label}</Link></li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-white font-semibold mb-4">Contact</h4>
            <ul className="space-y-3">
              {contact.address && (
                <li className="flex gap-2 text-sm text-gray-400">
                  <MapPin size={15} className="text-amber-400 mt-0.5 shrink-0" />
                  {contact.address}
                </li>
              )}
              {contact.phone && (
                <li className="flex gap-2 text-sm text-gray-400">
                  <Phone size={15} className="text-amber-400 mt-0.5 shrink-0" />
                  {contact.phone}
                </li>
              )}
              {contact.email && (
                <li className="flex gap-2 text-sm text-gray-400">
                  <Mail size={15} className="text-amber-400 mt-0.5 shrink-0" />
                  {contact.email}
                </li>
              )}
            </ul>
          </div>

          {/* Hours */}
          <div>
            <h4 className="text-white font-semibold mb-4">Opening Hours</h4>
            <div className="flex gap-2 text-sm text-gray-400">
              <Clock size={15} className="text-amber-400 mt-0.5 shrink-0" />
              <span>{contact.openingHours || 'Mon–Sun: 10:00 AM – 10:00 PM'}</span>
            </div>
            <div className="mt-6">
              <Link href="/menu" className="inline-block bg-amber-400 text-gray-900 font-bold text-sm px-5 py-2.5 rounded-xl hover:bg-amber-300 transition">
                Order Now →
              </Link>
            </div>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-3">
          <p className="text-gray-500 text-sm">© {new Date().getFullYear()} {restaurantName}. All rights reserved.</p>
          <Link href="/login" className="text-gray-600 hover:text-gray-400 text-xs transition">Staff Portal</Link>
        </div>
      </div>
    </footer>
  );
}
