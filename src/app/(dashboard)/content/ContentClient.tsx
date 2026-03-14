'use client';

import { useState } from 'react';
import { LayoutTemplate, Plus, Trash2, Edit } from 'lucide-react';
import { addOrUpdateContent, deleteContent } from './actions';

export default function ContentClient({ contentDocs }: { contentDocs: any[] }) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [editData, setEditData] = useState<any>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMsg('');
    const formData = new FormData(e.currentTarget);
    const res = await addOrUpdateContent(null, formData);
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
    const res = await deleteContent(id);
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
            <LayoutTemplate className="text-emerald-500 w-8 h-8" /> 
            Content Management
          </h1>
          <p className="text-sm text-neutral-400 mt-1">Manage global text keys and layout strings.</p>
        </div>
        <button
          onClick={() => { setEditData(null); setModalOpen(true); setErrorMsg(''); }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2.5 rounded-lg font-medium shadow-sm transition-colors flex items-center gap-2 text-sm"
        >
          <Plus className="w-4 h-4" /> Create Content Key
        </button>
      </div>

      <div className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-neutral-800/50 border-b border-neutral-800 text-sm font-semibold text-neutral-300">
                <th className="p-4">Section Name</th>
                <th className="p-4">Content Key</th>
                <th className="p-4 w-1/2">Content Value</th>
                <th className="p-4 text-center">Controls</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-800/50 text-sm">
              {contentDocs.length === 0 ? (
                <tr>
                  <td colSpan={4} className="p-8 text-center text-neutral-500">
                    No content keys found.
                  </td>
                </tr>
              ) : (
                contentDocs.map((item) => (
                  <tr key={item.id} className="hover:bg-neutral-800/30 transition-colors">
                    <td className="p-4 font-medium text-white">{item.section_name}</td>
                    <td className="p-4 text-emerald-400 font-mono text-xs">{item.content_key}</td>
                    <td className="p-4 text-neutral-400 truncate max-w-xs">{item.content_value}</td>
                    <td className="p-4 text-center flex justify-center gap-2">
                      <button
                        onClick={() => handleEdit(item)}
                        className="p-2 text-blue-400 hover:text-white hover:bg-blue-500/20 rounded-md transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id, item.content_key)}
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
              <LayoutTemplate className="w-5 h-5 text-emerald-500" /> {editData ? 'Update Content' : 'Create Content Key'}
            </h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              {errorMsg && (
                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400">
                  {errorMsg}
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Section Name</label>
                  <input defaultValue={editData?.section_name || ''} required name="section_name" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-emerald-500" placeholder="e.g. Homepage" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Content Key <span className="text-neutral-600 text-[10px] ml-1">(Must be unique)</span></label>
                  <input defaultValue={editData?.content_key || ''} required readOnly={!!editData} name="content_key" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-emerald-400 outline-none focus:ring-1 focus:ring-emerald-500 read-only:opacity-60" placeholder="e.g. hero_heading" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Content Value</label>
                <textarea defaultValue={editData?.content_value || ''} required name="content_value" className="w-full h-32 bg-neutral-950 border border-neutral-800 rounded-lg px-3 py-2 text-white outline-none focus:ring-1 focus:ring-emerald-500 resize-none" placeholder="Enter the display text here..." />
              </div>

              <div className="flex items-center justify-end gap-3 pt-5 mt-4 border-t border-neutral-800">
                <button type="button" onClick={() => { setModalOpen(false); setEditData(null); }} className="px-4 py-2 text-sm text-neutral-400 hover:text-white transition-colors">Cancel</button>
                <button disabled={isSubmitting} type="submit" className="bg-emerald-600 hover:bg-emerald-500 text-white px-5 py-2.5 rounded-lg text-sm font-medium transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Saving...' : 'Save Content'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
