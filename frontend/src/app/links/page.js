'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit3, ExternalLink, Link2 } from 'lucide-react';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { stagger, staggerItem } from '@/styles/animations';

export default function LinksPage() {
  const { t } = useLanguage();
  const { data, mutate } = useApi('/links/index.php');
  const [showModal, setShowModal] = useState(false);
  const [editLink, setEditLink] = useState(null);
  const [form, setForm] = useState({ title: '', url: '', category: '', description: '' });
  const [filter, setFilter] = useState('');

  const links = data?.data || [];
  const categories = [...new Set(links.map(l => l.category).filter(Boolean))];
  const filtered = filter ? links.filter(l => l.category === filter) : links;

  const openCreate = () => {
    setEditLink(null);
    setForm({ title: '', url: '', category: '', description: '' });
    setShowModal(true);
  };

  const openEdit = (link) => {
    setEditLink(link);
    setForm({ title: link.title, url: link.url, category: link.category || '', description: link.description || '' });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim() || !form.url.trim()) return toast.error('Title and URL required');
    try {
      if (editLink) {
        await api.put('/links/update.php', { id: editLink.id, ...form });
      } else {
        await api.post('/links/index.php', form);
      }
      mutate();
      setShowModal(false);
      toast.success(t('success'));
    } catch (e) {}
  };

  const deleteLink = async (id) => {
    if (!confirm(t('confirm_delete'))) return;
    try {
      await api.delete('/links/delete.php', { data: { id } });
      mutate();
      toast.success(t('success'));
    } catch (e) {}
  };

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={t('links_title')} actions={
          <button onClick={openCreate} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <Plus size={20} className="text-blue-500" />
          </button>
        } />
        <div className="p-4 space-y-4">
          {/* Category Filter */}
          {categories.length > 0 && (
            <div className="flex gap-2 overflow-x-auto pb-1">
              <button
                onClick={() => setFilter('')}
                className={`px-3 py-1 text-xs rounded-full whitespace-nowrap ${!filter ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
              >
                All
              </button>
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setFilter(cat)}
                  className={`px-3 py-1 text-xs rounded-full whitespace-nowrap ${filter === cat ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          )}

          {filtered.length === 0 ? (
            <EmptyState icon={Link2} title={t('no_data')} action={<Button onClick={openCreate}>{t('add_link')}</Button>} />
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
              {filtered.map(link => (
                <motion.div key={link.id} variants={staggerItem}>
                  <Card animate={false}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="font-medium text-sm text-gray-900 dark:text-gray-100 truncate">{link.title}</p>
                          {link.category && <Badge>{link.category}</Badge>}
                        </div>
                        <p className="text-xs text-blue-500 truncate">{link.url}</p>
                        {link.description && <p className="text-xs text-gray-500 mt-1">{link.description}</p>}
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        <a href={link.url} target="_blank" rel="noopener noreferrer" className="p-1.5 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20">
                          <ExternalLink size={14} className="text-blue-500" />
                        </a>
                        <button onClick={() => openEdit(link)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                          <Edit3 size={14} className="text-gray-400" />
                        </button>
                        <button onClick={() => deleteLink(link.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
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

        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editLink ? t('edit') : t('add_link')}>
          <div className="space-y-4">
            <Input label={t('link_title')} value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
            <Input label={t('link_url')} value={form.url} onChange={e => setForm({ ...form, url: e.target.value })} placeholder="https://" />
            <Input label={t('link_category')} value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} placeholder="e.g. Dev, Design, News" />
            <Input label={t('event_description')} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <Button className="w-full" onClick={handleSave}>{t('save')}</Button>
          </div>
        </Modal>
      </PageWrapper>
    </AuthGuard>
  );
}
