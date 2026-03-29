'use client';
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { NOTE_COLORS } from '@/config/constants';

export default function NoteDetailClient() {
  const { id } = useParams();
  const router = useRouter();
  const { t } = useLanguage();
  const { data } = useApi('/notes/index.php');
  const [form, setForm] = useState({ title: '', content: '', color: '#ffffff' });

  const note = data?.data?.find(n => String(n.id) === String(id));

  useEffect(() => {
    if (note) setForm({ title: note.title, content: note.content || '', color: note.color || '#ffffff' });
  }, [note]);

  const handleSave = async () => {
    if (!form.title.trim()) return toast.error('Title required');
    try {
      await api.put('/notes/update.php', { id: parseInt(id), ...form });
      toast.success(t('success'));
      router.back();
    } catch (e) {}
  };

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={t('notes_title')} showBack actions={
          <Button size="sm" onClick={handleSave}>{t('save')}</Button>
        } />
        <div className="p-4 space-y-4">
          <Input label={t('note_title')} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
          <Textarea label={t('note_content')} value={form.content} onChange={e => setForm({ ...form, content: e.target.value })} rows={12} />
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
        </div>
      </PageWrapper>
    </AuthGuard>
  );
}
