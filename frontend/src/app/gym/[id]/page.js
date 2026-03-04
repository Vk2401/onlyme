'use client';
import { useState } from 'react';
import { useParams } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Edit3, Play, ChevronDown, ChevronUp, Dumbbell, BedDouble } from 'lucide-react';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Badge from '@/components/ui/Badge';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { stagger, staggerItem } from '@/styles/animations';

export default function GymPlanDetailPage() {
  const { id } = useParams();
  const { t } = useLanguage();
  const { data: plansData } = useApi('/gym/plans.php');
  const { data: daysData, mutate: mutateDays } = useApi(`/gym/days.php?plan_id=${id}`);
  const [expandedDay, setExpandedDay] = useState(null);
  const [exercises, setExercises] = useState({});
  const [showDayModal, setShowDayModal] = useState(false);
  const [showExerciseModal, setShowExerciseModal] = useState(false);
  const [editDay, setEditDay] = useState(null);
  const [selectedDayId, setSelectedDayId] = useState(null);
  const [editExercise, setEditExercise] = useState(null);
  const [dayForm, setDayForm] = useState({ name: '', day_number: '', is_rest_day: false });
  const [exForm, setExForm] = useState({ name: '', sets: '3', reps: '10', weight: '', tutorial_link: '', notes: '' });

  const plan = plansData?.data?.find(p => String(p.id) === String(id));
  const days = daysData?.data || [];

  const loadExercises = async (dayId) => {
    if (expandedDay === dayId) { setExpandedDay(null); return; }
    try {
      const { data } = await api.get(`/gym/exercises.php?day_id=${dayId}`);
      setExercises(prev => ({ ...prev, [dayId]: data.data || [] }));
      setExpandedDay(dayId);
    } catch (e) {}
  };

  const openCreateDay = () => {
    setEditDay(null);
    setDayForm({ name: '', day_number: String(days.length + 1), is_rest_day: false });
    setShowDayModal(true);
  };

  const saveDay = async () => {
    if (!dayForm.name.trim()) return toast.error('Day name required');
    try {
      if (editDay) {
        await api.put('/gym/days.php', { id: editDay.id, ...dayForm, day_number: parseInt(dayForm.day_number), is_rest_day: dayForm.is_rest_day ? 1 : 0 });
      } else {
        await api.post('/gym/days.php', { plan_id: parseInt(id), ...dayForm, day_number: parseInt(dayForm.day_number), is_rest_day: dayForm.is_rest_day ? 1 : 0 });
      }
      mutateDays();
      setShowDayModal(false);
      toast.success(t('success'));
    } catch (e) {}
  };

  const deleteDay = async (dayId) => {
    if (!confirm(t('confirm_delete'))) return;
    try {
      await api.delete('/gym/days.php', { data: { id: dayId } });
      mutateDays();
      toast.success(t('success'));
    } catch (e) {}
  };

  const openCreateExercise = (dayId) => {
    setSelectedDayId(dayId);
    setEditExercise(null);
    setExForm({ name: '', sets: '3', reps: '10', weight: '', tutorial_link: '', notes: '' });
    setShowExerciseModal(true);
  };

  const openEditExercise = (ex, dayId) => {
    setSelectedDayId(dayId);
    setEditExercise(ex);
    setExForm({ name: ex.name, sets: String(ex.sets), reps: ex.reps, weight: ex.weight || '', tutorial_link: ex.tutorial_link || '', notes: ex.notes || '' });
    setShowExerciseModal(true);
  };

  const saveExercise = async () => {
    if (!exForm.name.trim()) return toast.error('Exercise name required');
    try {
      if (editExercise) {
        await api.put('/gym/exercises.php', { id: editExercise.id, ...exForm, sets: parseInt(exForm.sets) });
      } else {
        await api.post('/gym/exercises.php', { day_id: selectedDayId, ...exForm, sets: parseInt(exForm.sets) });
      }
      const { data } = await api.get(`/gym/exercises.php?day_id=${selectedDayId}`);
      setExercises(prev => ({ ...prev, [selectedDayId]: data.data || [] }));
      setShowExerciseModal(false);
      toast.success(t('success'));
    } catch (e) {}
  };

  const deleteExercise = async (exId, dayId) => {
    if (!confirm(t('confirm_delete'))) return;
    try {
      await api.delete('/gym/exercises.php', { data: { id: exId } });
      const { data } = await api.get(`/gym/exercises.php?day_id=${dayId}`);
      setExercises(prev => ({ ...prev, [dayId]: data.data || [] }));
      toast.success(t('success'));
    } catch (e) {}
  };

  const logWorkout = async (dayId) => {
    try {
      await api.post('/gym/logs.php', { plan_id: parseInt(id), day_id: dayId });
      toast.success(t('success') + ' 💪');
    } catch (e) {}
  };

  return (
    <AuthGuard>
      <PageWrapper>
        <Header title={plan?.name || t('gym_title')} showBack actions={
          <button onClick={openCreateDay} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
            <Plus size={20} className="text-blue-500" />
          </button>
        } />
        <div className="p-4 space-y-3">
          {days.map(day => (
            <Card key={day.id} animate={false}>
              <div className="flex items-center justify-between" onClick={() => loadExercises(day.id)}>
                <div className="flex items-center gap-2 cursor-pointer flex-1">
                  {day.is_rest_day == 1 ? <BedDouble size={18} className="text-purple-400" /> : <Dumbbell size={18} className="text-orange-500" />}
                  <div>
                    <p className="font-medium text-sm text-gray-900 dark:text-gray-100">{day.name}</p>
                    <p className="text-xs text-gray-500">Day {day.day_number}</p>
                  </div>
                  {day.is_rest_day == 1 && <Badge>{t('rest_day')}</Badge>}
                </div>
                <div className="flex items-center gap-1">
                  {day.is_rest_day != 1 && (
                    <button onClick={(e) => { e.stopPropagation(); logWorkout(day.id); }} className="px-2 py-1 text-xs bg-green-500 text-white rounded-lg hover:bg-green-600">
                      {t('log_workout')}
                    </button>
                  )}
                  <button onClick={(e) => { e.stopPropagation(); deleteDay(day.id); }} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                    <Trash2 size={14} className="text-red-400" />
                  </button>
                  {expandedDay === day.id ? <ChevronUp size={16} className="text-gray-400" /> : <ChevronDown size={16} className="text-gray-400" />}
                </div>
              </div>

              <AnimatePresence>
                {expandedDay === day.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-700 space-y-2">
                      {(exercises[day.id] || []).map(ex => (
                        <div key={ex.id} className="flex items-center gap-2 p-2 bg-gray-50 dark:bg-gray-900 rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{ex.name}</p>
                              {ex.tutorial_link && (
                                <a href={ex.tutorial_link} target="_blank" rel="noopener noreferrer" className="p-0.5 rounded bg-red-100 dark:bg-red-900/30 hover:bg-red-200">
                                  <Play size={12} className="text-red-500" />
                                </a>
                              )}
                            </div>
                            <p className="text-xs text-gray-500">{ex.sets} {t('sets')} × {ex.reps} {t('reps')} {ex.weight ? `• ${ex.weight}` : ''}</p>
                          </div>
                          <button onClick={() => openEditExercise(ex, day.id)} className="p-1 rounded hover:bg-gray-200 dark:hover:bg-gray-700">
                            <Edit3 size={12} className="text-gray-400" />
                          </button>
                          <button onClick={() => deleteExercise(ex.id, day.id)} className="p-1 rounded hover:bg-red-50 dark:hover:bg-red-900/20">
                            <Trash2 size={12} className="text-red-400" />
                          </button>
                        </div>
                      ))}
                      <button
                        onClick={() => openCreateExercise(day.id)}
                        className="w-full py-2 text-xs text-blue-500 border border-dashed border-blue-300 dark:border-blue-700 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20"
                      >
                        + {t('add_exercise')}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Card>
          ))}

          {days.length === 0 && (
            <EmptyState icon={Dumbbell} title={t('no_data')} action={<Button onClick={openCreateDay}>{t('add_day')}</Button>} />
          )}
        </div>

        {/* Day Modal */}
        <Modal isOpen={showDayModal} onClose={() => setShowDayModal(false)} title={editDay ? t('edit') : t('add_day')}>
          <div className="space-y-4">
            <Input label={t('day_name')} value={dayForm.name} onChange={e => setDayForm({ ...dayForm, name: e.target.value })} placeholder="e.g. Push Day" />
            <Input label="Day Number" type="number" value={dayForm.day_number} onChange={e => setDayForm({ ...dayForm, day_number: e.target.value })} />
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={dayForm.is_rest_day} onChange={e => setDayForm({ ...dayForm, is_rest_day: e.target.checked })} className="rounded" />
              <span className="text-sm text-gray-700 dark:text-gray-300">{t('rest_day')}</span>
            </label>
            <Button className="w-full" onClick={saveDay}>{t('save')}</Button>
          </div>
        </Modal>

        {/* Exercise Modal */}
        <Modal isOpen={showExerciseModal} onClose={() => setShowExerciseModal(false)} title={editExercise ? t('edit') : t('add_exercise')}>
          <div className="space-y-4">
            <Input label={t('exercise_name')} value={exForm.name} onChange={e => setExForm({ ...exForm, name: e.target.value })} placeholder="e.g. Bench Press" />
            <div className="grid grid-cols-3 gap-2">
              <Input label={t('sets')} type="number" value={exForm.sets} onChange={e => setExForm({ ...exForm, sets: e.target.value })} />
              <Input label={t('reps')} value={exForm.reps} onChange={e => setExForm({ ...exForm, reps: e.target.value })} />
              <Input label={t('weight')} value={exForm.weight} onChange={e => setExForm({ ...exForm, weight: e.target.value })} placeholder="kg" />
            </div>
            <Input label={t('tutorial') + ' Link'} value={exForm.tutorial_link} onChange={e => setExForm({ ...exForm, tutorial_link: e.target.value })} placeholder="https://youtube.com/..." />
            <Input label="Notes" value={exForm.notes} onChange={e => setExForm({ ...exForm, notes: e.target.value })} />
            <Button className="w-full" onClick={saveExercise}>{t('save')}</Button>
          </div>
        </Modal>
      </PageWrapper>
    </AuthGuard>
  );
}
