'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function getRoles() {
  const { data, error } = await insforge.database
    .from('roles')
    .select('*')
    .order('role_name', { ascending: true });
  return { data, error: error?.message };
}

export async function addRole(prevState: any, formData: FormData) {
  const roleName = formData.get('role_name') as string;
  const permissionsString = formData.get('permissions') as string;
  const permissions = permissionsString.split(',').map(p => p.trim()).filter(Boolean);

  if (!roleName) return { error: 'Role name is required' };

  const { error } = await insforge.database
    .from('roles')
    .insert([{ role_name: roleName, permissions }]);

  if (error) return { error: error.message };
  revalidatePath('/roles');
  return { success: true };
}

export async function deleteRole(id: string) {
  const { error } = await insforge.database
    .from('roles')
    .delete()
    .eq('id', id);

  if (error) return { error: error.message };
  revalidatePath('/roles');
  return { success: true };
}
