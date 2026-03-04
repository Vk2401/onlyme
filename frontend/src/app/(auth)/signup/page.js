'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { UserPlus } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import useAuth from '@/hooks/useAuth';
import useLanguage from '@/hooks/useLanguage';
import { validateEmail, validatePassword, validateRequired } from '@/lib/validators';
import { slideUp } from '@/styles/animations';

export default function SignUpPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const { t } = useLanguage();
  const router = useRouter();

  const handleSubmit = async (e) => {
    e.preventDefault();
    const newErrors = {};
    if (!validateRequired(name)) newErrors.name = 'Name required';
    if (!validateEmail(email)) newErrors.email = 'Valid email required';
    if (!validatePassword(password)) newErrors.password = 'Min 6 characters';
    if (Object.keys(newErrors).length) return setErrors(newErrors);

    setLoading(true);
    try {
      await signup(name, email, password);
      router.replace('/');
    } catch (err) {
      setErrors({ form: err.response?.data?.message || 'Sign up failed' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <motion.div {...slideUp} className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-purple-500 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <UserPlus size={28} className="text-white" />
          </div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">{t('create_account')}</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">{t('sign_up_subtitle')}</p>
        </div>

        {errors.form && <div className="mb-4 p-3 rounded-lg bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-sm">{errors.form}</div>}

        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label={t('name')} value={name} onChange={(e) => setName(e.target.value)} error={errors.name} placeholder="Your name" />
          <Input label={t('email')} type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} placeholder="you@email.com" />
          <Input label={t('password')} type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} placeholder="••••••" />
          <Button type="submit" className="w-full" loading={loading}>{t('sign_up')}</Button>
        </form>

        <p className="text-center text-sm text-gray-500 dark:text-gray-400 mt-6">
          {t('have_account')}{' '}
          <Link href="/signin" className="text-blue-500 font-medium hover:underline">{t('sign_in')}</Link>
        </p>
      </motion.div>
    </div>
  );
}
