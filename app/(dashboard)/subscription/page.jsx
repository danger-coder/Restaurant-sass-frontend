'use client';
import { useState, useEffect, useRef } from 'react';
import { CheckCircle, Zap, Crown, Clock } from 'lucide-react';
import { api } from '@/lib/api';
import LoadingSpinner from '@/components/ui/LoadingSpinner';

const PLAN_FEATURES = {
  free: ['Up to 50 expenses/month', 'Basic inventory', '1 user only', 'No reports'],
  basic: ['Unlimited entries', 'P&L reports', 'Staff & payroll', 'Up to 3 team members', 'WhatsApp alerts', 'Email support'],
  pro: ['Everything in Basic', 'Unlimited team members', 'PDF exports', 'Priority support', 'eSewa integration', 'Super admin access'],
};

export default function SubscriptionPage() {
  const [status, setStatus] = useState(null);
  const [plans, setPlans] = useState(null);
  const [loading, setLoading] = useState(true);
  const [paying, setPaying] = useState('');
  const [error, setError] = useState('');
  const formRef = useRef(null);

  useEffect(() => {
    Promise.all([api.get('/subscriptions/status'), api.get('/subscriptions/plans')])
      .then(([s, p]) => { setStatus(s); setPlans(p); })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const handleSubscribe = async (plan) => {
    setPaying(plan);
    setError('');
    try {
      const data = await api.post('/subscriptions/initiate', { plan });

      // Build a form and auto-submit to eSewa
      const form = document.createElement('form');
      form.method = 'POST';
      form.action = data.payUrl;
      Object.entries(data.params).forEach(([key, val]) => {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = String(val);
        form.appendChild(input);
      });
      document.body.appendChild(form);
      form.submit();
    } catch (err) {
      setError(err.message);
      setPaying('');
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Subscription</h1>
        <p className="text-sm text-gray-500 mt-0.5">Upgrade to unlock more features</p>
      </div>

      {/* Current status */}
      {status && (
        <div className={`rounded-2xl p-4 mb-6 flex items-center gap-3 ${status.isActive ? 'bg-green-50 border border-green-200' : 'bg-gray-50 border border-gray-200'}`}>
          {status.isActive ? <CheckCircle className="text-green-500" size={20} /> : <Clock className="text-gray-400" size={20} />}
          <div>
            <p className="font-semibold text-gray-900 capitalize">{status.plan} Plan</p>
            {status.isActive ? (
              <p className="text-sm text-green-600">{status.daysLeft} days remaining · expires {new Date(status.expiresAt).toLocaleDateString()}</p>
            ) : (
              <p className="text-sm text-gray-500">Free plan – upgrade to unlock all features</p>
            )}
          </div>
        </div>
      )}

      {error && <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl text-sm">{error}</div>}

      {/* Plan cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Free */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-2xl">🆓</span>
            <div>
              <h3 className="font-bold text-gray-900">Free</h3>
              <p className="text-2xl font-bold">रू 0<span className="text-sm text-gray-400 font-normal">/mo</span></p>
            </div>
          </div>
          <ul className="space-y-2 mb-5">
            {PLAN_FEATURES.free.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                <CheckCircle size={14} className="text-gray-300 mt-0.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
          <div className="py-2.5 text-center text-sm text-gray-400 border border-gray-200 rounded-xl">Current free plan</div>
        </div>

        {/* Basic */}
        <div className="bg-white rounded-2xl border-2 border-indigo-500 p-5 relative">
          <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-indigo-600 text-white text-xs font-bold px-3 py-1 rounded-full">
            POPULAR
          </div>
          <div className="flex items-center gap-2 mb-3">
            <Zap className="text-indigo-500" size={24} />
            <div>
              <h3 className="font-bold text-gray-900">Basic</h3>
              <p className="text-2xl font-bold text-indigo-700">
                रू {plans?.basic?.price || 499}<span className="text-sm text-gray-400 font-normal">/mo</span>
              </p>
            </div>
          </div>
          <ul className="space-y-2 mb-5">
            {PLAN_FEATURES.basic.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                <CheckCircle size={14} className="text-indigo-400 mt-0.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
          <button
            onClick={() => handleSubscribe('basic')}
            disabled={!!paying || status?.plan === 'basic'}
            className="w-full py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-semibold hover:bg-indigo-700 transition disabled:opacity-60"
          >
            {paying === 'basic' ? 'Redirecting to eSewa...' : status?.plan === 'basic' ? 'Current Plan' : 'Pay with eSewa'}
          </button>
        </div>

        {/* Pro */}
        <div className="bg-white rounded-2xl border border-gray-200 p-5">
          <div className="flex items-center gap-2 mb-3">
            <Crown className="text-yellow-500" size={24} />
            <div>
              <h3 className="font-bold text-gray-900">Pro</h3>
              <p className="text-2xl font-bold text-yellow-600">
                रू {plans?.pro?.price || 999}<span className="text-sm text-gray-400 font-normal">/mo</span>
              </p>
            </div>
          </div>
          <ul className="space-y-2 mb-5">
            {PLAN_FEATURES.pro.map((f) => (
              <li key={f} className="flex items-start gap-2 text-sm text-gray-600">
                <CheckCircle size={14} className="text-yellow-400 mt-0.5 shrink-0" />
                {f}
              </li>
            ))}
          </ul>
          <button
            onClick={() => handleSubscribe('pro')}
            disabled={!!paying || status?.plan === 'pro'}
            className="w-full py-2.5 bg-yellow-500 text-white rounded-xl text-sm font-semibold hover:bg-yellow-600 transition disabled:opacity-60"
          >
            {paying === 'pro' ? 'Redirecting to eSewa...' : status?.plan === 'pro' ? 'Current Plan' : 'Pay with eSewa'}
          </button>
        </div>
      </div>

      <p className="mt-6 text-center text-xs text-gray-400">
        Payments processed securely via eSewa. Subscriptions renew monthly. Cancel anytime.
      </p>
    </div>
  );
}
