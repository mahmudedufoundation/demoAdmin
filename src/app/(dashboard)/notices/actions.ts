'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function addNotice(formData: FormData) {
  const title        = formData.get('title') as string;
  const description  = formData.get('description') as string;
  const publish_date = formData.get('publish_date') as string;

  const { error } = await insforge.database
    .from('notices')
    .insert([{
      title,
      description,
      publish_date: publish_date ? new Date(publish_date).toISOString() : new Date().toISOString(),
    }]);

  if (error) return { error: error.message };
  revalidatePath('/notices');
  return { success: true };
}

export async function deleteNotice(id: string) {
  const { error } = await insforge.database
    .from('notices')
    .delete()
    .eq('id', id);
  if (error) return { error: error.message };
  revalidatePath('/notices');
  return { success: true };
}
