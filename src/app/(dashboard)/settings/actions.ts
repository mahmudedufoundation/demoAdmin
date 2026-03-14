'use server';

import { createClient } from '@insforge/sdk';
import { revalidatePath } from 'next/cache';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export async function getSettings() {
  const { data, error } = await insforge.database
    .from('system_settings')
    .select('*')
    .order('setting_group', { ascending: true });
  return { data, error: error?.message };
}

export async function addOrUpdateSetting(prevState: any, formData: FormData) {
  const settingGroup = formData.get('setting_group') as string;
  const settingKey = formData.get('setting_key') as string;
  const settingValue = formData.get('setting_value') as string;

  if (!settingGroup || !settingKey || !settingValue) {
    return { error: 'All fields are required.' };
  }

  const { data: existing } = await insforge.database
    .from('system_settings')
    .select('*')
    .eq('setting_key', settingKey)
    .limit(1);

  if (existing && existing.length > 0) {
    const { error: updateError } = await insforge.database
      .from('system_settings')
      .update({ setting_group: settingGroup, setting_value: settingValue, updated_at: new Date().toISOString() })
      .eq('setting_key', settingKey);
    if (updateError) return { error: updateError.message };
  } else {
    const { error: insertError } = await insforge.database
      .from('system_settings')
      .insert([{ setting_group: settingGroup, setting_key: settingKey, setting_value: settingValue }]);
    if (insertError) return { error: insertError.message };
  }

  revalidatePath('/settings');
  return { success: true };
}

export async function deleteSetting(id: string) {
  const { error } = await insforge.database
    .from('system_settings')
    .delete()
    .eq('id', id);

  if (error) return { error: error.message };
  revalidatePath('/settings');
  return { success: true };
}
