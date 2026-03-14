'use client';

import { useState } from 'react';
import { Shield, Plus, Trash2, Mail, Lock, UserCog } from 'lucide-react';
import { addAdminUser, deleteAdminUser } from './actions';

const ADMIN_ROLES = [
  'Admin',
  'Finance Manager',
  'Content Manager',
  'Project Manager',
  'Event Manager',
  'Volunteer Manager',
  'Employee',
  'Team Worker',
  'others',
];

export default function AdminsClient({
  admins,
  currentSession,
}: {
  admins: any[];
  currentSession: any;
}) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    const formData = new FormData(e.currentTarget);
    const res = await addAdminUser(formData);
    setIsSubmitting(false);

    if (res?.error) {
      setErrorMsg(res.error);
    } else {
      setModalOpen(false);
      (e.target as HTMLFormElement).reset();
    }
  };

  const handleDelete = async (id: string, role: string) => {
    if (role === 'Super Admin') {
      alert('You cannot delete a Super Admin account.');
      return;
    }
    if (!confirm('Are you sure you want to completely revoke access for this admin?')) return;
    const res = await deleteAdminUser(id);
    if (res?.error) alert(res.error);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-6 border-b border-neutral-800 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <UserCog className="text-emerald-500 w-8 h-8" /> 
            System Administrators
          </h1>
          <p className="text-sm text-neutral-400 mt-1">Manage platform access, permissions, and roles.</p>
        </div>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg font-medium shadow-sm transition-colors flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Create New Admin
        </button>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-800/50 border-b border-neutral-800 text-sm font-semibold text-neutral-300">
                <th className="p-4">Staff Member</th>
                <th className="p-4">Contact</th>
                <th className="p-4">Role Privileges</th>
                <th className="p-4">Created On</th>
                <th className="p-4 text-center">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50 text-sm">
              {admins.length === 0 ? (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-neutral-500">
                    No administrators found.
                  </td>
                </tr>
              ) : (
                admins.map((admin) => (
                  <tr key={admin.id} className="hover:bg-neutral-800/30 transition-colors">
                    <td className="p-4 font-medium text-white flex items-center gap-3">
                      <div className="size-8 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs ring-1 ring-emerald-500/20">
                        {admin.name.charAt(0).toUpperCase()}
                      </div>
                      {admin.name}
                      {currentSession.id === admin.id && (
                        <span className="text-[10px] uppercase tracking-wider font-bold bg-neutral-800 text-neutral-400 px-2 py-0.5 rounded-full ml-2">YOU</span>
                      )}
                    </td>
                    <td className="p-4 text-neutral-400">
                      <span className="flex items-center gap-2"><Mail className="w-3.5 h-3.5 text-neutral-500" />{admin.email}</span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2.5 py-1 rounded-md text-xs font-semibold uppercase tracking-wider ${
                        admin.role === 'Super Admin' 
                          ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' 
                          : admin.role === 'Admin' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-blue-500/10 text-blue-400 border border-blue-500/20'
                        }`}
                      >
                        {admin.role}
                      </span>
                    </td>
                    <td className="p-4 text-neutral-500">
                      {new Date(admin.created_at).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleDelete(admin.id, admin.role)}
                        disabled={admin.role === 'Super Admin'}
                        className={`p-2 rounded-md transition-colors ${
                          admin.role === 'Super Admin' 
                            ? 'text-neutral-600 cursor-not-allowed opacity-50' 
                            : 'text-red-400 hover:text-white hover:bg-red-500/20'
                        }`}
                        title={admin.role === 'Super Admin' ? 'Cannot delete Super Admin' : 'Revoke Access'}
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
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl w-full max-w-md p-6 relative">
            <h2 className="text-xl font-bold mb-5 text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-500" /> Register Admin
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
                  {errorMsg}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Full Name</label>
                <input required name="name" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-emerald-500" placeholder="e.g. John Doe" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Email <span className="text-neutral-600 ml-1">(Used for Login)</span></label>
                <input required name="email" type="email" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-emerald-500" placeholder="admin@domain.com" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1 flex items-center gap-1"><Lock className="w-3.5 h-3.5" /> Temporary Password</label>
                <input required name="password" type="password" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-emerald-500" placeholder="Min 8 characters" minLength={6} />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">System Role</label>
                <select name="role" required className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-emerald-500">
                  <option value="" disabled selected>Assign a permission tier</option>
                  {ADMIN_ROLES.map(role => <option key={role} value={role}>{role}</option>)}
                </select>
                <p className="text-xs text-neutral-500 mt-2 italic">Note: Only you (Super Admin) can create accounts. Newly created accounts will not have the ability to create others.</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-5 mt-4 border-t border-neutral-800">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-neutral-400 hover:text-white transition-colors">Cancel</button>
                <button disabled={isSubmitting} type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Provisioning...' : 'Provision Account'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
