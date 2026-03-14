'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function getEvents() {
  const { data, error } = await insforge.database
    .from('events')
    .select('*')
    .order('event_date', { ascending: true });
    
  if (error) return { error: error.message };
  return { data };
}

export async function addEvent(formData: FormData) {
  const title = formData.get('title') as string;
  const description = formData.get('description') as string;
  const event_date = formData.get('event_date') as string; // Will come from datetime-local input
  const location = formData.get('location') as string;
  const status = formData.get('status') as string;
  const imageUrl = formData.get('image_url') as string;

  const { error } = await insforge.database
    .from('events')
    .insert([{ 
      title, 
      description, 
      event_date: event_date ? new Date(event_date).toISOString() : null, 
      location, 
      status,
      image_url: imageUrl || null
    }]);
    
  if (error) return { error: error.message };
  revalidatePath('/events');
  return { success: true };
}

export async function deleteEvent(id: string) {
  const { error } = await insforge.database
    .from('events')
    .delete()
    .eq('id', id);

  if (error) return { error: error.message };
  revalidatePath('/events');
  return { success: true };
}
