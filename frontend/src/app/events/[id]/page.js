'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { motion } from 'framer-motion';
import { Plus, Check, Square, Trash2, CalendarDays, MapPin } from 'lucide-react';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { formatDate, daysUntil } from '@/lib/utils';
import { stagger, staggerItem } from '@/styles/animations';

export default function EventDetailPage() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { data: eventData } = useApi(`/events/index.php`);
  const { data: itemsData, mutate: mutateItems } = useApi(`/events/items.php?event_id=${id}`);
  const [newItem, setNewItem] = useState('');

  const event = eventData?.data?.find(e => String(e.id) === String(id));
  const items = itemsData?.data || [];
  const checkedCount = items.filter(i => i.is_checked == 1).length;

  const addItem = async () => {
    if (!newItem.trim()) return;
    try {
      await api.post('/events/items.php', { event_id: parseInt(id), name: newItem.trim() });
      setNewItem('');
      mutateItems();
    } catch (e) {}
  };

  const toggleItem = async (item) => {
    try {
      await api.put('/events/items.php', { id: item.id, is_checked: item.is_checked == 1 ? 0 : 1 });
      mutateItems();
    } catch (e) {}
  };

  const deleteItem = async (itemId) => {
    try {
      await api.delete('/events/items.php', { data: { id: itemId } });
      mutateItems();
    } catch (e) {}
  };

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={event?.name || t('events_title')} showBack />
        <div className="p-4 space-y-4">
          {event && (
            <Card animate={false}>
              <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">{event.name}</h2>
              <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400 mb-2">
                <span className="flex items-center gap-1"><CalendarDays size={14} />{formatDate(event.event_date)}</span>
                {event.location && <span className="flex items-center gap-1"><MapPin size={14} />{event.location}</span>}
              </div>
              {event.description && <p className="text-sm text-gray-600 dark:text-gray-400">{event.description}</p>}
              {daysUntil(event.event_date) >= 0 && (
                <p className="text-sm font-medium text-blue-500 mt-2">{daysUntil(event.event_date)} {t('days_left')}</p>
              )}
            </Card>
          )}

          {/* Checklist */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('checklist')}</h3>
              <span className="text-xs text-gray-500">{checkedCount}/{items.length}</span>
            </div>

            {items.length > 0 && (
              <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-3">
                <div className="h-full bg-green-500 rounded-full transition-all" style={{ width: items.length > 0 ? `${(checkedCount / items.length) * 100}%` : '0%' }} />
              </div>
            )}

            <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
              {items.map(item => (
                <motion.div key={item.id} variants={staggerItem}>
                  <div className="flex items-center gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg border border-gray-100 dark:border-gray-700">
                    <button onClick={() => toggleItem(item)}>
                      {item.is_checked == 1 ? (
                        <div className="w-5 h-5 rounded bg-green-500 flex items-center justify-center">
                          <Check size={12} className="text-white" />
                        </div>
                      ) : (
                        <Square size={20} className="text-gray-300 dark:text-gray-600" />
                      )}
                    </button>
                    <span className={`flex-1 text-sm ${item.is_checked == 1 ? 'line-through text-gray-400' : 'text-gray-900 dark:text-gray-100'}`}>
                      {item.name}
                    </span>
                    <button onClick={() => deleteItem(item.id)} className="p-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded">
                      <Trash2 size={14} className="text-red-400" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </motion.div>

            <div className="flex gap-2 mt-3">
              <Input
                value={newItem}
                onChange={e => setNewItem(e.target.value)}
                placeholder={t('add_item')}
                onKeyDown={e => e.key === 'Enter' && addItem()}
                className="flex-1"
              />
              <Button onClick={addItem} size="md"><Plus size={18} /></Button>
            </div>
          </div>
        </div>
      </PageWrapper>
    </AuthGuard>
  );
}
