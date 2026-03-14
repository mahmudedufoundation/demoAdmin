'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function getTeamMembers() {
  const { data, error } = await insforge.database
    .from('team_members')
    .select('*')
    .order('created_at', { ascending: true });
    
  if (error) return { error: error.message };
  return { data };
}

export async function addTeamMember(formData: FormData) {
  const name        = formData.get('name') as string;
  const role        = formData.get('role') as string;
  const bio         = formData.get('bio') as string;
  const image_url   = formData.get('image_url') as string;

  const { error } = await insforge.database
    .from('team_members')
    .insert([{
      name,
      role,
      bio,
      image_url: image_url || null,
    }]);

  if (error) return { error: error.message };
  revalidatePath('/team');
  return { success: true };
}

export async function deleteTeamMember(id: string) {
  const { error } = await insforge.database
    .from('team_members')
    .delete()
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/team');
  return { success: true };
}
