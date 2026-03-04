'use client';
import { usePathname } from 'next/navigation';
import BottomNav from './BottomNav';
import useAuth from '@/hooks/useAuth';

const authPages = ['/signin', '/signup'];

export default function AppShell({ children }) {
  const pathname = usePathname();
  const { isAuthenticated } = useAuth();
  const isAuthPage = authPages.includes(pathname);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <main className="max-w-lg mx-auto">
        {children}
      </main>
      {isAuthenticated && !isAuthPage && <BottomNav />}
    </div>
  );
}
