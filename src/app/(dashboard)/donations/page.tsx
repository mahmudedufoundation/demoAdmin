'use server';
import { createClient } from '@insforge/sdk';
import DonationsClient from './DonationsClient';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

async function getDonations() {
  const { data, error } = await insforge.database
    .from('donations')
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return { error: error.message };
  return { data };
}

export default async function DonationsPage() {
  const { data: donations, error } = await getDonations();

  if (error) {
    return <div className="text-red-500 font-medium p-4">Error loading donations: {error}</div>;
  }

  return <DonationsClient donations={donations || []} />;
}
