'use client';

import { useState, useTransition } from 'react';
import { addUser, deleteUser, updateUser, toggleUserStatus } from './actions';
import { Plus, Trash2, Edit, X, Loader2, UserPlus, Shield, ToggleLeft, ToggleRight } from 'lucide-react';

interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  created_at: string;
  roles?: { role_name: string };
}

interface Role {
  id: string;
  role_name: string;
}

export default function UsersClient({ users, roles }: { users: User[]; roles: Role[] }) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isPending, startTransition] = useTransition();

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);

    let res;
    if (editingUser) {
      res = await updateUser(editingUser.id, formData);
    } else {
      res = await addUser(formData);
    }

    setIsSubmitting(false);

    if (res?.error) {
      alert(res.error);
    } else {
      setModalOpen(false);
      setEditingUser(null);
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete user "${name}"? This will also remove all their sessions and OTP records.`)) {
      const res = await deleteUser(id);
      if (res?.error) alert(res.error);
    }
  };

  const handleToggleStatus = async (id: string, currentStatus: string) => {
    startTransition(async () => {
      const res = await toggleUserStatus(id, currentStatus);
      if (res?.error) alert(res.error);
    });
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setModalOpen(true);
  };

  const openAddModal = () => {
    setEditingUser(null);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingUser(null);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold flex items-center gap-2">
            <Shield className="w-6 h-6 text-emerald-400" />
            User Management
          </h1>
          <p className="text-sm text-neutral-400 mt-1">
            Create and manage user accounts with role-based access control.
          </p>
        </div>
        <button
          onClick={openAddModal}
          className="bg-emerald-600 hover:bg-emerald-500 text-white px-4 py-2.5 rounded-lg font-medium text-sm transition-colors flex items-center gap-2 shadow-lg shadow-emerald-500/20"
        >
          <UserPlus className="w-4 h-4" /> Create User
        </button>
      </div>

      {/* Stats Bar */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
          <p className="text-xs text-neutral-500 uppercase tracking-wider font-medium">Total Users</p>
          <p className="text-2xl font-bold text-white mt-1">{users.length}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
          <p className="text-xs text-neutral-500 uppercase tracking-wider font-medium">Active</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {users.filter(u => u.status === 'active').length}
          </p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
          <p className="text-xs text-neutral-500 uppercase tracking-wider font-medium">Inactive</p>
          <p className="text-2xl font-bold text-red-400 mt-1">
            {users.filter(u => u.status === 'inactive').length}
          </p>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden">
        <table className="w-full text-left max-w-full">
          <thead className="border-b border-neutral-800 bg-neutral-800/50">
            <tr>
              <th className="px-6 py-4 font-medium text-xs text-neutral-400 uppercase tracking-wider">Name</th>
              <th className="px-6 py-4 font-medium text-xs text-neutral-400 uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 font-medium text-xs text-neutral-400 uppercase tracking-wider">Role</th>
              <th className="px-6 py-4 font-medium text-xs text-neutral-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 font-medium text-xs text-neutral-400 uppercase tracking-wider text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {users.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-6 py-12 text-center text-neutral-500">
                  <UserPlus className="w-8 h-8 mx-auto mb-3 text-neutral-600" />
                  <p className="font-medium">No users found</p>
                  <p className="text-sm mt-1">Create a user to get started.</p>
                </td>
              </tr>
            ) : (
              users.map(user => (
                <tr key={user.id} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="px-6 py-4 text-neutral-200 font-medium">{user.name}</td>
                  <td className="px-6 py-4 text-neutral-400 text-sm">{user.email}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {user.roles?.role_name || 'No Role'}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <button
                      onClick={() => handleToggleStatus(user.id, user.status)}
                      disabled={isPending}
                      className="flex items-center gap-2 group cursor-pointer"
                      title={`Click to ${user.status === 'active' ? 'deactivate' : 'activate'}`}
                    >
                      {user.status === 'active' ? (
                        <ToggleRight className="w-5 h-5 text-emerald-400 group-hover:text-emerald-300" />
                      ) : (
                        <ToggleLeft className="w-5 h-5 text-neutral-500 group-hover:text-neutral-300" />
                      )}
                      <span className={`text-xs font-semibold uppercase ${
                        user.status === 'active' ? 'text-emerald-400' : 'text-neutral-500'
                      }`}>
                        {user.status}
                      </span>
                    </button>
                  </td>
                  <td className="px-6 py-4 flex items-center justify-end gap-3">
                    <button
                      onClick={() => openEditModal(user)}
                      className="text-neutral-400 hover:text-sky-400 transition-colors p-1.5 hover:bg-sky-500/10 rounded-md"
                      title="Edit User"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(user.id, user.name)}
                      className="text-neutral-400 hover:text-red-400 transition-colors p-1.5 hover:bg-red-500/10 rounded-md"
                      title="Delete User"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl w-full max-w-md overflow-hidden">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-6 border-b border-neutral-800">
              <div>
                <h2 className="text-lg font-bold text-white">
                  {editingUser ? 'Edit User' : 'Create New User'}
                </h2>
                <p className="text-xs text-neutral-500 mt-0.5">
                  {editingUser ? 'Update user details and permissions.' : 'Set up a new user account with a role.'}
                </p>
              </div>
              <button onClick={closeModal} className="text-neutral-400 hover:text-white transition-colors p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1.5">Full Name</label>
                <input
                  required
                  name="name"
                  type="text"
                  defaultValue={editingUser?.name || ''}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2.5 text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow text-sm"
                  placeholder="John Doe"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1.5">Email Address</label>
                <input
                  required
                  name="email"
                  type="email"
                  defaultValue={editingUser?.email || ''}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2.5 text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow text-sm"
                  placeholder="john@mahmudfoundation.org"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1.5">
                  {editingUser ? 'New Password (leave blank to keep current)' : 'Password'}
                </label>
                <input
                  name="password"
                  type="password"
                  required={!editingUser}
                  minLength={6}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2.5 text-white placeholder-neutral-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow text-sm"
                  placeholder={editingUser ? '••••••••' : 'Min 6 characters'}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1.5">Role</label>
                <select
                  name="role"
                  required
                  defaultValue={editingUser?.role || ''}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow text-sm"
                >
                  <option value="">Select a role...</option>
                  {roles.map(role => (
                    <option key={role.id} value={role.id}>{role.role_name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1.5">Status</label>
                <select
                  name="status"
                  defaultValue={editingUser?.status || 'active'}
                  className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 transition-shadow text-sm"
                >
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 text-sm text-neutral-400 hover:text-white transition-colors rounded-lg hover:bg-neutral-800"
                >
                  Cancel
                </button>
                <button
                  disabled={isSubmitting}
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2 rounded-lg font-semibold transition-colors disabled:opacity-50 text-sm flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      {editingUser ? 'Updating...' : 'Creating...'}
                    </>
                  ) : (
                    editingUser ? 'Update User' : 'Create User'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
