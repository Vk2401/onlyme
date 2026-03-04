'use client';
import { motion } from 'framer-motion';
import { staggerItem } from '@/styles/animations';

export default function Card({ children, className = '', onClick, animate = true, ...props }) {
  const Component = animate ? motion.div : 'div';
  const animationProps = animate ? { variants: staggerItem, initial: 'initial', animate: 'animate' } : {};

  return (
    <Component
      {...animationProps}
      onClick={onClick}
      className={`bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-4 ${onClick ? 'cursor-pointer hover:shadow-md transition-shadow' : ''} ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}
