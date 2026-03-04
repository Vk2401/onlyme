'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit3, Pin, PinOff, StickyNote } from 'lucide-react';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { NOTE_COLORS } from '@/config/constants';
import { stagger, staggerItem } from '@/styles/animations';
import { truncate } from '@/lib/utils';

export default function NotesPage() {
  const { t } = useLanguage();
  const { data, mutate } = useApi('/notes/index.php');
  const [showModal, setShowModal] = useState(false);
  const [editNote, setEditNote] = useState(null);
  const [form, setForm] = useState({ title: '', content: '', color: '#ffffff' });

  const notes = data?.data || [];

  const openCreate = () => {
    setEditNote(null);
    setForm({ title: '', content: '', color: '#ffffff' });
    setShowModal(true);
  };

  const openEdit = (note) => {
    setEditNote(note);
    setForm({ title: note.title, content: note.content || '', color: note.color || '#ffffff' });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return toast.error('Title required');
    try {
      if (editNote) {
        await api.put('/notes/update.php', { id: editNote.id, ...form });
      } else {
        await api.post('/notes/index.php', form);
      }
      mutate();
      setShowModal(false);
      toast.success(t('success'));
    } catch (e) {}
  };

  const togglePin = async (note) => {
    try {
      await api.put('/notes/update.php', { id: note.id, is_pinned: note.is_pinned == 1 ? 0 : 1 });
      mutate();
    } catch (e) {}
  };

  const deleteNote = async (id) => {
    if (!confirm(t('confirm_delete'))) return;
    try {
      await api.delete('/notes/delete.php', { data: { id } });
      mutate();
      toast.success(t('success'));
    } catch (e) {}
  };

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={t('notes_title')} actions={
          <button onClick={openCreate} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <Plus size={20} className="text-blue-500" />
          </button>
        } />
        <div className="p-4">
          {notes.length === 0 ? (
            <EmptyState icon={StickyNote} title={t('no_data')} action={<Button onClick={openCreate}>{t('add_note')}</Button>} />
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-2 gap-3">
              {notes.map(note => (
                <motion.div key={note.id} variants={staggerItem}>
                  <div
                    className="rounded-xl p-3 border border-gray-100 dark:border-gray-700 min-h-[120px] flex flex-col cursor-pointer hover:shadow-md transition-shadow"
                    style={{ backgroundColor: note.color === '#ffffff' ? undefined : note.color + '30' }}
                    onClick={() => openEdit(note)}
                  >
                    <div className="flex items-start justify-between mb-1">
                      <div className="flex items-center gap-1">
                        {note.is_pinned == 1 && <Pin size={12} className="text-blue-500" />}
                        <p className="font-medium text-sm text-gray-900 dark:text-gray-100 line-clamp-1">{note.title}</p>
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 dark:text-gray-400 flex-1 line-clamp-4">{note.content}</p>
                    <div className="flex items-center justify-end gap-1 mt-2">
                      <button onClick={(e) => { e.stopPropagation(); togglePin(note); }} className="p-1 rounded hover:bg-white/50">
                        {note.is_pinned == 1 ? <PinOff size={12} className="text-blue-500" /> : <Pin size={12} className="text-gray-400" />}
                      </button>
                      <button onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }} className="p-1 rounded hover:bg-red-50">
                        <Trash2 size={12} className="text-red-400" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editNote ? t('edit') : t('add_note')}>
          <div className="space-y-4">
            <Input label={t('note_title')} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <Textarea label={t('note_content')} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={6} />
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Color</label>
              <div className="flex gap-2">
                {NOTE_COLORS.map(color => (
                  <button
                    key={color}
                    onClick={() => setForm({ ...form, color })}
                    className={`w-8 h-8 rounded-full border-2 transition-all ${form.color === color ? 'border-blue-500 scale-110' : 'border-gray-200 dark:border-gray-600'}`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
            <Button className="w-full" onClick={handleSave}>{t('save')}</Button>
          </div>
        </Modal>
      </PageWrapper>
    </AuthGuard>
  );
}
