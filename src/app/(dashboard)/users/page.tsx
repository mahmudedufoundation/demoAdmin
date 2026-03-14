import { getUsers, getRoles } from './actions';
import UsersClient from './UsersClient';

export default async function UsersPage() {
  const [usersRes, rolesRes] = await Promise.all([getUsers(), getRoles()]);
  
  if (usersRes.error) {
    return <div className="text-red-500 font-medium">Error loading users: {usersRes.error}</div>;
  }
  
  const users = usersRes.data || [];
  const roles = rolesRes.data || [];

  return <UsersClient users={users} roles={roles} />;
}
