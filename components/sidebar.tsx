'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, MessageCircle, LogOut, Home, Clock, FileText, Pill, Search, AlertCircle, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar() {
  const pathname = usePathname();

  const menuItems = [
    {
      label: 'Tableau de Bord',
      href: '/dashboard',
      icon: LayoutGrid,
    },
    {
      label: 'Assistant',
      href: '/chatbot',
      icon: MessageCircle,
    },
    {
      label: 'Historique',
      href: '/history',
      icon: Clock,
    },
    {
      label: 'Interactions',
      href: '/interactions',
      icon: AlertCircle,
    },
    {
      label: 'Prescriptions',
      href: '/prescriptions',
      icon: FileText,
    },
    {
      label: 'Médicaments',
      href: '/medications',
      icon: Pill,
    },
    {
      label: 'Recherche Avancée',
      href: '/smart-search',
      icon: Search,
    },
  ];

  return (
    <aside className="fixed left-0 top-0 h-screen w-20 bg-gradient-to-b from-blue-600 to-blue-800 shadow-lg flex flex-col items-center py-6 gap-6 z-50">
      {/* Logo */}
      <Link
        href="/dashboard"
        className="flex items-center justify-center w-12 h-12 rounded-lg bg-white/20 hover:bg-white/30 transition"
      >
        <Home className="text-white" size={24} />
      </Link>

      {/* Navigation */}
      <nav className="flex flex-col gap-4">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center justify-center w-12 h-12 rounded-lg transition-all',
                isActive
                  ? 'bg-white text-blue-600 shadow-lg'
                  : 'text-white hover:bg-white/20'
              )}
              title={item.label}
            >
              <Icon size={24} />
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
      <div className="mt-auto">
        <button
          className="flex items-center justify-center w-12 h-12 rounded-lg text-white hover:bg-white/20 transition"
          title="Déconnexion"
          onClick={() => {
            // Handle logout
            console.log('Logout clicked');
          }}
        >
          <LogOut size={24} />
        </button>
      </div>
    </aside>
  );
}
