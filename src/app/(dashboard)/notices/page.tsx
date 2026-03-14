'use server';
import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';
import NoticesClient from './NoticesClient';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

import { addNotice, deleteNotice } from './actions';

async function getNotices() {
  const { data, error } = await insforge.database
    .from('notices')
    .select('*')
    .order('publish_date', { ascending: false });
  if (error) return { error: error.message };
  return { data };
}

export default async function NoticesPage() {
  const { data: notices, error } = await getNotices();
  if (error) {
    return <div className="text-red-500 font-medium p-4">Error loading notices: {error}</div>;
  }
  return <NoticesClient notices={notices || []} onAdd={addNotice} onDelete={deleteNotice} />;
}
