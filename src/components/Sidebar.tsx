'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  BarChart, Users, FolderKanban, Calendar, 
  Heart, HandHeart, FileText, Image, Bell, ShieldCheck, UsersRound, Settings, KeySquare, LayoutTemplate
} from 'lucide-react';
import { cn } from '@/lib/utils';

export function Sidebar({ permissions = [], role }: { permissions?: string[], role?: string }) {
  const pathname = usePathname();

  const isSuperAdmin = permissions?.includes('super_admin') || role === 'Super Admin';

  const navItems = [];

  // Always show Dashboard
  navItems.push({ label: 'Dashboard / Overview', href: '/dashboard', icon: BarChart });

  if (isSuperAdmin || permissions.includes('manage_users')) {
    navItems.push({ label: 'User Management', href: '/users', icon: Users });
    navItems.push({ label: 'Employee Records', href: '/employees', icon: UsersRound });
  }

  if (isSuperAdmin) {
    navItems.push({ label: 'Role Management', href: '/roles', icon: KeySquare });
  }
  
  if (isSuperAdmin || permissions.includes('manage_projects')) {
    navItems.push({ label: 'Projects Management', href: '/projects', icon: FolderKanban });
  }
  
  if (isSuperAdmin || permissions.includes('manage_events')) {
    navItems.push({ label: 'Events Management', href: '/events', icon: Calendar });
  }

  if (isSuperAdmin || permissions.includes('manage_donations')) {
    navItems.push({ label: 'Donations Management', href: '/donations', icon: Heart });
  }

  if (isSuperAdmin || permissions.includes('manage_volunteers')) {
    navItems.push({ label: 'Volunteer Management', href: '/volunteers', icon: HandHeart });
  }

  if (isSuperAdmin || permissions.includes('manage_content')) {
    navItems.push({ label: 'Stories / Blog Management', href: '/stories', icon: FileText });
    navItems.push({ label: 'Gallery Management', href: '/gallery', icon: Image });
    navItems.push({ label: 'Notices Management', href: '/notices', icon: Bell });
  }

  if (isSuperAdmin || permissions.includes('manage_team')) {
    navItems.push({ label: 'Team Management', href: '/team', icon: UsersRound });
  }

  if (isSuperAdmin || permissions.includes('manage_content')) {
    navItems.push({ label: 'Content Management', href: '/content', icon: LayoutTemplate });
  }

  if (isSuperAdmin) {
    navItems.push({ label: 'Settings / System Configuration', href: '/settings', icon: Settings });
    navItems.push({ label: 'System Admins', href: '/admins', icon: ShieldCheck });
  }

  return (
    <aside className="w-80 bg-neutral-900 border-r border-neutral-800 hidden lg:flex flex-col flex-shrink-0 h-full">
      <div className="p-6">
        <img 
          src="/logo.png" 
          alt="Mahmud Foundation Control Panel" 
          className="h-20 w-auto object-contain brightness-0 invert opacity-90 mb-2" 
        />
        <span className="text-xs text-neutral-400 font-medium uppercase tracking-widest block">Control Panel</span>
      </div>
      <nav className="mt-4 px-4 space-y-2 flex-col flex-1 pb-4 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors text-sm font-medium',
                isActive 
                  ? 'bg-emerald-500/15 text-emerald-400' 
                  : 'text-neutral-400 hover:text-white hover:bg-neutral-800/80',
                item.label === 'System Admins' && !isActive && 'hover:bg-amber-500/10 hover:text-amber-400'
              )}
            >
              <item.icon className="w-5 h-5 shrink-0" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
