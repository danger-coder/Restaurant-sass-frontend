'use client';
import { useState, useEffect } from 'react';
import { Mail, MailOpen, Clock, User, RefreshCw } from 'lucide-react';
import { api } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

export default function MessagesPage() {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);

  const fetchMessages = async () => {
    setLoading(true);
    try {
      const data = await api.get('/dashboard/messages');
      setMessages(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchMessages(); }, []);

  const handleSelect = async (msg) => {
    setSelected(msg);
    if (!msg.isRead) {
      try {
        await api.patch(`/dashboard/messages/${msg._id}/read`);
        setMessages((prev) => prev.map((m) => m._id === msg._id ? { ...m, isRead: true } : m));
      } catch (_) {}
    }
  };

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
            <Mail size={24} className="text-indigo-600" />
            Contact Messages
            {unreadCount > 0 && (
              <span className="bg-indigo-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">{unreadCount} new</span>
            )}
          </h1>
          <p className="text-gray-500 text-sm mt-1">Messages submitted via the website contact form</p>
        </div>
        <button onClick={fetchMessages} className="flex items-center gap-2 text-sm text-gray-600 hover:text-indigo-600 border border-gray-200 px-3 py-2 rounded-lg hover:border-indigo-300 transition">
          <RefreshCw size={15} /> Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-20"><LoadingSpinner /></div>
      ) : messages.length === 0 ? (
        <div className="text-center py-20 text-gray-400">
          <Mail size={48} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">No messages yet</p>
          <p className="text-sm mt-1">Contact form submissions will appear here</p>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 gap-6">
          {/* Message List */}
          <div className="space-y-2">
            {messages.map((msg) => (
              <button
                key={msg._id}
                onClick={() => handleSelect(msg)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  selected?._id === msg._id
                    ? 'border-indigo-400 bg-indigo-50'
                    : msg.isRead
                    ? 'border-gray-200 bg-white hover:border-gray-300'
                    : 'border-indigo-200 bg-indigo-50/50 hover:border-indigo-300'
                }`}
              >
                <div className="flex items-start gap-3">
                  <div className={`mt-0.5 flex-shrink-0 ${msg.isRead ? 'text-gray-400' : 'text-indigo-600'}`}>
                    {msg.isRead ? <MailOpen size={16} /> : <Mail size={16} />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`font-semibold text-sm truncate ${msg.isRead ? 'text-gray-700' : 'text-gray-900'}`}>{msg.name}</span>
                      <span className="text-gray-400 text-xs flex-shrink-0">
                        {new Date(msg.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-500 truncate mt-0.5">{msg.email}</p>
                    <p className="text-sm text-gray-600 truncate mt-1">{msg.subject || msg.message}</p>
                  </div>
                </div>
              </button>
            ))}
          </div>

          {/* Message Detail */}
          <div className="bg-white border border-gray-200 rounded-xl p-6 h-fit">
            {selected ? (
              <div>
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-gray-100">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold text-sm">
                    {selected.name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">{selected.name}</p>
                    <p className="text-sm text-gray-500">{selected.email}</p>
                  </div>
                </div>
                {selected.subject && (
                  <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-1">Subject</p>
                )}
                {selected.subject && (
                  <p className="text-gray-800 font-medium mb-4">{selected.subject}</p>
                )}
                <p className="text-xs text-gray-400 uppercase tracking-wide font-semibold mb-2">Message</p>
                <p className="text-gray-700 leading-relaxed whitespace-pre-wrap">{selected.message}</p>
                <div className="flex items-center gap-1.5 mt-4 pt-4 border-t border-gray-100 text-xs text-gray-400">
                  <Clock size={12} />
                  {new Date(selected.createdAt).toLocaleString()}
                </div>
                <a
                  href={`mailto:${selected.email}?subject=Re: ${selected.subject || 'Your message'}`}
                  className="mt-4 inline-flex items-center gap-2 bg-indigo-600 text-white text-sm font-semibold px-4 py-2 rounded-lg hover:bg-indigo-700 transition"
                >
                  <Mail size={14} /> Reply via Email
                </a>
              </div>
            ) : (
              <div className="text-center py-12 text-gray-400">
                <MailOpen size={36} className="mx-auto mb-2 opacity-30" />
                <p className="text-sm">Select a message to read it</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
