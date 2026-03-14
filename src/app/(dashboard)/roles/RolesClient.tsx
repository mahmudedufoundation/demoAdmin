'use client';

import { useState } from 'react';
import { KeySquare, Plus, Trash2, Shield } from 'lucide-react';
import { addRole, deleteRole } from './actions';

const ALL_PERMISSIONS = [
  { id: 'manage_users', label: 'Manage Users' },
  { id: 'manage_projects', label: 'Manage Projects' },
  { id: 'manage_events', label: 'Manage Events' },
  { id: 'manage_donations', label: 'Manage Donations' },
  { id: 'manage_volunteers', label: 'Manage Volunteers' },
  { id: 'manage_content', label: 'Manage Content (Stories, Gallery, Notices, Website Content)' },
  { id: 'manage_team', label: 'Manage Team' },
];

export default function RolesClient({ roles }: { roles: any[] }) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedPermissions, setSelectedPermissions] = useState<string[]>([]);

  const handleTogglePermission = (permId: string) => {
    setSelectedPermissions(prev => 
      prev.includes(permId) ? prev.filter(p => p !== permId) : [...prev, permId]
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    const formData = new FormData(e.currentTarget);
    formData.append('permissions', selectedPermissions.join(','));
    const res = await addRole(null, formData);
    setIsSubmitting(false);

    if (res?.error) {
      setErrorMsg(res.error);
    } else {
      setModalOpen(false);
      setSelectedPermissions([]);
    }
  };

  const handleDelete = async (id: string, roleName: string) => {
    if (roleName === 'Super Admin') {
      alert('Cannot delete Super Admin role.');
      return;
    }
    if (!confirm('Are you sure you want to delete this role?')) return;
    const res = await deleteRole(id);
    if (res?.error) alert(res.error);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-6 border-b border-neutral-800 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <KeySquare className="text-emerald-500 w-8 h-8" /> 
            Role Management
          </h1>
          <p className="text-sm text-neutral-400 mt-1">Define roles and assign specific permissions.</p>
        </div>
        <button
          onClick={() => { setModalOpen(true); setSelectedPermissions([]); setErrorMsg(''); }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg font-medium shadow-sm transition-colors flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Create New Role
        </button>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-800/50 border-b border-neutral-800 text-sm font-semibold text-neutral-300">
                <th className="p-4">Role Name</th>
                <th className="p-4">Permissions Attached</th>
                <th className="p-4 text-center">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50 text-sm">
              {roles.length === 0 ? (
                <tr>
                  <td colSpan={3} className="p-8 text-center text-neutral-500">
                    No roles found.
                  </td>
                </tr>
              ) : (
                roles.map((r) => (
                  <tr key={r.id} className="hover:bg-neutral-800/30 transition-colors">
                    <td className="p-4 font-medium text-white flex items-center gap-3">
                      <div className="size-8 rounded-full bg-emerald-500/10 text-emerald-500 flex items-center justify-center font-bold text-xs ring-1 ring-emerald-500/20">
                        {r.role_name.charAt(0).toUpperCase()}
                      </div>
                      {r.role_name}
                    </td>
                    <td className="p-4 text-neutral-400 flex flex-wrap gap-2">
                      {r.permissions && r.permissions.length > 0 ? (
                        r.permissions.map((p: string) => (
                          <span key={p} className="px-2 py-1 rounded bg-neutral-800 text-neutral-300 text-xs font-mono">{p}</span>
                        ))
                      ) : (
                        <span className="text-neutral-500 italic">No explicit permissions</span>
                      )}
                    </td>
                    <td className="p-4 text-center">
                      <button
                        onClick={() => handleDelete(r.id, r.role_name)}
                        disabled={r.role_name === 'Super Admin'}
                        className={`p-2 rounded-md transition-colors ${
                          r.role_name === 'Super Admin' 
                            ? 'text-neutral-600 cursor-not-allowed opacity-50' 
                            : 'text-red-400 hover:text-white hover:bg-red-500/20'
                        }`}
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
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl w-full max-w-md p-6 relative max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-5 text-white flex items-center gap-2">
              <Shield className="w-5 h-5 text-emerald-500" /> Create System Role
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
                  {errorMsg}
                </div>
              )}
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Role Identifier Name</label>
                <input required name="role_name" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-emerald-500" placeholder="e.g. Finance Manager" />
              </div>
              
              <div className="pt-2">
                <label className="block text-sm font-medium text-neutral-400 mb-3">Assign Permissions</label>
                <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
                  {ALL_PERMISSIONS.map(perm => (
                    <label key={perm.id} className="flex items-center gap-3 p-2 rounded-md hover:bg-neutral-800/50 cursor-pointer border border-transparent hover:border-neutral-800 transition-colors">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded text-emerald-500 bg-neutral-900 border-neutral-700 focus:ring-emerald-500 focus:ring-offset-neutral-900"
                        checked={selectedPermissions.includes(perm.id)}
                        onChange={() => handleTogglePermission(perm.id)}
                      />
                      <span className="text-sm text-neutral-300">{perm.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-5 mt-4 border-t border-neutral-800">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm text-neutral-400 hover:text-white transition-colors">Cancel</button>
                <button disabled={isSubmitting} type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Creating...' : 'Create Role'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
