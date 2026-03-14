'use client';

import { useState } from 'react';
import { Bell, Plus, Trash2, Calendar } from 'lucide-react';

export default function NoticesClient({
  notices,
  onAdd,
  onDelete,
}: {
  notices: any[];
  onAdd: (formData: FormData) => Promise<any>;
  onDelete: (id: string) => Promise<any>;
}) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    const res = await onAdd(formData);
    setIsSubmitting(false);
    if (res?.error) {
      alert(res.error);
    } else {
      setModalOpen(false);
      (e.target as HTMLFormElement).reset();
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this notice?')) return;
    const res = await onDelete(id);
    if (res?.error) alert(res.error);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Notices Management</h1>
        <button
          onClick={() => setModalOpen(true)}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Post Notice
        </button>
      </div>

      <div className="flex flex-col gap-4">
        {notices.length === 0 ? (
          <div className="border border-neutral-800 rounded-lg p-12 text-center">
            <Bell className="w-12 h-12 text-neutral-700 mx-auto mb-3" />
            <p className="text-neutral-500">No notices posted yet</p>
          </div>
        ) : (
          notices.map(notice => (
            <div key={notice.id} className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 flex items-start gap-5 group hover:border-neutral-700 transition-colors">
              <div className="size-12 bg-emerald-500/10 rounded-xl flex items-center justify-center shrink-0">
                <Bell className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-bold text-white text-lg leading-snug">{notice.title}</h3>
                  <button onClick={() => handleDelete(notice.id)} className="text-red-500/50 hover:text-red-400 transition-colors shrink-0 mt-0.5 opacity-0 group-hover:opacity-100">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <p className="text-neutral-400 mt-2 leading-relaxed whitespace-pre-line">{notice.description}</p>
                <div className="flex items-center gap-1.5 mt-3 text-xs text-neutral-600">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(notice.publish_date || notice.created_at).toLocaleDateString('en-US', {
                    year: 'numeric', month: 'long', day: 'numeric'
                  })}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Notice Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl w-full max-w-lg p-6">
            <h2 className="text-xl font-bold mb-4 text-white">Post New Notice</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Title *</label>
                <input required name="title" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="Notice Title" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Description *</label>
                <textarea required name="description" rows={4} className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-y" placeholder="Notice content..." />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Publish Date</label>
                <input name="publish_date" type="date" defaultValue={new Date().toISOString().substring(0, 10)} className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" />
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-neutral-400 hover:text-white transition-colors">Cancel</button>
                <button disabled={isSubmitting} type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Posting...' : 'Post Notice'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
