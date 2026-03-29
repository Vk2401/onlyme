'use client';
import { motion } from 'framer-motion';
import { ListChecks, Wallet, CalendarDays, Plus, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import useAuth from '@/hooks/useAuth';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import useCurrency from '@/hooks/useCurrency';
import { stagger, staggerItem } from '@/styles/animations';

function getGreetingKey() {
  const h = new Date().getHours();
  if (h < 12) return 'greeting_morning';
  if (h < 18) return 'greeting_afternoon';
  return 'greeting_evening';
}

export default function HomePage() {
  const { user } = useAuth();
  const { t } = useLanguage();
  const { formatCurrency } = useCurrency();
  const { data: tasks } = useApi('/tasks/index.php?today=1');
  const { data: debts } = useApi('/debts/index.php');
  const { data: events } = useApi('/events/index.php?upcoming=1');

  const quickLinks = [
    { label: t('nav_tasks'), href: '/tasks', icon: ListChecks, color: 'bg-blue-500' },
    { label: t('nav_finance'), href: '/debts', icon: Wallet, color: 'bg-green-500' },
    { label: t('nav_events'), href: '/events', icon: CalendarDays, color: 'bg-purple-500' },
  ];

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={t('app_name')} />
        <div className="p-4 space-y-6">
          {/* Greeting */}
          <motion.div {...staggerItem}>
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {t(getGreetingKey())}, {user?.name?.split(' ')[0]} 👋
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mt-1">{t('dashboard_title')}</p>
          </motion.div>

          {/* Quick Actions */}
          <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-3 gap-3">
            {quickLinks.map(link => (
              <motion.div key={link.href} variants={staggerItem}>
                <Link href={link.href} className="flex flex-col items-center gap-2 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-100 dark:border-gray-700 hover:shadow-md transition-shadow">
                  <div className={`w-10 h-10 ${link.color} rounded-full flex items-center justify-center`}>
                    <link.icon size={20} className="text-white" />
                  </div>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">{link.label}</span>
                </Link>
              </motion.div>
            ))}
          </motion.div>

          {/* Today's Tasks */}
          <motion.div variants={staggerItem} initial="initial" animate="animate">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('today_tasks')}</h3>
              <Link href="/tasks" className="text-blue-500 text-sm flex items-center gap-1">
                View all <ChevronRight size={14} />
              </Link>
            </div>
            {tasks?.data?.length > 0 ? (
              <div className="space-y-2">
                {tasks.data.slice(0, 5).map(task => (
                  <Card key={task.id} className="flex items-center justify-between">
                    <span className={`text-sm ${task.completed ? 'line-through text-gray-400' : 'text-gray-900 dark:text-gray-100'}`}>{task.name}</span>
                    {task.completed && <span className="text-xs text-green-500">{t('completed')}</span>}
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="text-center text-gray-400 dark:text-gray-500 text-sm py-6">{t('no_data')}</Card>
            )}
          </motion.div>

          {/* Upcoming Events */}
          <motion.div variants={staggerItem} initial="initial" animate="animate">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('upcoming_events')}</h3>
              <Link href="/events" className="text-blue-500 text-sm flex items-center gap-1">
                View all <ChevronRight size={14} />
              </Link>
            </div>
            {events?.data?.length > 0 ? (
              <div className="space-y-2">
                {events.data.slice(0, 3).map(event => (
                  <Card key={event.id} className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{event.name}</p>
                      <p className="text-xs text-gray-500">{event.event_date}</p>
                    </div>
                  </Card>
                ))}
              </div>
            ) : (
              <Card className="text-center text-gray-400 dark:text-gray-500 text-sm py-6">{t('no_data')}</Card>
            )}
          </motion.div>

          {/* Debts Summary */}
          <motion.div variants={staggerItem} initial="initial" animate="animate">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('pending_debts')}</h3>
              <Link href="/debts" className="text-blue-500 text-sm flex items-center gap-1">
                View all <ChevronRight size={14} />
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <Card className="text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400">{t('total_owed')}</p>
                <p className="text-lg font-bold text-green-500 mt-1">
                  {formatCurrency(debts?.data?.filter(d => d.type === 'Owed')?.reduce((s, d) => s + Number(d.remaining || 0), 0) || 0)}
                </p>
              </Card>
              <Card className="text-center">
                <p className="text-xs text-gray-500 dark:text-gray-400">{t('total_owing')}</p>
                <p className="text-lg font-bold text-red-500 mt-1">
                  {formatCurrency(debts?.data?.filter(d => d.type === 'Owe')?.reduce((s, d) => s + Number(d.remaining || 0), 0) || 0)}
                </p>
              </Card>
            </div>
          </motion.div>
        </div>
      </PageWrapper>
    </AuthGuard>
  );
}
