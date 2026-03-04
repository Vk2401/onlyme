'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Heart, TrendingUp } from 'lucide-react';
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
import { formatDate } from '@/lib/utils';

export default function HealthPage() {
  const { t } = useLanguage();
  const { data, mutate } = useApi('/health/measurements.php');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    body_weight: '', height: '', chest: '', waist: '', hips: '', biceps: '', notes: '', measured_at: new Date().toISOString().split('T')[0]
  });

  const measurements = data?.data || [];
  const latest = measurements[0];

  const openCreate = () => {
    setForm({
      body_weight: '', height: '', chest: '', waist: '', hips: '', biceps: '', notes: '',
      measured_at: new Date().toISOString().split('T')[0]
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    try {
      const payload = {};
      Object.entries(form).forEach(([k, v]) => { if (v !== '') payload[k] = v; });
      await api.post('/health/measurements.php', payload);
      mutate();
      setShowModal(false);
      toast.success(t('success'));
    } catch (e) {}
  };

  const fields = [
    { key: 'body_weight', label: t('body_weight'), unit: 'kg' },
    { key: 'height', label: t('height'), unit: 'cm' },
    { key: 'chest', label: t('chest'), unit: 'cm' },
    { key: 'waist', label: t('waist'), unit: 'cm' },
    { key: 'hips', label: t('hips'), unit: 'cm' },
    { key: 'biceps', label: t('biceps'), unit: 'cm' },
  ];

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={t('health_title')} actions={
          <button onClick={openCreate} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <Plus size={20} className="text-blue-500" />
          </button>
        } />
        <div className="p-4 space-y-4">
          {/* Latest Stats */}
          {latest && (
            <Card animate={false}>
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp size={18} className="text-blue-500" />
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('measurements')}</h3>
                <span className="text-xs text-gray-500 ml-auto">{formatDate(latest.measured_at)}</span>
              </div>
              <div className="grid grid-cols-3 gap-3">
                {fields.map(f => latest[f.key] && (
                  <div key={f.key} className="text-center p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                    <p className="text-xs text-gray-500">{f.label}</p>
                    <p className="text-lg font-bold text-gray-900 dark:text-gray-100">{latest[f.key]}</p>
                    <p className="text-[10px] text-gray-400">{f.unit}</p>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {/* History */}
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">{t('progress')}</h3>
          {measurements.length === 0 ? (
            <EmptyState icon={Heart} title={t('no_data')} action={<Button onClick={openCreate}>{t('add_measurement')}</Button>} />
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
              {measurements.map(m => (
                <motion.div key={m.id} variants={staggerItem}>
                  <Card animate={false} className="py-3">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-xs font-medium text-gray-500">{formatDate(m.measured_at)}</span>
                    </div>
                    <div className="flex gap-3 text-xs overflow-x-auto">
                      {fields.map(f => m[f.key] && (
                        <span key={f.key} className="whitespace-nowrap text-gray-600 dark:text-gray-400">
                          {f.label}: <strong className="text-gray-900 dark:text-gray-100">{m[f.key]}{f.unit}</strong>
                        </span>
                      ))}
                    </div>
                    {m.notes && <p className="text-xs text-gray-500 mt-1">{m.notes}</p>}
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={t('add_measurement')}>
          <div className="space-y-4">
            <Input label={t('date')} type="date" value={form.measured_at} onChange={e => setForm({ ...form, measured_at: e.target.value })} />
            <div className="grid grid-cols-2 gap-3">
              {fields.map(f => (
                <Input key={f.key} label={`${f.label} (${f.unit})`} type="number" step="0.1" value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} />
              ))}
            </div>
            <Input label="Notes" value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
            <Button className="w-full" onClick={handleSave}>{t('save')}</Button>
          </div>
        </Modal>
      </PageWrapper>
    </AuthGuard>
  );
}
