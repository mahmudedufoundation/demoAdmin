import { Sidebar } from '@/components/Sidebar';
import { Header } from '@/components/Header';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();

  if (!session) {
    redirect('/login');
  }

  return (
    <div className="flex h-screen overflow-hidden bg-neutral-950 font-sans text-neutral-100 dark">
      <Sidebar permissions={session.permissions} role={session.role} />
      <div className="flex flex-col flex-1 overflow-hidden relative">
        <Header adminName={session.name} role={session.role} />
        <main className="flex-1 overflow-y-auto p-6 bg-neutral-950">
          <div className="mx-auto max-w-6xl">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
