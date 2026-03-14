'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';
import bcrypt from 'bcryptjs';
import { getSession } from '@/lib/auth';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

async function requireSuperAdmin() {
  const session = await getSession();
  if (session?.role !== 'Super Admin') {
    throw new Error('Unauthorized: Super Admin access required');
  }
}

export async function addAdminUser(formData: FormData) {
  try {
    await requireSuperAdmin();
    
    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as string;

    // Hash the password
    const salt = bcrypt.genSaltSync(10);
    const password_hash = bcrypt.hashSync(password, salt);

    const { error } = await insforge.database
      .from('admin_users')
      .insert([{ name, email, password_hash, role }]);

    if (error) return { error: error.message };
    
    revalidatePath('/admins');
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function deleteAdminUser(id: string) {
  try {
    await requireSuperAdmin();
    
    const { error } = await insforge.database
      .from('admin_users')
      .delete()
      .eq('id', id);

    if (error) return { error: error.message };
    
    revalidatePath('/admins');
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
