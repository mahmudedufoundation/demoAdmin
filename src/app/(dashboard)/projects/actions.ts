'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function getProjects() {
  const { data, error } = await insforge.database
    .from('projects')
    .select('*')
    .order('created_at', { ascending: false });
    
  if (error) return { error: error.message };
  return { data };
}

export async function addProject(formData: FormData) {
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const goalAmount = parseFloat(formData.get('goal_amount') as string);
  const status = formData.get('status') as string;
  const imageUrl = formData.get('image_url') as string;

  const { error } = await insforge.database
    .from('projects')
    .insert([{ 
      title, 
      description, 
      goal_amount: isNaN(goalAmount) ? 0 : goalAmount, 
      status,
      image_url: imageUrl || null
    }]);
    
  if (error) return { error: error.message };
  revalidatePath('/projects');
  return { success: true };
}

export async function deleteProject(id: string) {
  const { error } = await insforge.database
    .from('projects')
    .delete()
    .eq('id', id);

  if (error) return { error: error.message };
  revalidatePath('/projects');
  return { success: true };
}
