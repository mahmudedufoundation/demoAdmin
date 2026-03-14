import TeamClient from './TeamClient';
import { getTeamMembers } from './actions';
import { getSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

export const metadata = {
  title: 'Team Management - Mahmud Foundation',
};

export default async function TeamPage() {
  const session = await getSession();

  if (!session || (!session.permissions.includes('super_admin') && !session.permissions.includes('manage_team'))) {
    redirect('/dashboard');
  }

  const { data: teamMembers, error } = await getTeamMembers();

  if (error) {
    return <div className="p-8 text-red-500">Error loading team members: {error}</div>;
  }

  return <TeamClient teamMembers={teamMembers || []} />;
}
