'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function updateVolunteerStatus(id: string, status: string) {
  const { error } = await insforge.database
    .from('volunteers')
    .update({ status })
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/volunteers');
  return { success: true };
}

export async function deleteVolunteer(id: string) {
  const { error } = await insforge.database
    .from('volunteers')
    .delete()
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/volunteers');
  return { success: true };
}
