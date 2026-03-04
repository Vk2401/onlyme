'use client';
import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Check, Circle, Trash2, Edit3, Flame } from 'lucide-react';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Select from '@/components/ui/Select';
import EmptyState from '@/components/ui/EmptyState';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { stagger, staggerItem } from '@/styles/animations';

export default function TasksPage() {
  const { t } = useLanguage();
  const { data, mutate } = useApi('/tasks/index.php?today=1');
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState(null);
  const [form, setForm] = useState({ name: '', description: '', frequency: 'daily' });

  const tasks = data?.data || [];

  const openCreate = () => {
    setEditTask(null);
    setForm({ name: '', description: '', frequency: 'daily' });
    setShowModal(true);
  };

  const openEdit = (task) => {
    setEditTask(task);
    setForm({ name: task.name, description: task.description || '', frequency: task.frequency });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return toast.error('Task name required');
    try {
      if (editTask) {
        await api.put('/tasks/update.php', { id: editTask.id, ...form });
        toast.success(t('success'));
      } else {
        await api.post('/tasks/index.php', form);
        toast.success(t('success'));
      }
      mutate();
      setShowModal(false);
    } catch (e) {}
  };

  const toggleComplete = async (taskId) => {
    try {
      await api.post('/tasks/logs.php', { task_id: taskId });
      mutate();
    } catch (e) {}
  };

  const deleteTask = async (taskId) => {
    if (!confirm(t('confirm_delete'))) return;
    try {
      await api.delete('/tasks/delete.php', { data: { id: taskId } });
      mutate();
      toast.success(t('success'));
    } catch (e) {}
  };

  const completedCount = tasks.filter(t => t.completed == 1).length;

  return (
    <AuthGuard>
      <PageWrapper>
        <Header
          title={t('tasks_title')}
          actions={
            <button onClick={openCreate} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              <Plus size={20} className="text-blue-500" />
            </button>
          }
        />
        <div className="p-4 space-y-4">
          {/* Progress */}
          {tasks.length > 0 && (
            <Card animate={false}>
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">{t('today')}</span>
                <span className="text-sm font-medium text-gray-900 dark:text-gray-100">
                  {completedCount}/{tasks.length} {t('tasks_completed')}
                </span>
              </div>
              <div className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-blue-500 rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: tasks.length > 0 ? `${(completedCount / tasks.length) * 100}%` : '0%' }}
                  transition={{ duration: 0.5 }}
                />
              </div>
            </Card>
          )}

          {/* Task List */}
          {tasks.length === 0 ? (
            <EmptyState icon={Check} title={t('no_data')} action={<Button onClick={openCreate}>{t('add_task')}</Button>} />
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
              {tasks.map(task => (
                <motion.div key={task.id} variants={staggerItem}>
                  <Card animate={false} className="flex items-center gap-3">
                    <button onClick={() => toggleComplete(task.id)} className="flex-shrink-0">
                      {task.completed == 1 ? (
                        <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center">
                          <Check size={14} className="text-white" />
                        </div>
                      ) : (
                        <Circle size={24} className="text-gray-300 dark:text-gray-600" />
                      )}
                    </button>
                    <div className="flex-1 min-w-0">
                      <p className={`text-sm font-medium ${task.completed == 1 ? 'line-through text-gray-400' : 'text-gray-900 dark:text-gray-100'}`}>
                        {task.name}
                      </p>
                      {task.description && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 truncate">{task.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400">
                        {task.frequency}
                      </span>
                      <button onClick={() => openEdit(task)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                        <Edit3 size={14} className="text-gray-400" />
                      </button>
                      <button onClick={() => deleteTask(task.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                        <Trash2 size={14} className="text-red-400" />
                      </button>
                    </div>
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Add/Edit Modal */}
        <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editTask ? t('edit') + ' ' + t('nav_tasks') : t('add_task')}>
          <div className="space-y-4">
            <Input label={t('task_name')} value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder={t('task_name')} />
            <Input label={t('task_description')} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} placeholder={t('task_description')} />
            <Select
              label={t('task_frequency')}
              value={form.frequency}
              onChange={e => setForm({ ...form, frequency: e.target.value })}
              options={[
                { value: 'daily', label: t('daily') },
                { value: 'weekly', label: t('weekly') },
                { value: 'monthly', label: t('monthly') },
                { value: 'one_time', label: t('one_time') },
              ]}
            />
            <Button className="w-full" onClick={handleSave}>{t('save')}</Button>
          </div>
        </Modal>
      </PageWrapper>
    </AuthGuard>
  );
}
