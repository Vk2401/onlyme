import { Home, ListChecks, Wallet, CalendarDays, MoreHorizontal, Dumbbell, Heart, Camera, StickyNote, Link2, Lock } from 'lucide-react';

export const bottomNavItems = [
  { label: 'Home', href: '/', icon: Home },
  { label: 'Tasks', href: '/tasks', icon: ListChecks },
  { label: 'Finance', href: '/debts', icon: Wallet },
  { label: 'Events', href: '/events', icon: CalendarDays },
  { label: 'More', href: '#more', icon: MoreHorizontal },
];

export const moreMenuItems = [
  { label: 'Gym', href: '/gym', icon: Dumbbell, color: 'text-orange-500' },
  { label: 'Health', href: '/health', icon: Heart, color: 'text-red-500' },
  { label: 'Snapshots', href: '/snapshots', icon: Camera, color: 'text-purple-500' },
  { label: 'Notes', href: '/notes', icon: StickyNote, color: 'text-yellow-500' },
  { label: 'Links', href: '/links', icon: Link2, color: 'text-blue-500' },
  { label: 'Passwords', href: '/passwords', icon: Lock, color: 'text-green-500' },
];
