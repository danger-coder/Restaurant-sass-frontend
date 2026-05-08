'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

// Root redirect: public users → /home (restaurant website)
// Logged-in managers → /dashboard
export default function RootPage() {
  const router = useRouter();
  useEffect(() => {
    try {
      const token = localStorage.getItem('token');
      router.replace(token ? '/dashboard' : '/home');
    } catch {
      router.replace('/home');
    }
  }, [router]);
  return null;
}

