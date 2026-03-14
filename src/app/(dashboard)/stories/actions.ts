'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function addStory(formData: FormData) {
  const title       = formData.get('title') as string;
  const content     = formData.get('content') as string;
  const author_name = formData.get('author_name') as string;
  const cover_image = formData.get('cover_image') as string;

  const { error } = await insforge.database
    .from('stories')
    .insert([{ title, content, author_name, cover_image: cover_image || null }]);

  if (error) return { error: error.message };
  revalidatePath('/stories');
  return { success: true };
}

export async function deleteStory(id: string) {
  const { error } = await insforge.database
    .from('stories')
    .delete()
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/stories');
  return { success: true };
}
