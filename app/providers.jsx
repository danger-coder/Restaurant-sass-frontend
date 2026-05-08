'use client';
import { AuthProvider } from '@/contexts/AuthContext';
import { LanguageProvider } from '@/contexts/LanguageContext';
import { SocketProvider } from '@/contexts/SocketContext';

export function Providers({ children }) {
  return (
    <AuthProvider>
      <SocketProvider>
        <LanguageProvider>{children}</LanguageProvider>
      </SocketProvider>
    </AuthProvider>
  );
}
