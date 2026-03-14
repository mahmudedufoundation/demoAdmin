'use server';

import { createClient } from '@insforge/sdk';
import bcrypt from 'bcryptjs';
import { createSession } from '@/lib/auth';
import { redirect } from 'next/navigation';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function loginAdmin(prevState: any, formData: FormData) {
  const email = formData.get('email') as string;
  const password = formData.get('password') as string;

  if (!email || !password) {
    return { error: 'Please enter both email and password' };
  }

  // Fetch admin user
  const { data: users, error } = await insforge.database
    .from('admin_users')
    .select('*')
    .eq('email', email)
    .limit(1);

  if (error) {
    console.error('Login DB Error:', error);
    return { 
      error: `Connection Error: ${error.message || JSON.stringify(error)}. Please verify your Vercel Environment Variables.` 
    };
  }

  const user = users?.[0];

  if (!user) {
    return { error: 'Invalid credentials' };
  }

  // Verify password using bcryptjs
  const isMatch = bcrypt.compareSync(password, user.password_hash);

  if (!isMatch) {
    return { error: 'Invalid credentials' };
  }

  // Restrict to Super Admin ONLY
  if (user.role !== 'Super Admin') {
    return { error: 'Unauthorized: Access restricted to Super Admin only. Other staff must use the main website portal.' };
  }

  // Create JWT session token
  await createSession({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    permissions: ['super_admin']
  });

  // Redirect to dashboard
  redirect('/dashboard');
}
