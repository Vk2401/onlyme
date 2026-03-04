'use client';
import { useState, useRef } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Camera, X } from 'lucide-react';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { SNAPSHOT_CATEGORIES } from '@/config/constants';
import { API_URL } from '@/config/constants';
import { stagger, staggerItem } from '@/styles/animations';

export default function SnapshotsPage() {
  const { t } = useLanguage();
  const { data, mutate } = useApi('/snapshots/index.php');
  const [showUpload, setShowUpload] = useState(false);
  const [preview, setPreview] = useState(null);
  const [filter, setFilter] = useState('');
  const [uploading, setUploading] = useState(false);
  const [caption, setCaption] = useState('');
  const [category, setCategory] = useState('Other');
  const [viewImage, setViewImage] = useState(null);
  const fileRef = useRef(null);

  const snapshots = data?.data || [];
  const filtered = filter ? snapshots.filter(s => s.category === filter) : snapshots;
  const baseUrl = API_URL.replace('/api', '');

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview({ file, url: URL.createObjectURL(file) });
    setShowUpload(true);
  };

  const handleUpload = async () => {
    if (!preview?.file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('photo', preview.file);
      formData.append('category', category);
      formData.append('caption', caption);
      await api.post('/snapshots/upload.php', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      mutate();
      setShowUpload(false);
      setPreview(null);
      setCaption('');
      toast.success(t('success'));
    } catch (e) {} finally {
      setUploading(false);
    }
  };

  const deleteSnapshot = async (id) => {
    if (!confirm(t('confirm_delete'))) return;
    try {
      await api.delete('/snapshots/delete.php', { data: { id } });
      mutate();
      toast.success(t('success'));
    } catch (e) {}
  };

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={t('snapshots_title')} actions={
          <button onClick={() => fileRef.current?.click()} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <Plus size={20} className="text-blue-500" />
          </button>
        } />
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

        <div className="p-4 space-y-4">
          {/* Category Filter */}
          <div className="flex gap-2 overflow-x-auto pb-1">
            <button onClick={() => setFilter('')} className={`px-3 py-1 text-xs rounded-full whitespace-nowrap ${!filter ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
              All
            </button>
            {SNAPSHOT_CATEGORIES.map(cat => (
              <button key={cat} onClick={() => setFilter(cat)} className={`px-3 py-1 text-xs rounded-full whitespace-nowrap ${filter === cat ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}>
                {cat}
              </button>
            ))}
          </div>

          {/* Photo Grid */}
          {filtered.length === 0 ? (
            <EmptyState icon={Camera} title={t('no_photos')} action={<Button onClick={() => fileRef.current?.click()}>{t('upload_photo')}</Button>} />
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="grid grid-cols-3 gap-2">
              {filtered.map(snap => (
                <motion.div key={snap.id} variants={staggerItem} className="relative aspect-square group">
                  <img
                    src={`${baseUrl}/${snap.file_path}`}
                    alt={snap.caption || ''}
                    className="w-full h-full object-cover rounded-lg cursor-pointer"
                    onClick={() => setViewImage(snap)}
                  />
                  <button
                    onClick={() => deleteSnapshot(snap.id)}
                    className="absolute top-1 right-1 p-1 bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={12} className="text-white" />
                  </button>
                  {snap.caption && (
                    <div className="absolute bottom-0 left-0 right-0 p-1 bg-black/50 rounded-b-lg">
                      <p className="text-[10px] text-white truncate">{snap.caption}</p>
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Upload Modal */}
        <Modal isOpen={showUpload} onClose={() => { setShowUpload(false); setPreview(null); }} title={t('upload_photo')}>
          <div className="space-y-4">
            {preview && (
              <img src={preview.url} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
            )}
            <Select
              label={t('category')}
              value={category}
              onChange={e => setCategory(e.target.value)}
              options={SNAPSHOT_CATEGORIES.map(c => ({ value: c, label: c }))}
            />
            <Input label="Caption" value={caption} onChange={e => setCaption(e.target.value)} placeholder="Optional caption" />
            <Button className="w-full" onClick={handleUpload} loading={uploading}>{t('upload_photo')}</Button>
          </div>
        </Modal>

        {/* View Image Modal */}
        {viewImage && (
          <div className="fixed inset-0 z-50 bg-black/90 flex items-center justify-center p-4" onClick={() => setViewImage(null)}>
            <button className="absolute top-4 right-4 p-2 text-white" onClick={() => setViewImage(null)}>
              <X size={24} />
            </button>
            <img src={`${baseUrl}/${viewImage.file_path}`} alt={viewImage.caption || ''} className="max-w-full max-h-[80vh] object-contain rounded-lg" />
            {viewImage.caption && (
              <p className="absolute bottom-8 text-white text-center">{viewImage.caption}</p>
            )}
          </div>
        )}
      </PageWrapper>
    </AuthGuard>
  );
}
