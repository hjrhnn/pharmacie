'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutGrid, MessageCircle, Clock, AlertCircle, FileText, Pill, Search, Upload, Settings, LogOut } from 'lucide-react';
import { cn } from '@/lib/utils';

export function AppSidebar() {
  const pathname = usePathname();

  const navigationItems = [
    { label: 'Dashboard', href: '/dashboard', icon: LayoutGrid },
    { label: 'Chatbot', href: '/chatbot', icon: MessageCircle },
    { label: 'History', href: '/history', icon: Clock },
    { label: 'Interactions', href: '/interactions', icon: AlertCircle },
    { label: 'Prescriptions', href: '/prescriptions', icon: FileText },
    { label: 'Medications', href: '/medications', icon: Pill },
    { label: 'Smart Search', href: '/smart-search', icon: Search },
    { label: 'Import Prescription', href: '/import-prescription', icon: Upload },
  ];

  return (
    <aside className="fixed left-0 top-0 w-20 h-screen bg-white/40 backdrop-blur-xl border-r border-white/20 flex flex-col items-center justify-between py-8 z-50">
      {/* Logo */}
      <div className="space-y-8">
        <Link href="/dashboard" className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold text-lg shadow-lg hover:scale-110 transition-transform">
          M
        </Link>
        
        {/* Navigation */}
        <nav className="flex flex-col gap-4">
          {navigationItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'w-12 h-12 rounded-2xl flex items-center justify-center transition-all hover:scale-110 active:scale-95',
                  isActive
                    ? 'bg-blue-500/30 text-blue-600 shadow-lg'
                    : 'text-gray-400 hover:text-gray-600'
                )}
                title={item.label}
              >
                <Icon size={20} />
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Actions */}
      <div className="flex flex-col gap-4">
        <button className="w-12 h-12 rounded-2xl text-gray-400 hover:text-gray-600 flex items-center justify-center transition-all hover:scale-110 active:scale-95" title="Settings">
          <Settings size={20} />
        </button>
        <button className="w-12 h-12 rounded-2xl text-red-400 hover:text-red-600 flex items-center justify-center transition-all hover:scale-110 active:scale-95" title="Logout">
          <LogOut size={20} />
        </button>
      </div>
    </aside>
  );
}
