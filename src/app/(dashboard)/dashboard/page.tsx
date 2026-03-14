import { insforge } from '@/lib/insforge';
import Link from 'next/link';
import { 
  Heart, FolderKanban, Calendar, Users, 
  HandHeart, FileText, Image, Bell 
} from 'lucide-react';

async function getStats() {
  const [donations, projects, events, users, volunteers, stories, gallery, notices] = await Promise.all([
    insforge.database.from('donations').select('*', { count: 'exact', head: true }),
    insforge.database.from('projects').select('*', { count: 'exact', head: true }),
    insforge.database.from('events').select('*', { count: 'exact', head: true }),
    insforge.database.from('users').select('*', { count: 'exact', head: true }),
    insforge.database.from('volunteers').select('*', { count: 'exact', head: true }),
    insforge.database.from('stories').select('*', { count: 'exact', head: true }),
    insforge.database.from('gallery').select('*', { count: 'exact', head: true }),
    insforge.database.from('notices').select('*', { count: 'exact', head: true }),
  ]);

  // Get total donation amount
  const donationAmounts = await insforge.database
    .from('donations')
    .select('amount')
    .eq('status', 'completed');

  const totalRaised = (donationAmounts.data || []).reduce((sum: number, d: any) => sum + (d.amount || 0), 0);

  return {
    donations: donations.count || 0,
    projects: projects.count || 0,
    events: events.count || 0,
    users: users.count || 0,
    volunteers: volunteers.count || 0,
    stories: stories.count || 0,
    gallery: gallery.count || 0,
    notices: notices.count || 0,
    totalRaised,
  };
}

async function getRecentActivity() {
  const [recentDonations, recentVolunteers] = await Promise.all([
    insforge.database.from('donations').select('*').order('created_at', { ascending: false }).limit(5),
    insforge.database.from('volunteers').select('*').eq('status', 'pending').order('created_at', { ascending: false }).limit(5),
  ]);
  return {
    recentDonations: recentDonations.data || [],
    recentVolunteers: recentVolunteers.data || [],
  };
}

export default async function DashboardPage() {
  const [stats, activity] = await Promise.all([getStats(), getRecentActivity()]);

  const statCards = [
    { title: 'Total Donations', value: stats.donations, href: '/donations', icon: Heart, color: 'text-rose-400' },
    { title: 'Total Raised', value: `$${stats.totalRaised.toLocaleString()}`, href: '/donations', icon: Heart, color: 'text-emerald-400', isAmount: true },
    { title: 'Projects', value: stats.projects, href: '/projects', icon: FolderKanban, color: 'text-blue-400' },
    { title: 'Events', value: stats.events, href: '/events', icon: Calendar, color: 'text-purple-400' },
    { title: 'Registered Users', value: stats.users, href: '/users', icon: Users, color: 'text-cyan-400' },
    { title: 'Volunteer Applications', value: stats.volunteers, href: '/volunteers', icon: HandHeart, color: 'text-amber-400' },
    { title: 'Stories', value: stats.stories, href: '/stories', icon: FileText, color: 'text-teal-400' },
    { title: 'Gallery Photos', value: stats.gallery, href: '/gallery', icon: Image, color: 'text-orange-400' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold mb-8 text-white">Dashboard Overview</h1>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.title}
              href={card.href}
              className="bg-neutral-900 border border-neutral-800 rounded-xl p-6 flex flex-col justify-between hover:border-neutral-700 hover:bg-neutral-800/50 transition-all group"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-medium text-neutral-400">{card.title}</h3>
                <div className={`p-2 rounded-lg bg-neutral-800 ${card.color}`}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className={`text-3xl font-bold ${card.isAmount ? 'text-emerald-400' : 'text-white'} group-hover:scale-105 transition-transform origin-left`}>
                {typeof card.value === 'number' ? card.value.toLocaleString() : card.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Donations */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">Recent Donations</h2>
            <Link href="/donations" className="text-xs text-emerald-500 hover:text-emerald-400">View all →</Link>
          </div>
          <div className="divide-y divide-neutral-800">
            {activity.recentDonations.length === 0 ? (
              <p className="text-neutral-500 text-sm py-4 text-center">No donations yet</p>
            ) : (
              activity.recentDonations.map((d: any) => (
                <div key={d.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-200">{d.donor_name || 'Anonymous'}</p>
                    <p className="text-xs text-neutral-500">{d.donor_email || '—'}</p>
                  </div>
                  <span className="text-emerald-400 font-bold">${(d.amount || 0).toLocaleString()}</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Pending Volunteers */}
        <div className="bg-neutral-900 border border-neutral-800 rounded-xl p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-white">Pending Volunteers</h2>
            <Link href="/volunteers" className="text-xs text-emerald-500 hover:text-emerald-400">Manage →</Link>
          </div>
          <div className="divide-y divide-neutral-800">
            {activity.recentVolunteers.length === 0 ? (
              <p className="text-neutral-500 text-sm py-4 text-center">No pending applications</p>
            ) : (
              activity.recentVolunteers.map((v: any) => (
                <div key={v.id} className="py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-neutral-200">{v.name || 'Unknown'}</p>
                    <p className="text-xs text-neutral-500">{v.skills || v.availability || '—'}</p>
                  </div>
                  <span className="text-xs px-2 py-1 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-full font-medium">Pending</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
