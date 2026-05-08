'use client';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Phone, Mail, Clock, Send, CheckCircle, Instagram, Facebook } from 'lucide-react';
import { publicApi } from '@/lib/publicApi';

const INPUT = 'w-full bg-gray-900 border border-white/10 text-white px-4 py-3 rounded-xl focus:outline-none focus:border-amber-400 placeholder:text-gray-600 text-sm transition';

export default function ContactPage() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [siteData, setSiteData] = useState(null);
  const upd = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  useEffect(() => {
    publicApi.getSite().then(setSiteData).catch(() => {});
  }, []);

  const contact = siteData?.content?.contact || {};
  const social = siteData?.content?.social || {};

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    try {
      await publicApi.submitContact(form);
      setSent(true);
    } catch (err) {
      setError(err.message || 'Failed to send message. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const contactItems = [
    { icon: MapPin, label: 'Address', value: contact.address || null },
    { icon: Phone, label: 'Phone', value: contact.phone || null },
    { icon: Mail, label: 'Email', value: contact.email || null },
    { icon: Clock, label: 'Hours', value: contact.openingHours || 'Mon – Sun: 10:00 AM – 10:00 PM' },
  ].filter((i) => i.value);

  return (
    <div className="min-h-screen bg-gray-950 pt-20">
      {/* Header */}
      <section className="py-20 px-4 text-center bg-gradient-to-b from-gray-900 to-gray-950">
        <p className="text-amber-400 text-sm font-semibold uppercase tracking-widest mb-3">Get in Touch</p>
        <h1 className="text-5xl font-black text-white mb-4">Contact Us</h1>
        <p className="text-gray-400 text-lg max-w-xl mx-auto">We&apos;d love to hear from you. Reach out for reservations, feedback, or just to say hello!</p>
      </section>

      <div className="max-w-6xl mx-auto px-4 pb-20">
        <div className="grid lg:grid-cols-2 gap-12">
          {/* Contact info */}
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
            <h2 className="text-2xl font-bold text-white mb-8">Find Us</h2>
            <div className="space-y-6 mb-10">
              {contactItems.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-4 items-start">
                  <div className="w-11 h-11 bg-amber-400/10 border border-amber-400/20 rounded-xl flex items-center justify-center shrink-0">
                    <Icon size={18} className="text-amber-400" />
                  </div>
                  <div>
                    <p className="text-gray-500 text-xs uppercase tracking-wide mb-0.5">{label}</p>
                    <p className="text-white">{value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Social links */}
            {(social.instagram || social.facebook) && (
              <div className="flex gap-3 mb-8">
                {social.instagram && (
                  <a href={social.instagram} target="_blank" rel="noopener noreferrer"
                    className="w-11 h-11 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-gray-400 hover:text-amber-400 hover:border-amber-400/30 transition">
                    <Instagram size={18} />
                  </a>
                )}
                {social.facebook && (
                  <a href={social.facebook} target="_blank" rel="noopener noreferrer"
                    className="w-11 h-11 bg-white/5 border border-white/10 rounded-xl flex items-center justify-center text-gray-400 hover:text-amber-400 hover:border-amber-400/30 transition">
                    <Facebook size={18} />
                  </a>
                )}
              </div>
            )}

            {/* Map placeholder */}
            <div className="rounded-2xl overflow-hidden h-56 bg-gray-900 border border-white/5 flex items-center justify-center text-gray-600">
              <div className="text-center">
                <MapPin size={32} className="mx-auto mb-2 text-amber-400/50" />
                <p className="text-sm">Map integration</p>
                <p className="text-xs mt-1">Add Google Maps embed URL in admin settings</p>
              </div>
            </div>
          </motion.div>

          {/* Contact form */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
            {sent ? (
              <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="h-full flex flex-col items-center justify-center text-center">
                <div className="w-20 h-20 bg-green-500/20 border border-green-500/30 rounded-full flex items-center justify-center mb-6">
                  <CheckCircle size={36} className="text-green-400" />
                </div>
                <h3 className="text-2xl font-bold text-white mb-3">Message Sent!</h3>
                <p className="text-gray-400 mb-6">Thank you for reaching out. We&apos;ll get back to you shortly.</p>
                <button onClick={() => { setSent(false); setForm({ name: '', email: '', subject: '', message: '' }); }}
                  className="text-amber-400 hover:text-amber-300 font-semibold transition">
                  Send another message →
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <h2 className="text-2xl font-bold text-white mb-6">Send a Message</h2>
                {error && (
                  <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl px-4 py-3 text-sm">
                    {error}
                  </div>
                )}
                <div className="grid sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-gray-400 text-xs uppercase tracking-wide mb-1.5">Your Name</label>
                    <input required value={form.name} onChange={(e) => upd('name', e.target.value)} className={INPUT} placeholder="Your name" />
                  </div>
                  <div>
                    <label className="block text-gray-400 text-xs uppercase tracking-wide mb-1.5">Email</label>
                    <input required type="email" value={form.email} onChange={(e) => upd('email', e.target.value)} className={INPUT} placeholder="you@example.com" />
                  </div>
                </div>
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wide mb-1.5">Subject</label>
                  <input required value={form.subject} onChange={(e) => upd('subject', e.target.value)} className={INPUT} placeholder="Reservation, feedback, etc." />
                </div>
                <div>
                  <label className="block text-gray-400 text-xs uppercase tracking-wide mb-1.5">Message</label>
                  <textarea required value={form.message} onChange={(e) => upd('message', e.target.value)} rows={5} className={INPUT + ' resize-none'} placeholder="Write your message here..." />
                </div>
                <motion.button type="submit" disabled={loading} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.97 }}
                  className="w-full bg-gradient-to-r from-amber-400 to-orange-500 text-gray-900 font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:shadow-xl hover:shadow-amber-400/20 transition-all disabled:opacity-60 disabled:cursor-not-allowed">
                  {loading ? <span className="w-4 h-4 border-2 border-gray-900 border-t-transparent rounded-full animate-spin" /> : <Send size={16} />}
                  {loading ? 'Sending…' : 'Send Message'}
                </motion.button>
              </form>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
}
