import { Menu, LogOut } from 'lucide-react';
import { deleteSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export function Header({ adminName, role }: { adminName?: string; role?: string }) {

  async function handleLogout() {
    'use server';
    await deleteSession();
    redirect('/login');
  }

  return (
    <header className="h-16 border-b border-neutral-800 bg-neutral-900 flex items-center justify-between px-6 sticky top-0 z-10 w-full shrink-0">
      <div className="flex items-center gap-4">
        <button className="lg:hidden p-2 text-neutral-400 hover:text-white rounded-md">
          <Menu className="w-5 h-5" />
        </button>
        <span className="font-semibold text-lg text-white">Administration Workspace</span>
      </div>
      <div className="flex items-center gap-6">
        
        <div className="flex items-center gap-3">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-white leading-none">{adminName || 'Admin'}</p>
            <p className="text-[11px] text-emerald-500 font-medium uppercase tracking-wider mt-1">{role || 'System'}</p>
          </div>
          <div className="size-9 rounded-full bg-emerald-600 flex items-center justify-center text-white font-bold tracking-tight shadow-md ring-2 ring-neutral-800">
            {adminName ? adminName.charAt(0).toUpperCase() : 'A'}
          </div>
        </div>

        <div className="w-px h-8 bg-neutral-800 hidden sm:block"></div>

        <form action={handleLogout}>
          <button 
            type="submit" 
            className="flex items-center gap-2 text-sm text-neutral-400 hover:text-red-400 transition-colors bg-transparent border-none cursor-pointer p-2 -mr-2 rounded-lg hover:bg-red-500/10"
            title="Secure Logout"
          >
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline font-medium">Log out</span>
          </button>
        </form>

      </div>
    </header>
  );
}
