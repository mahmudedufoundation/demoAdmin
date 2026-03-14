import { getRoles } from './actions';
import RolesClient from './RolesClient';

export default async function RolesPage() {
  const { data: roles, error } = await getRoles();

  if (error) {
    return <div className="p-8 text-red-500">Error loading roles: {error}</div>;
  }

  return <RolesClient roles={roles || []} />;
}
