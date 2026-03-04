'use client';
import { Moon, Sun, Settings, ArrowLeft } from 'lucide-react';
import { useRouter } from 'next/navigation';
import useTheme from '@/hooks/useTheme';
import useLanguage from '@/hooks/useLanguage';
import Link from 'next/link';

export default function Header({ title, showBack = false, actions }) {
  const { isDark, toggleTheme } = useTheme();
  const { t } = useLanguage();
  const router = useRouter();

  return (
    <header className="sticky top-0 z-40 bg-white/80 dark:bg-gray-900/80 backdrop-blur-lg border-b border-gray-200 dark:border-gray-800">
      <div className="flex items-center justify-between px-4 h-14">
        <div className="flex items-center gap-3">
          {showBack && (
            <button onClick={() => router.back()} className="p-1 -ml-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              <ArrowLeft size={20} className="text-gray-600 dark:text-gray-400" />
            </button>
          )}
          <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{title}</h1>
        </div>
        <div className="flex items-center gap-2">
          {actions}
          <button onClick={toggleTheme} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            {isDark ? <Sun size={20} className="text-gray-400" /> : <Moon size={20} className="text-gray-600" />}
          </button>
          <Link href="/settings" className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
            <Settings size={20} className="text-gray-600 dark:text-gray-400" />
          </Link>
        </div>
      </div>
    </header>
  );
}
