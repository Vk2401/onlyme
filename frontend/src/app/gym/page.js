'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit3, Dumbbell, ChevronRight } from 'lucide-react';
import Link from 'next/link';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Modal from '@/components/ui/Modal';
import EmptyState from '@/components/ui/EmptyState';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { stagger, staggerItem } from '@/styles/animations';

export default function GymPage() {
  const { t } = useLanguage();
  const { data, mutate } = useApi('/gym/plans.php');
  const [showModal, setShowModal] = useState(false);
  const [editPlan, setEditPlan] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });

  const plans = data?.data || [];

  const openCreate = () => {
    setEditPlan(null);
    setForm({ name: '', description: '' });
    setShowModal(true);
  };

  const openEdit = (e, plan) => {
    e.preventDefault();
    e.stopPropagation();
    setEditPlan(plan);
    setForm({ name: plan.name, description: plan.description || '' });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Plan name required');
    try {
      if (editPlan) {
        await api.put('/gym/plans.php', { id: editPlan.id, ...form });
      } else {
        await api.post('/gym/plans.php', form);
      }
      mutate();
      setShowModal(false);
      toast.success(t('success'));
    } catch (e) {}
  };

  const deletePlan = async (e, id) => {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm(t('confirm_delete'))) return;
    try {
      await api.delete('/gym/plans.php', { data: { id } });
      mutate();
      toast.success(t('success'));
    } catch (e) {}
  };

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={t('gym_title')} actions={
          <button onClick={openCreate} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <Plus size={20} className="text-blue-500" />
          </button>
        } />
        <div className="p-4 space-y-4">
          {plans.length === 0 ? (
            <EmptyState icon={Dumbbell} title={t('no_data')} action={<Button onClick={openCreate}>{t('add_plan')}</Button>} />
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
              {plans.map(plan => (
                <motion.div key={plan.id} variants={staggerItem}>
                  <Link href={`/gym/${plan.id}`}>
                    <Card animate={false} className="hover:shadow-md transition-shadow">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2">
                            <Dumbbell size={18} className="text-orange-500" />
                            <p className="font-medium text-gray-900 dark:text-gray-100">{plan.name}</p>
                          </div>
                          {plan.description && <p className="text-xs text-gray-500 mt-1 ml-7">{plan.description}</p>}
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={(e) => openEdit(e, plan)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                            <Edit3 size={14} className="text-gray-400" />
                          </button>
                          <button onClick={(e) => deletePlan(e, plan.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                            <Trash2 size={14} className="text-red-400" />
                          </button>
                          <ChevronRight size={16} className="text-gray-300" />
                        </div>
                      </div>
                    </Card>
                  </Link>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editPlan ? t('edit') : t('add_plan')}>
          <div className="space-y-4">
            <Input label={t('plan_name')} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
            <Textarea label={t('event_description')} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <Button className="w-full" onClick={handleSave}>{t('save')}</Button>
          </div>
        </Modal>
      </PageWrapper>
    </AuthGuard>
  );
}
