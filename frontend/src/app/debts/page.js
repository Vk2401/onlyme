'use client';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { Plus, Trash2, Edit3, DollarSign, Check, ChevronDown, ChevronUp } from 'lucide-react';
import Header from '@/components/layout/Header';
import PageWrapper from '@/components/layout/PageWrapper';
import AuthGuard from '@/components/auth/AuthGuard';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import Select from '@/components/ui/Select';
import Badge from '@/components/ui/Badge';
import EmptyState from '@/components/ui/EmptyState';
import useLanguage from '@/hooks/useLanguage';
import useApi from '@/hooks/useApi';
import api from '@/lib/api';
import toast from 'react-hot-toast';
import { stagger, staggerItem } from '@/styles/animations';
import useCurrency from '@/hooks/useCurrency';

export default function DebtsPage() {
  const { t } = useLanguage();
  const { formatCurrency } = useCurrency();
  const { data, mutate } = useApi('/debts/index.php');
  const [showDebtModal, setShowDebtModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [editDebt, setEditDebt] = useState(null);
  const [selectedDebt, setSelectedDebt] = useState(null);
  const [expandedDebt, setExpandedDebt] = useState(null);
  const [payments, setPayments] = useState([]);
  const [form, setForm] = useState({ person_name: '', amount: '', type: 'Owe', description: '' });
  const [paymentForm, setPaymentForm] = useState({ amount: '', note: '' });
  const [tab, setTab] = useState('active');

  const debts = data?.data || [];
  const activeDebts = debts.filter(d => !d.is_settled);
  const settledDebts = debts.filter(d => d.is_settled);
  const displayDebts = tab === 'active' ? activeDebts : settledDebts;

  const totalOwed = activeDebts.filter(d => d.type === 'Owed').reduce((s, d) => s + Number(d.remaining || 0), 0);
  const totalOwing = activeDebts.filter(d => d.type === 'Owe').reduce((s, d) => s + Number(d.remaining || 0), 0);

  const openCreate = () => {
    setEditDebt(null);
    setForm({ person_name: '', amount: '', type: 'Owe', description: '' });
    setShowDebtModal(true);
  };

  const openEdit = (debt) => {
    setEditDebt(debt);
    setForm({ person_name: debt.person_name, amount: String(debt.amount), type: debt.type, description: debt.description || '' });
    setShowDebtModal(true);
  };

  const handleSave = async () => {
    if (!form.person_name.trim() || !form.amount) return toast.error('Fill required fields');
    try {
      if (editDebt) {
        await api.put('/debts/update.php', { id: editDebt.id, ...form, amount: parseFloat(form.amount) });
      } else {
        await api.post('/debts/index.php', { ...form, amount: parseFloat(form.amount) });
      }
      mutate();
      setShowDebtModal(false);
      toast.success(t('success'));
    } catch (e) {}
  };

  const deleteDebt = async (id) => {
    if (!confirm(t('confirm_delete'))) return;
    try {
      await api.delete('/debts/delete.php', { data: { id } });
      mutate();
      toast.success(t('success'));
    } catch (e) {}
  };

  const loadPayments = async (debt) => {
    if (expandedDebt === debt.id) {
      setExpandedDebt(null);
      return;
    }
    try {
      const { data } = await api.get(`/debts/payments.php?debt_id=${debt.id}`);
      setPayments(data.data || []);
      setExpandedDebt(debt.id);
    } catch (e) {}
  };

  const openPayment = (debt) => {
    setSelectedDebt(debt);
    setPaymentForm({ amount: '', note: '' });
    setShowPaymentModal(true);
  };

  const handlePayment = async () => {
    if (!paymentForm.amount) return toast.error('Amount required');
    try {
      await api.post('/debts/payments.php', {
        debt_id: selectedDebt.id,
        amount: parseFloat(paymentForm.amount),
        note: paymentForm.note
      });
      mutate();
      setShowPaymentModal(false);
      if (expandedDebt === selectedDebt.id) {
        const { data } = await api.get(`/debts/payments.php?debt_id=${selectedDebt.id}`);
        setPayments(data.data || []);
      }
      toast.success(t('success'));
    } catch (e) {}
  };

  return (
    <AuthGuard>
      <PageWrapper>
        <Header
          title={t('debts_title')}
          actions={
            <button onClick={openCreate} className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800">
              <Plus size={20} className="text-blue-500" />
            </button>
          }
        />
        <div className="p-4 space-y-4">
          {/* Summary */}
          <div className="grid grid-cols-2 gap-3">
            <Card animate={false} className="text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">{t('total_owed')}</p>
              <p className="text-lg font-bold text-green-500 mt-1">{formatCurrency(totalOwed)}</p>
            </Card>
            <Card animate={false} className="text-center">
              <p className="text-xs text-gray-500 dark:text-gray-400">{t('total_owing')}</p>
              <p className="text-lg font-bold text-red-500 mt-1">{formatCurrency(totalOwing)}</p>
            </Card>
          </div>

          {/* Tabs */}
          <div className="flex gap-2">
            <button
              onClick={() => setTab('active')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${tab === 'active' ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
            >
              {t('pending')} ({activeDebts.length})
            </button>
            <button
              onClick={() => setTab('settled')}
              className={`flex-1 py-2 text-sm font-medium rounded-lg transition-colors ${tab === 'settled' ? 'bg-blue-500 text-white' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-400'}`}
            >
              {t('settled')} ({settledDebts.length})
            </button>
          </div>

          {/* Debt List */}
          {displayDebts.length === 0 ? (
            <EmptyState icon={DollarSign} title={t('no_data')} action={tab === 'active' && <Button onClick={openCreate}>{t('add_debt')}</Button>} />
          ) : (
            <motion.div variants={stagger} initial="initial" animate="animate" className="space-y-2">
              {displayDebts.map(debt => (
                <motion.div key={debt.id} variants={staggerItem}>
                  <Card animate={false}>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-medium text-gray-900 dark:text-gray-100">{debt.person_name}</p>
                          <Badge variant={debt.type === 'Owe' ? 'danger' : 'success'}>
                            {debt.type === 'Owe' ? t('i_owe') : t('owed_to_me')}
                          </Badge>
                        </div>
                        <p className="text-lg font-bold mt-1 text-gray-900 dark:text-gray-100">{formatCurrency(debt.amount)}</p>
                        {debt.description && <p className="text-xs text-gray-500 mt-1">{debt.description}</p>}
                        {!debt.is_settled && (
                          <div className="mt-2">
                            <div className="flex justify-between text-xs text-gray-500 mb-1">
                              <span>{t('paid')}: {formatCurrency(debt.total_paid)}</span>
                              <span>{t('remaining')}: {formatCurrency(debt.remaining)}</span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                              <div
                                className="h-full bg-blue-500 rounded-full transition-all"
                                style={{ width: `${Math.min((debt.total_paid / debt.amount) * 100, 100)}%` }}
                              />
                            </div>
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-1 ml-2">
                        {!debt.is_settled && (
                          <button onClick={() => openPayment(debt)} className="p-1.5 rounded-lg hover:bg-green-50 dark:hover:bg-green-900/20">
                            <DollarSign size={14} className="text-green-500" />
                          </button>
                        )}
                        <button onClick={() => openEdit(debt)} className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
                          <Edit3 size={14} className="text-gray-400" />
                        </button>
                        <button onClick={() => deleteDebt(debt.id)} className="p-1.5 rounded-lg hover:bg-red-50 dark:hover:bg-red-900/20">
                          <Trash2 size={14} className="text-red-400" />
                        </button>
                      </div>
                    </div>
                    {/* Payment History Toggle */}
                    <button
                      onClick={() => loadPayments(debt)}
                      className="flex items-center gap-1 mt-2 text-xs text-blue-500"
                    >
                      {t('payment_history')}
                      {expandedDebt === debt.id ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                    </button>
                    {expandedDebt === debt.id && (
                      <div className="mt-2 space-y-1 pl-2 border-l-2 border-gray-200 dark:border-gray-700">
                        {payments.length === 0 ? (
                          <p className="text-xs text-gray-400">{t('no_data')}</p>
                        ) : (
                          payments.map(p => (
                            <div key={p.id} className="flex justify-between text-xs">
                              <span className="text-gray-600 dark:text-gray-400">{p.paid_at} {p.note && `- ${p.note}`}</span>
                              <span className="font-medium text-green-500">{formatCurrency(p.amount)}</span>
                            </div>
                          ))
                        )}
                      </div>
                    )}
                  </Card>
                </motion.div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Add/Edit Debt Modal */}
        <Modal isOpen={showDebtModal} onClose={() => setShowDebtModal(false)} title={editDebt ? t('edit') : t('add_debt')}>
          <div className="space-y-4">
            <Input label={t('person_name')} value={form.person_name} onChange={e => setForm({ ...form, person_name: e.target.value })} />
            <Input label={t('amount')} type="number" value={form.amount} onChange={e => setForm({ ...form, amount: e.target.value })} />
            <Select
              label={t('debt_type')}
              value={form.type}
              onChange={e => setForm({ ...form, type: e.target.value })}
              options={[
                { value: 'Owe', label: t('i_owe') },
                { value: 'Owed', label: t('owed_to_me') },
              ]}
            />
            <Input label={t('event_description')} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
            <Button className="w-full" onClick={handleSave}>{t('save')}</Button>
          </div>
        </Modal>

        {/* Add Payment Modal */}
        <Modal isOpen={showPaymentModal} onClose={() => setShowPaymentModal(false)} title={t('add_payment')}>
          <div className="space-y-4">
            <p className="text-sm text-gray-500">
              {selectedDebt?.person_name} — {t('remaining')}: {formatCurrency(selectedDebt?.remaining || 0)}
            </p>
            <Input label={t('amount')} type="number" value={paymentForm.amount} onChange={e => setPaymentForm({ ...paymentForm, amount: e.target.value })} />
            <Input label="Note" value={paymentForm.note} onChange={e => setPaymentForm({ ...paymentForm, note: e.target.value })} />
            <Button className="w-full" onClick={handlePayment}>{t('add_payment')}</Button>
          </div>
        </Modal>
      </PageWrapper>
    </AuthGuard>
  );
}
