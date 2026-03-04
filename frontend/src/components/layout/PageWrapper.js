'use client';
import { motion } from 'framer-motion';
import { pageTransition } from '@/styles/animations';

export default function PageWrapper({ children, className = '' }) {
  return (
    <motion.div
      {...pageTransition}
      className={`min-h-screen pb-20 ${className}`}
    >
      {children}
    </motion.div>
  );
}
