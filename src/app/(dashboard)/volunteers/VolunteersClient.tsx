'use client';

import { useState } from 'react';
import { HandHeart, Trash2, Phone, Mail, CheckCircle, Clock, XCircle } from 'lucide-react';

const STATUS_CONFIG: Record<string, { label: string; color: string; icon: any }> = {
  pending:   { label: 'Pending',   color: 'bg-amber-500/10 text-amber-400 border-amber-500/20',   icon: Clock },
  approved:  { label: 'Approved',  color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20', icon: CheckCircle },
  rejected:  { label: 'Rejected',  color: 'bg-red-500/10 text-red-400 border-red-500/20',         icon: XCircle },
};

export default function VolunteersClient({
  volunteers,
  onUpdateStatus,
  onDelete,
}: {
  volunteers: any[];
  onUpdateStatus: (id: string, status: string) => Promise<any>;
  onDelete: (id: string) => Promise<any>;
}) {
  const [loadingId, setLoadingId] = useState<string | null>(null);

  const handleStatusChange = async (id: string, status: string) => {
    setLoadingId(id);
    const res = await onUpdateStatus(id, status);
    setLoadingId(null);
    if (res?.error) alert(res.error);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to remove this volunteer?')) return;
    setLoadingId(id);
    const res = await onDelete(id);
    setLoadingId(null);
    if (res?.error) alert(res.error);
  };

  const pending = volunteers.filter(v => v.status === 'pending').length;
  const approved = volunteers.filter(v => v.status === 'approved').length;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Volunteer Applications</h1>
        <div className="flex gap-3">
          <span className="text-sm text-amber-400 bg-amber-500/10 border border-amber-500/20 px-3 py-1 rounded-full">{pending} Pending</span>
          <span className="text-sm text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">{approved} Approved</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {volunteers.length === 0 ? (
          <div className="col-span-full border border-neutral-800 rounded-lg p-12 text-center">
            <HandHeart className="w-12 h-12 text-neutral-700 mx-auto mb-3" />
            <p className="text-neutral-500">No volunteer applications yet</p>
          </div>
        ) : (
          volunteers.map(v => {
            const statusCfg = STATUS_CONFIG[v.status] || STATUS_CONFIG.pending;
            const StatusIcon = statusCfg.icon;
            return (
              <div key={v.id} className={`bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col transition-opacity ${loadingId === v.id ? 'opacity-50' : ''}`}>
                <div className="p-5 flex-1">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-bold text-white text-base">{v.name || 'Unnamed'}</h3>
                      <p className="text-xs text-neutral-500 mt-0.5">{v.availability || 'Availability not set'}</p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border flex items-center gap-1 ${statusCfg.color}`}>
                      <StatusIcon className="w-3 h-3" />
                      {statusCfg.label}
                    </span>
                  </div>
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center gap-2 text-sm text-neutral-400">
                      <Mail className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span className="truncate">{v.email || '—'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-neutral-400">
                      <Phone className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                      <span>{v.phone || '—'}</span>
                    </div>
                  </div>
                  {v.skills && (
                    <div className="mt-3">
                      <p className="text-xs text-neutral-500 uppercase tracking-wider mb-1.5">Skills</p>
                      <p className="text-sm text-neutral-300">{v.skills}</p>
                    </div>
                  )}
                </div>
                <div className="border-t border-neutral-800 p-3 bg-neutral-800/30 flex items-center justify-between gap-2">
                  <div className="flex gap-1.5">
                    <button
                      onClick={() => handleStatusChange(v.id, 'approved')}
                      disabled={v.status === 'approved' || loadingId === v.id}
                      className="text-xs px-3 py-1.5 bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/40 rounded-md font-medium transition-colors disabled:opacity-40"
                    >Approve</button>
                    <button
                      onClick={() => handleStatusChange(v.id, 'rejected')}
                      disabled={v.status === 'rejected' || loadingId === v.id}
                      className="text-xs px-3 py-1.5 bg-red-900/20 text-red-400 hover:bg-red-900/40 rounded-md font-medium transition-colors disabled:opacity-40"
                    >Reject</button>
                  </div>
                  <button onClick={() => handleDelete(v.id)} disabled={loadingId === v.id} className="text-red-500/60 hover:text-red-400 transition-colors">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
