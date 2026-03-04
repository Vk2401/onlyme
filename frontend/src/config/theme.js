const theme = {
  colors: {
    primary: { 50: '#eff6ff', 100: '#dbeafe', 200: '#bfdbfe', 300: '#93c5fd', 400: '#60a5fa', 500: '#3b82f6', 600: '#2563eb', 700: '#1d4ed8' },
    secondary: { 50: '#f5f3ff', 100: '#ede9fe', 200: '#ddd6fe', 300: '#c4b5fd', 400: '#a78bfa', 500: '#8b5cf6', 600: '#7c3aed', 700: '#6d28d9' },
    success: { 50: '#f0fdf4', 500: '#22c55e', 600: '#16a34a' },
    warning: { 50: '#fffbeb', 500: '#f59e0b', 600: '#d97706' },
    danger: { 50: '#fef2f2', 500: '#ef4444', 600: '#dc2626' },
    light: {
      bg: '#f8fafc', surface: '#ffffff', surfaceHover: '#f1f5f9',
      text: '#0f172a', textSecondary: '#64748b', textMuted: '#94a3b8',
      border: '#e2e8f0', borderFocus: '#3b82f6'
    },
    dark: {
      bg: '#0f172a', surface: '#1e293b', surfaceHover: '#334155',
      text: '#f1f5f9', textSecondary: '#94a3b8', textMuted: '#64748b',
      border: '#334155', borderFocus: '#60a5fa'
    }
  },
  fonts: {
    sans: ['Inter', 'system-ui', 'sans-serif'],
    mono: ['JetBrains Mono', 'monospace']
  },
  spacing: { xs: '0.25rem', sm: '0.5rem', md: '1rem', lg: '1.5rem', xl: '2rem', '2xl': '3rem' },
  borderRadius: { sm: '0.375rem', md: '0.5rem', lg: '0.75rem', xl: '1rem', full: '9999px' },
  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1)'
  }
};

export default theme;
