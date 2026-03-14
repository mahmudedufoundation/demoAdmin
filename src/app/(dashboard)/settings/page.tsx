import { getSettings } from './actions';
import SettingsClient from './SettingsClient';

export default async function SettingsPage() {
  const { data: settingsDocs, error } = await getSettings();

  if (error) {
    return <div className="p-8 text-red-500">Error loading settings: {error}</div>;
  }

  return <SettingsClient settingsDocs={settingsDocs || []} />;
}
