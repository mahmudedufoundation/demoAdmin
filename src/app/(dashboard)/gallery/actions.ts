'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function addGalleryItem(formData: FormData) {
  const media_url = formData.get('media_url') as string;
  const category  = formData.get('category') as string;
  const caption   = formData.get('caption') as string;

  const { error } = await insforge.database
    .from('gallery')
    .insert([{ media_url, category: category || 'General', caption: caption || null }]);

  if (error) return { error: error.message };
  revalidatePath('/gallery');
  return { success: true };
}

export async function deleteGalleryItem(id: string) {
  const { error } = await insforge.database
    .from('gallery')
    .delete()
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/gallery');
  return { success: true };
}
