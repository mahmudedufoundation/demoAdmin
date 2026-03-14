'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function getContent() {
  const { data, error } = await insforge.database
    .from('website_content')
    .select('*')
    .order('section_name', { ascending: true });
  return { data, error: error?.message };
}

export async function addOrUpdateContent(prevState: any, formData: FormData) {
  const sectionName = formData.get('section_name') as string;
  const contentKey = formData.get('content_key') as string;
  const contentValue = formData.get('content_value') as string;

  if (!sectionName || !contentKey || !contentValue) {
    return { error: 'All fields are required.' };
  }

  // Use upsert mechanism by inserting and relying on uniqueness, wait insforge might not have raw upsert exposed easily.
  // We can do a select first
  const { data: existing } = await insforge.database
    .from('website_content')
    .select('*')
    .eq('content_key', contentKey)
    .limit(1);

  if (existing && existing.length > 0) {
    // update
    const { error: updateError } = await insforge.database
      .from('website_content')
      .update({ section_name: sectionName, content_value: contentValue, updated_at: new Date().toISOString() })
      .eq('content_key', contentKey);
    if (updateError) return { error: updateError.message };
  } else {
    // insert
    const { error: insertError } = await insforge.database
      .from('website_content')
      .insert([{ section_name: sectionName, content_key: contentKey, content_value: contentValue }]);
    if (insertError) return { error: insertError.message };
  }

  revalidatePath('/content');
  return { success: true };
}

export async function deleteContent(id: string) {
  const { error } = await insforge.database
    .from('website_content')
    .delete()
    .eq('id', id);

  if (error) return { error: error.message };
  revalidatePath('/content');
  return { success: true };
}
