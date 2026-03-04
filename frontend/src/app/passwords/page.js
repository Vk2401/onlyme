'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit3, Eye, EyeOff, Copy, Lock, Globe } from 'lucide-react';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { stagger, staggerItem } from '@/styles/animations';

export default function PasswordsPage() {
  const { t } = useLanguage();
  const { data, mutate } = useApi('/passwords/index.php');
  const [showModal, setShowModal] = useState(false);
  const [editPw, setEditPw] = useState(null);
  const [form, setForm] = useState({ site_name: '', username: '', password: '', url: '', notes: '' });
  const [visiblePasswords, setVisiblePasswords] = useState({});
  const [search, setSearch] = useState('');

  const passwords = data?.data || [];
  const filtered = search ? passwords.filter(p => p.site_name.toLowerCase().includes(search.toLowerCase()) || (p.username || '').toLowerCase().includes(search.toLowerCase())) : passwords;

  const openCreate = () => {
    setEditPw(null);
    setForm({ site_name: '', username: '', password: '', url: '', notes: '' });
    setShowModal(true);
  };

  const openEdit = (pw) => {
    setEditPw(pw);
    setForm({ site_name: pw.site_name, username: pw.username || '', password: pw.password || '', url: pw.url || '', notes: pw.notes || '' });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.site_name.trim() || !form.password.trim()) return toast.error('Site name and password required');
    try {
      if (editPw) {
        await api.put('/passwords/update.php', { id: editPw.id, ...form });
      } else {
        await api.post('/passwords/index.php', form);
      }
      mutate();
      setShowModal(false);
      toast.success(t('success'));
    } catch (e) {}
  };

  const deletePw = async (id) => {
    if (!confirm(t('confirm_delete'))) return;
    try {
      await api.delete('/passwords/delete.php', { data: { id } });
      mutate();
      toast.success(t('success'));
    } catch (e) {}
  };

  const toggleVisible = (id) => {
    setVisiblePasswords(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const copyPassword = (password) => {
    navigator.clipboard.writeText(password);
    toast.success(t('copied'));
  };

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={t('passwords_title')} actions={
          <button onClick={openCreate} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <Plus size={20} className="text-blue-500" />
          </button>
        } />
        <div className="p-4 space-y-4">
          {/* Search */}
          <Input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder={t('search') + '...'}
            className="text-sm"
          />

          {filtered.length === 0 ? (
            <EmptyState icon={Lock} title={t('no_data')} action={!search && <Button onClick={openCreate}>{t('add_password')}</Button>} />
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
              {filtered.map(pw => (
                <motion.div key={pw.id} variants={staggerItem}>
                  <Card animate={false}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-8 h-8 rounded-lg bg-gray-100 dark:bg-gray-700 flex items-center justify-center flex-shrink-0">
                            <Globe size={16} className="text-gray-500" />
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">{pw.site_name}</p>
                            {pw.username && <p className="text-xs text-gray-500 truncate">{pw.username}</p>}
                          </div>
                        </div>
                        <div className="flex items-center gap-2 mt-2 ml-10">
                          <code className="text-xs bg-gray-100 dark:bg-gray-900 px-2 py-1 rounded font-mono text-gray-700 dark:text-gray-300 flex-1 truncate">
                            {visiblePasswords[pw.id] ? pw.password : '••••••••'}
                          </code>
                          <button onClick={() => toggleVisible(pw.id)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                            {visiblePasswords[pw.id] ? <EyeOff size={14} className="text-gray-400" /> : <Eye size={14} className="text-gray-400" />}
                          </button>
                          <button onClick={() => copyPassword(pw.password)} className="p-1 rounded hover:bg-gray-100 dark:hover:bg-gray-700">
                            <Copy size={14} className="text-gray-400" />
                          </button>
                        </div>
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        <button onClick={() => openEdit(pw)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                          <Edit3 size={14} className="text-gray-400" />
                        </button>
                        <button onClick={() => deletePw(pw.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                          <Trash2 size={14} className="text-red-400" />
                        </button>
                      </div>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editPw ? t('edit') : t('add_password')}>
          <div className="space-y-4">
            <Input label={t('site_name')} value={form.site_name} onChange={e => setForm({ ...form, site_name: e.target.value })} placeholder="e.g. Netflix" />
            <Input label={t('username')} value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="email or username" />
            <Input label={t('password')} type="text" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            <Input label="URL" value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://..." />
            <Input label="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            <Button className="w-full" onClick={handleSave}>{t('save')}</Button>
          </div>
        </Modal>
      </PageWrapper>
    </AuthGuard>
  );
}
