'use server';
import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';
import GalleryClient from './GalleryClient';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

import { addGalleryItem, deleteGalleryItem } from './actions';

async function getGallery() {
  const { data, error } = await insforge.database
    .from('gallery')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return { error: error.message };
  return { data };
}

export default async function GalleryPage() {
  const { data: gallery, error } = await getGallery();
  if (error) {
    return <div className="text-red-500 font-medium p-4">Error loading gallery: {error}</div>;
  }
  return <GalleryClient gallery={gallery || []} onAdd={addGalleryItem} onDelete={deleteGalleryItem} />;
}
