'use server';

import { createClient } from '@insforge/sdk';
import bcrypt from 'bcryptjs';
import { revalidatePath } from 'next/cache';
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

export async function getUsers() {
  const { data, error } = await insforge.database
    .from('users')
    .select('*, roles(role_name)')
    .order('created_at', { ascending: false });

  if (error) return { error: error.message };
  return { data };
}

export async function getRoles() {
  const { data, error } = await insforge.database
    .from('roles')
    .select('*')
    .order('role_name', { ascending: true });

  if (error) return { error: error.message };
  return { data };
}

export async function addUser(formData: FormData) {
  try {
    await requireSuperAdmin();

    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as string;
    const status = formData.get('status') as string;

    if (!name || !email || !password) {
      return { error: 'Name, email, and password are required.' };
    }

    if (password.length < 6) {
      return { error: 'Password must be at least 6 characters long.' };
    }

    // Hash password with bcrypt (10 salt rounds)
    const password_hash = bcrypt.hashSync(password, 10);

    // Insert directly into users table with hashed password
    const { error: dbError } = await insforge.database
      .from('users')
      .insert([{
        name,
        email,
        password_hash,
        role: role || null,
        status: status || 'active',
      }]);

    if (dbError) {
      if (dbError.message?.includes('duplicate') || dbError.message?.includes('unique')) {
        return { error: 'A user with this email already exists.' };
      }
      return { error: dbError.message };
    }

    revalidatePath('/users');
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function updateUser(id: string, formData: FormData) {
  try {
    await requireSuperAdmin();

    const name = formData.get('name') as string;
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const role = formData.get('role') as string;
    const status = formData.get('status') as string;

    const updateData: Record<string, any> = {
      name,
      email,
      role: role || null,
      status: status || 'active',
      updated_at: new Date().toISOString(),
    };

    // Only hash and update password if a new password is provided
    if (password && password.length > 0) {
      if (password.length < 6) {
        return { error: 'Password must be at least 6 characters long.' };
      }
      updateData.password_hash = bcrypt.hashSync(password, 10);
    }

    const { error } = await insforge.database
      .from('users')
      .update(updateData)
      .eq('id', id);

    if (error) return { error: error.message };

    revalidatePath('/users');
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function deleteUser(id: string) {
  try {
    await requireSuperAdmin();

    // First delete related sessions and OTPs
    await insforge.database.from('user_sessions').delete().eq('user_id', id);
    await insforge.database.from('login_otps').delete().eq('user_id', id);

    const { error } = await insforge.database
      .from('users')
      .delete()
      .eq('id', id);

    if (error) return { error: error.message };
    revalidatePath('/users');
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}

export async function toggleUserStatus(id: string, currentStatus: string) {
  try {
    await requireSuperAdmin();

    const newStatus = currentStatus === 'active' ? 'inactive' : 'active';

    const { error } = await insforge.database
      .from('users')
      .update({ status: newStatus, updated_at: new Date().toISOString() })
      .eq('id', id);

    if (error) return { error: error.message };
    revalidatePath('/users');
    return { success: true };
  } catch (error: any) {
    return { error: error.message };
  }
}
