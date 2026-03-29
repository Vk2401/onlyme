'use client';
import { createContext, useState, useEffect, useCallback } from 'react';
import api from '@/lib/api';
import { USER_KEY } from '@/config/constants';

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'SAR', symbol: '﷼', name: 'Saudi Riyal' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'MYR', symbol: 'RM', name: 'Malaysian Ringgit' },
  { code: 'LKR', symbol: 'Rs', name: 'Sri Lankan Rupee' },
];

export const CurrencyContext = createContext(null);

export function CurrencyProvider({ children }) {
  const [currency, setCurrencyState] = useState('INR');

  useEffect(() => {
    // Load from saved user data
    try {
      const savedUser = localStorage.getItem(USER_KEY);
      if (savedUser) {
        const user = JSON.parse(savedUser);
        if (user.currency && CURRENCIES.find(c => c.code === user.currency)) {
          setCurrencyState(user.currency);
        }
      }
    } catch {}
  }, []);

  const setCurrency = useCallback(async (code) => {
    if (!CURRENCIES.find(c => c.code === code)) return;
    setCurrencyState(code);

    // Update user object in localStorage
    try {
      const savedUser = localStorage.getItem(USER_KEY);
      if (savedUser) {
        const user = JSON.parse(savedUser);
        user.currency = code;
        localStorage.setItem(USER_KEY, JSON.stringify(user));
      }
    } catch {}

    // Persist to backend
    try {
      await api.put('/profile/index.php', { currency: code });
    } catch {}
  }, []);

  const formatCurrency = useCallback((amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: currency === 'JPY' ? 0 : 2,
      maximumFractionDigits: currency === 'JPY' ? 0 : 2,
    }).format(amount || 0);
  }, [currency]);

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}
