'use client';
import { motion } from 'framer-motion';
import { Globe, Moon, Sun, User, LogOut, ChevronRight, Coins } from 'lucide-react';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import useAuth from '@/hooks/useAuth';
import useTheme from '@/hooks/useTheme';
import useLanguage from '@/hooks/useLanguage';
import useCurrency from '@/hooks/useCurrency';
import { CURRENCIES } from '@/context/CurrencyContext';
import { stagger, staggerItem } from '@/styles/animations';

export default function SettingsPage() {
  const { user, signout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const { t, lang, switchLanguage } = useLanguage();
  const { currency, setCurrency } = useCurrency();

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={t('settings')} showBack />
        <div className="p-4 space-y-6">
          {/* Profile Section */}
          <motion.div variants={staggerItem} initial="initial" animate="animate">
            <Card className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-full bg-blue-500 flex items-center justify-center">
                <span className="text-xl font-bold text-white">{user?.name?.charAt(0)?.toUpperCase()}</span>
              </div>
              <div>
                <p className="font-semibold text-gray-900 dark:text-gray-100">{user?.name}</p>
                <p className="text-sm text-gray-500 dark:text-gray-400">{user?.email}</p>
              </div>
            </Card>
          </motion.div>

          {/* Language Setting */}
          <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 px-1">{t('language')}</h3>
            <Card animate={false}>
              <div className="flex items-center gap-3 mb-3">
                <Globe size={20} className="text-blue-500" />
                <span className="font-medium text-gray-900 dark:text-gray-100">{t('language')}</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{t('language_description')}</p>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => switchLanguage('en')}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${lang === 'en' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}
                >
                  <span className="text-2xl block mb-1">🇬🇧</span>
                  <span className={`text-sm font-medium ${lang === 'en' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}>{t('english')}</span>
                </button>
                <button
                  onClick={() => switchLanguage('ta')}
                  className={`p-3 rounded-xl border-2 text-center transition-all ${lang === 'ta' ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}
                >
                  <span className="text-2xl block mb-1">🇮🇳</span>
                  <span className={`text-sm font-medium ${lang === 'ta' ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}>{t('thanglish')}</span>
                </button>
              </div>
            </Card>
          </motion.div>

          {/* Currency Setting */}
          <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 px-1">{t('currency')}</h3>
            <Card animate={false}>
              <div className="flex items-center gap-3 mb-3">
                <Coins size={20} className="text-green-500" />
                <span className="font-medium text-gray-900 dark:text-gray-100">{t('currency')}</span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-3">{t('currency_description')}</p>
              <div className="grid grid-cols-3 gap-2">
                {CURRENCIES.map(c => (
                  <button
                    key={c.code}
                    onClick={() => setCurrency(c.code)}
                    className={`p-2 rounded-xl border-2 text-center transition-all ${currency === c.code ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}`}
                  >
                    <span className="text-lg block">{c.symbol}</span>
                    <span className={`text-[10px] font-medium ${currency === c.code ? 'text-blue-600 dark:text-blue-400' : 'text-gray-700 dark:text-gray-300'}`}>{c.code}</span>
                  </button>
                ))}
              </div>
            </Card>
          </motion.div>

          {/* Theme Setting */}
          <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 px-1">{t('theme')}</h3>
            <Card animate={false} onClick={toggleTheme} className="cursor-pointer">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {isDark ? <Moon size={20} className="text-purple-500" /> : <Sun size={20} className="text-yellow-500" />}
                  <span className="font-medium text-gray-900 dark:text-gray-100">{isDark ? t('dark_mode') : t('light_mode')}</span>
                </div>
                <div className={`w-11 h-6 rounded-full p-0.5 transition-colors ${isDark ? 'bg-blue-500' : 'bg-gray-300'}`}>
                  <div className={`w-5 h-5 rounded-full bg-white shadow transition-transform ${isDark ? 'translate-x-5' : 'translate-x-0'}`} />
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Sign Out */}
          <motion.div variants={staggerItem} initial="initial" animate="animate">
            <button
              onClick={signout}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 font-medium hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors"
            >
              <LogOut size={18} />
              {t('sign_out')}
            </button>
          </motion.div>
        </div>
      </PageWrapper>
    </AuthGuard>
  );
}
