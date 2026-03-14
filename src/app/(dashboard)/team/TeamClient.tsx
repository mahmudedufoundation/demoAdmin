'use client';

import { useState } from 'react';
import { addTeamMember, deleteTeamMember } from './actions';
import { Plus, Trash2, User, UploadCloud } from 'lucide-react';
import { createClient } from '@insforge/sdk';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export default function TeamClient({ teamMembers }: { teamMembers: any[] }) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `team/${fileName}`;

        const { error: uploadError } : any = await insforge.storage
          .from('media')
          .upload(filePath, imageFile);

        if (uploadError) {
          throw uploadError;
        }

        const { data: { publicUrl } } = insforge.storage
          .from('media')
          .getPublicUrl(filePath) as any;

        formData.append('image_url', publicUrl);
      }

      const res = await addTeamMember(formData);
      
      if (res?.error) {
        alert(res.error);
      } else {
        setModalOpen(false);
        setImageFile(null);
        (e.target as HTMLFormElement).reset();
      }
    } catch (err: any) {
      alert(err.message || 'An error occurred during upload.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Delete this team member?')) return;
    const res = await deleteTeamMember(id);
    if (res?.error) alert(res.error);
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Team Management</h1>
        <button
          onClick={() => {
            setModalOpen(true);
            setImageFile(null);
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Team Member
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6">
        {teamMembers.length === 0 ? (
          <div className="col-span-full border border-neutral-800 rounded-lg p-12 text-center">
            <User className="w-12 h-12 text-neutral-700 mx-auto mb-3" />
            <p className="text-neutral-500">No team members added yet.</p>
          </div>
        ) : (
          teamMembers.map(member => (
            <div key={member.id} className="bg-neutral-900 border border-neutral-800 rounded-xl overflow-hidden flex flex-col items-center p-6 relative group">
              <button 
                onClick={() => handleDelete(member.id)} 
                className="absolute top-3 right-3 text-red-500/60 hover:text-red-400 transition-colors opacity-0 group-hover:opacity-100 bg-neutral-950 p-1.5 rounded-full"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              
              <div className="w-24 h-24 rounded-full overflow-hidden mb-4 bg-neutral-800 border-2 border-emerald-500/20">
                {member.image_url ? (
                  <img src={member.image_url} alt={member.name} className="w-full h-full object-cover" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-neutral-500">
                    <User className="w-10 h-10" />
                  </div>
                )}
              </div>
              
              <h3 className="font-bold text-white text-lg text-center mb-1">{member.name}</h3>
              <p className="text-emerald-400 text-sm font-medium text-center mb-3">
                {member.role || 'Team Member'}
              </p>
              {member.bio && (
                <p className="text-neutral-400 text-sm text-center line-clamp-3">
                  {member.bio}
                </p>
              )}
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 text-white">Add New Team Member</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Image Upload Area */}
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Profile Picture</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-neutral-800 border-dashed rounded-md bg-neutral-950/50">
                  <div className="space-y-1 text-center">
                    {imageFile ? (
                      <div className="text-sm text-emerald-400 flex flex-col items-center">
                        <img src={URL.createObjectURL(imageFile)} alt="Preview" className="w-20 h-20 object-cover rounded-full mb-2" />
                        <span>{imageFile.name} connected</span>
                        <button type="button" onClick={() => setImageFile(null)} className="text-xs text-red-400 mt-1 hover:text-red-300">Remove</button>
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="mx-auto h-12 w-12 text-neutral-500" />
                        <div className="flex text-sm text-neutral-400 justify-center">
                          <label htmlFor="file-upload" className="relative cursor-pointer bg-neutral-900 rounded-md font-medium text-emerald-500 hover:text-emerald-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-emerald-500">
                            <span>Upload a photo</span>
                            <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                          </label>
                        </div>
                        <p className="text-xs text-neutral-500">PNG, JPG up to 5MB</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Full Name</label>
                <input required name="name" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="John Doe" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Company Role/Position</label>
                <input required name="role" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="e.g. Marketing Lead" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Bio/Description (optional)</label>
                <textarea name="bio" rows={3} className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 resize-y" placeholder="Brief background about the member..." />
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-neutral-400 hover:text-white transition-colors">Cancel</button>
                <button disabled={isSubmitting} type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Saving...' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
