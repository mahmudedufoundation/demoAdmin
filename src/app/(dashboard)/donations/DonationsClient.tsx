'use client';

import { useState } from 'react';
import { Heart, Trash2, DollarSign, Mail, User, CreditCard } from 'lucide-react';

export default function DonationsClient({ donations }: { donations: any[] }) {
  const total = donations.reduce((sum, d) => sum + (d.amount || 0), 0);

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Donation Records</h1>
        <div className="bg-emerald-900/40 border border-emerald-700 rounded-lg px-4 py-2 flex items-center gap-2">
          <DollarSign className="w-4 h-4 text-emerald-400" />
          <span className="text-emerald-400 font-bold text-lg">${total.toLocaleString()}</span>
          <span className="text-neutral-400 text-sm">total raised</span>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
          <p className="text-sm text-neutral-400">Total Donations</p>
          <p className="text-2xl font-bold text-white mt-1">{donations.length}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
          <p className="text-sm text-neutral-400">Total Raised</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">${total.toLocaleString()}</p>
        </div>
        <div className="bg-neutral-900 border border-neutral-800 rounded-lg p-4">
          <p className="text-sm text-neutral-400">Average Donation</p>
          <p className="text-2xl font-bold text-white mt-1">
            ${donations.length > 0 ? Math.round(total / donations.length).toLocaleString() : 0}
          </p>
        </div>
      </div>

      {/* Donations Table */}
      <div className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden">
        <table className="w-full text-left">
          <thead className="border-b border-neutral-800 bg-neutral-800/50">
            <tr>
              <th className="px-6 py-4 font-medium text-sm text-neutral-400 uppercase tracking-wider">Donor</th>
              <th className="px-6 py-4 font-medium text-sm text-neutral-400 uppercase tracking-wider">Email</th>
              <th className="px-6 py-4 font-medium text-sm text-neutral-400 uppercase tracking-wider">Amount</th>
              <th className="px-6 py-4 font-medium text-sm text-neutral-400 uppercase tracking-wider">Method</th>
              <th className="px-6 py-4 font-medium text-sm text-neutral-400 uppercase tracking-wider">Status</th>
              <th className="px-6 py-4 font-medium text-sm text-neutral-400 uppercase tracking-wider">Date</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-neutral-800">
            {donations.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-6 py-12 text-center">
                  <Heart className="w-10 h-10 text-neutral-700 mx-auto mb-3" />
                  <p className="text-neutral-500">No donations recorded yet</p>
                </td>
              </tr>
            ) : (
              donations.map(donation => (
                <tr key={donation.id} className="hover:bg-neutral-800/30 transition-colors">
                  <td className="px-6 py-4 text-neutral-200 font-medium">
                    <div className="flex items-center gap-2">
                      <div className="size-8 bg-neutral-800 rounded-full flex items-center justify-center">
                        <User className="w-4 h-4 text-neutral-500" />
                      </div>
                      {donation.donor_name || 'Anonymous'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-neutral-400">
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5" />
                      {donation.donor_email || '—'}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-emerald-400 font-bold text-lg">
                    ${(donation.amount || 0).toLocaleString()}
                  </td>
                  <td className="px-6 py-4 text-neutral-400 capitalize">
                    <div className="flex items-center gap-1.5">
                      <CreditCard className="w-3.5 h-3.5" />
                      {donation.payment_method || '—'}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      donation.status === 'completed' ? 'bg-emerald-500/10 text-emerald-500 border border-emerald-500/20' :
                      donation.status === 'pending' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                      'bg-neutral-800 text-neutral-400'
                    }`}>
                      {donation.status || 'unknown'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-neutral-500 text-sm">
                    {donation.created_at ? new Date(donation.created_at).toLocaleDateString('en-US', {
                      year: 'numeric', month: 'short', day: 'numeric'
                    }) : '—'}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
