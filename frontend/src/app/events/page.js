'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit3, CalendarDays, MapPin, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Textarea from '@/components/ui/Textarea';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { stagger, staggerItem } from '@/styles/animations';
import { daysUntil, formatDate } from '@/lib/utils';

export default function EventsPage() {
  const { t } = useLanguage();
  const { data, mutate } = useApi('/events/index.php');
  const [showModal, setShowModal] = useState(false);
  const [editEvent, setEditEvent] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', event_date: '', location: '' });

  const events = data?.data || [];
  const upcoming = events.filter(e => new Date(e.event_date) >= new Date(new Date().toDateString()));
  const past = events.filter(e => new Date(e.event_date) < new Date(new Date().toDateString()));

  const openCreate = () => {
    setEditEvent(null);
    setForm({ name: '', description: '', event_date: '', location: '' });
    setShowModal(true);
  };

  const openEdit = (e, evt) => {
    e.stopPropagation();
    e.preventDefault();
    setEditEvent(evt);
    setForm({ name: evt.name, description: evt.description || '', event_date: evt.event_date, location: evt.location || '' });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.event_date) return toast.error('Name and date required');
    try {
      if (editEvent) {
        await api.put('/events/update.php', { id: editEvent.id, ...form });
      } else {
        await api.post('/events/index.php', form);
      }
      mutate();
      setShowModal(false);
      toast.success(t('success'));
    } catch (e) {}
  };

  const deleteEvent = async (e, id) => {
    e.stopPropagation();
    e.preventDefault();
    if (!confirm(t('confirm_delete'))) return;
    try {
      await api.delete('/events/delete.php', { data: { id } });
      mutate();
      toast.success(t('success'));
    } catch (e) {}
  };

  const renderEvent = (event) => {
    const days = daysUntil(event.event_date);
    return (
      <motion.div key={event.id} variants={staggerItem}>
        <Link href={`/events/${event.id}`}>
          <Card animate={false} className="hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <p className="font-medium text-gray-900 dark:text-gray-100">{event.name}</p>
                  {days === 0 && <Badge variant="warning">{t('today')}</Badge>}
                  {days > 0 && <Badge variant="primary">{days} {t('days_left')}</Badge>}
                  {days < 0 && <Badge>{t('past')}</Badge>}
                </div>
                <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
                  <span className="flex items-center gap-1"><CalendarDays size={12} />{formatDate(event.event_date)}</span>
                  {event.location && <span className="flex items-center gap-1"><MapPin size={12} />{event.location}</span>}
                </div>
                {event.description && <p className="text-xs text-gray-500 mt-1 line-clamp-2">{event.description}</p>}
              </div>
              <div className="flex items-center gap-1 ml-2">
                <button onClick={(e) => openEdit(e, event)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                  <Edit3 size={14} className="text-gray-400" />
                </button>
                <button onClick={(e) => deleteEvent(e, event.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                  <Trash2 size={14} className="text-red-400" />
                </button>
                <ChevronRight size={16} className="text-gray-300" />
              </div>
            </div>
          </Card>
        </Link>
      </motion.div>
    );
  };

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={t('events_title')} actions={
          <button onClick={openCreate} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <Plus size={20} className="text-blue-500" />
          </button>
        } />
        <div className="p-4 space-y-6">
          {events.length === 0 ? (
            <EmptyState icon={CalendarDays} title={t('no_data')} action={<Button onClick={openCreate}>{t('add_event')}</Button>} />
          ) : (
            <>
              {upcoming.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{t('upcoming_events')}</h3>
                  <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
                    {upcoming.map(renderEvent)}
                  </motion.div>
                </div>
              )}
              {past.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-2">{t('past')}</h3>
                  <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
                    {past.map(renderEvent)}
                  </motion.div>
                </div>
              )}
            </>
          )}
        </div>

        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editEvent ? t('edit') : t('add_event')}>
          <div className="space-y-4">
            <Input label={t('event_name')} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Input label={t('event_date')} type="date" value={form.event_date} onChange={e => setForm({ ...form, event_date: e.target.value })} />
            <Input label={t('event_location')} value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
            <Textarea label={t('event_description')} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <Button className="w-full" onClick={handleSave}>{t('save')}</Button>
          </div>
        </Modal>
      </PageWrapper>
    </AuthGuard>
  );
}
