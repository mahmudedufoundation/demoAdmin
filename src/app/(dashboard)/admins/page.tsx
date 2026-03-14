import { createClient } from '@insforge/sdk';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';
import AdminsClient from './AdminsClient';
import { ShieldAlert } from 'lucide-react';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

async function getAdmins() {
  const { data, error } = await insforge.database
    .from('admin_users')
    .select('id, name, email, role, created_at')
    .order('created_at', { ascending: false });
  if (error) return { error: error.message };
  return { data };
}

export default async function AdminsPage() {
  const session = await getSession();

  // strict RBAC check at the route level
  if (!session || session.role !== 'Super Admin') {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-12 bg-neutral-900 border border-neutral-800 rounded-xl mt-12">
        <div className="size-16 bg-red-500/10 rounded-full flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-white mb-2">Access Denied</h2>
        <p className="text-neutral-400">Only the Super Admin has permission to manage system accounts.</p>
      </div>
    );
  }

  const { data: admins, error } = await getAdmins();

  if (error) {
    return <div className="text-red-500 font-medium p-4">Error loading admin users: {error}</div>;
  }

  return (
    <AdminsClient 
      admins={admins || []} 
      currentSession={session} 
    />
  );
}
