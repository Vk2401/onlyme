'use client';
import { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { bottomNavItems, moreMenuItems } from '@/config/nav';
import useLanguage from '@/hooks/useLanguage';

export default function BottomNav() {
  const pathname = usePathname();
  const [showMore, setShowMore] = useState(false);
  const { t } = useLanguage();

  const navLabels = {
    'Home': 'nav_home',
    'Tasks': 'nav_tasks',
    'Finance': 'nav_finance',
    'Events': 'nav_events',
    'More': 'nav_more',
  };

  return (
    <>
      <AnimatePresence>
        {showMore && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm"
            onClick={() => setShowMore(false)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showMore && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
            className="fixed bottom-16 left-0 right-0 z-50 bg-white dark:bg-gray-800 rounded-t-2xl shadow-xl border-t border-gray-200 dark:border-gray-700 p-4"
          >
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100">{t('nav_more')}</h3>
              <button onClick={() => setShowMore(false)} className="p-1 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                <X size={20} className="text-gray-500" />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3">
              {moreMenuItems.map(item => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setShowMore(false)}
                  className="flex flex-col items-center gap-2 p-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                >
                  <div className={`w-12 h-12 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center`}>
                    <item.icon size={22} className={item.color} />
                  </div>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{item.label}</span>
                </Link>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <nav className="fixed bottom-0 left-0 right-0 z-40 bg-white/90 dark:bg-gray-900/90 backdrop-blur-lg border-t border-gray-200 dark:border-gray-800 safe-area-bottom">
        <div className="flex items-center justify-around h-16 max-w-lg mx-auto">
          {bottomNavItems.map(item => {
            const isMore = item.href === '#more';
            const isActive = !isMore && (item.href === '/' ? pathname === '/' : pathname.startsWith(item.href));

            return isMore ? (
              <button
                key={item.href}
                onClick={() => setShowMore(!showMore)}
                className="flex flex-col items-center gap-0.5 px-3 py-1"
              >
                <item.icon size={22} className={showMore ? 'text-blue-500' : 'text-gray-400 dark:text-gray-500'} />
                <span className={`text-[10px] font-medium ${showMore ? 'text-blue-500' : 'text-gray-400 dark:text-gray-500'}`}>
                  {t(navLabels[item.label] || item.label)}
                </span>
              </button>
            ) : (
              <Link
                key={item.href}
                href={item.href}
                className="flex flex-col items-center gap-0.5 px-3 py-1 relative"
              >
                <item.icon size={22} className={isActive ? 'text-blue-500' : 'text-gray-400 dark:text-gray-500'} />
                <span className={`text-[10px] font-medium ${isActive ? 'text-blue-500' : 'text-gray-400 dark:text-gray-500'}`}>
                  {t(navLabels[item.label] || item.label)}
                </span>
                {isActive && (
                  <motion.div
                    layoutId="bottomNavIndicator"
                    className="absolute -top-0 left-3 right-3 h-0.5 bg-blue-500 rounded-full"
                  />
                )}
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
