'use server';

import { createClient } from '@insforge/sdk';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function getEmployees() {
  const { data, error } = await insforge.database
    .from('users')
    .select(`
      id, name, email, status, created_at,
      roles!inner(id, role_name),
      employee_profiles(employee_id, profile_photo, date_of_birth, address)
    `)
    .eq('roles.role_name', 'Employee')
    .order('created_at', { ascending: false });

  if (error) {
    return { data: null, error: error.message };
  }

  // Map to a flatter structure for the UI
  const employees = data.map((user: any) => ({
    user_id: user.id,
    name: user.name,
    email: user.email,
    status: user.status,
    registered_at: user.created_at,
    role_name: user.roles?.role_name || 'Employee',
    profile: user.employee_profiles && user.employee_profiles.length > 0 
      ? user.employee_profiles[0] 
      : null,
  }));

  return { data: employees, error: null };
}
