'use client';

import { useState } from 'react';
import { Settings, Plus, Trash2, Edit } from 'lucide-react';
import { addOrUpdateSetting, deleteSetting } from './actions';

export default function SettingsClient({ settingsDocs }: { settingsDocs: any[] }) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [editData, setEditData] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    const formData = new FormData(e.currentTarget);
    const res = await addOrUpdateSetting(null, formData);
    setIsSubmitting(false);

    if (res?.error) {
      setErrorMsg(res.error);
    } else {
      setModalOpen(false);
      setEditData(null);
    }
  };

  const handleDelete = async (id: string, keyName: string) => {
    if (!confirm(`Are you sure you want to delete ${keyName}?`)) return;
    const res = await deleteSetting(id);
    if (res?.error) alert(res.error);
  };

  const handleEdit = (item: any) => {
    setEditData(item);
    setModalOpen(true);
  };

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 pb-6 border-b border-neutral-800 gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Settings className="text-emerald-500 w-8 h-8" /> 
            System Settings
          </h1>
          <p className="text-sm text-neutral-400 mt-1">Configure global application variables securely.</p>
        </div>
        <button
          onClick={() => { setEditData(null); setModalOpen(true); setErrorMsg(''); }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg font-medium shadow-sm transition-colors flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Add Configuration
        </button>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-800/50 border-b border-neutral-800 text-sm font-semibold text-neutral-300">
                <th className="p-4">Setting Group</th>
                <th className="p-4">Key ID</th>
                <th className="p-4 w-1/2">Data Value</th>
                <th className="p-4 text-center">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50 text-sm">
              {settingsDocs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-neutral-500">
                    No settings found.
                  </td>
                </tr>
              ) : (
                settingsDocs.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-800/30 transition-colors">
                    <td className="p-4 font-medium text-white">{item.setting_group}</td>
                    <td className="p-4 text-amber-500 font-mono text-xs">{item.setting_key}</td>
                    <td className="p-4 text-neutral-400 font-mono text-xs truncate max-w-xs">{item.setting_value}</td>
                    <td className="p-4 text-center flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 text-blue-400 hover:text-white hover:bg-blue-500/20 rounded-md transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.setting_key)}
                        className="p-2 text-red-400 hover:text-white hover:bg-red-500/20 rounded-md transition-colors"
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
          <div className="bg-neutral-900 border border-neutral-800 rounded-2xl shadow-2xl w-full max-w-lg p-6 relative max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-5 text-white flex items-center gap-2">
              <Settings className="w-5 h-5 text-emerald-500" /> {editData ? 'Update Configuration' : 'Create Configuration'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
                  {errorMsg}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Setting Group</label>
                  <input defaultValue={editData?.setting_group || ''} required name="setting_group" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-emerald-500" placeholder="e.g. SMTP Emails" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Key Identifier</label>
                  <input defaultValue={editData?.setting_key || ''} required readOnly={!!editData} name="setting_key" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-amber-500 outline-none focus:ring-1 focus:ring-emerald-500 read-only:opacity-60 font-mono text-sm" placeholder="e.g. PORT_NUMBER" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Value</label>
                <textarea defaultValue={editData?.setting_value || ''} required name="setting_value" className="w-full h-24 font-mono text-sm bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-emerald-500 resize-none" placeholder="Provide setting value..." />
              </div>

              <div className="flex items-center justify-end gap-3 pt-5 mt-4 border-t border-neutral-800">
                <button type="button" onClick={() => { setModalOpen(false); setEditData(null); }} className="px-4 py-2 text-sm text-neutral-400 hover:text-white transition-colors">Cancel</button>
                <button disabled={isSubmitting} type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Saving...' : 'Save Configuration'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
