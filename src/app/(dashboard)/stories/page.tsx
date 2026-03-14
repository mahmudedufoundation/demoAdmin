'use server';
import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';
import StoriesClient from './StoriesClient';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

import { addStory, deleteStory } from './actions';

async function getStories() {
  const { data, error } = await insforge.database
    .from('stories')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return { error: error.message };
  return { data };
}

export default async function StoriesPage() {
  const { data: stories, error } = await getStories();
  if (error) {
    return <div className="text-red-500 font-medium p-4">Error loading stories: {error}</div>;
  }
  return <StoriesClient stories={stories || []} onAdd={addStory} onDelete={deleteStory} />;
}
