'use server';
import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';
import VolunteersClient from './VolunteersClient';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

import { updateVolunteerStatus, deleteVolunteer } from './actions';

async function getVolunteers() {
  const { data, error } = await insforge.database
    .from('volunteers')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return { error: error.message };
  return { data };
}

export default async function VolunteersPage() {
  const { data: volunteers, error } = await getVolunteers();

  if (error) {
    return <div className="text-red-500 font-medium p-4">Error loading volunteers: {error}</div>;
  }

  return <VolunteersClient volunteers={volunteers || []} onUpdateStatus={updateVolunteerStatus} onDelete={deleteVolunteer} />;
}
