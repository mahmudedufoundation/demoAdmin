'use client';

import { useState } from 'react';
import { addProject, deleteProject } from './actions';
import { Plus, Trash2, Edit, UploadCloud } from 'lucide-react';
import { createClient } from '@insforge/sdk';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export default function ProjectsClient({ projects }: { projects: any[] }) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    
    try {
      if (imageFile) {
        // Upload image to Insforge
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${Math.random()}.${fileExt}`;
        const filePath = `projects/${fileName}`;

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

      const res = await addProject(formData);
      
      if (res?.error) {
        alert(res.error);
      } else {
        setModalOpen(false);
        setImageFile(null);
      }
    } catch (err: any) {
      alert(err.message || 'An error occurred during upload.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this project?')) {
      const res = await deleteProject(id);
      if (res?.error) alert(res.error);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Projects Management</h1>
        <button 
          onClick={() => {
            setModalOpen(true);
            setImageFile(null);
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Project
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {projects.length === 0 ? (
          <div className="col-span-full border border-neutral-800 rounded-lg p-8 text-center text-neutral-500">
            No projects found
          </div>
        ) : (
          projects.map(project => (
            <div key={project.id} className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden flex flex-col">
              {project.image_url && (
                <div className="w-full h-48 overflow-hidden bg-neutral-800">
                  <img src={project.image_url} alt={project.title} className="w-full h-full object-cover" />
                </div>
              )}
              <div className="p-5 flex-1">
                <div className="flex items-start justify-between mb-2">
                  <h3 className="font-bold text-white text-lg leading-tight truncate pr-4">{project.title}</h3>
                  <span className={`shrink-0 px-2 py-1 rounded-full text-xs font-medium ${
                    project.status === 'active' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-neutral-800 text-neutral-400'
                  }`}>
                    {project.status}
                  </span>
                </div>
                <p className="text-neutral-400 text-sm line-clamp-2 mb-4">
                  {project.description || 'No description provided.'}
                </p>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500">Goal Amount:</span>
                    <span className="text-white font-medium">${project.goal_amount?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-neutral-500">Raised:</span>
                    <span className="text-emerald-400 font-medium">${project.raised_amount?.toLocaleString() || '0'}</span>
                  </div>
                </div>
              </div>
              <div className="bg-neutral-800/50 border-t border-neutral-800 px-5 py-3 flex items-center justify-between">
                <button className="text-xs text-neutral-400 hover:text-white font-medium flex items-center gap-1 transition-colors">
                  <Edit className="w-3 h-3" /> Edit
                </button>
                <button onClick={() => handleDelete(project.id)} className="text-xs text-red-500/80 hover:text-red-400 font-medium flex items-center gap-1 transition-colors">
                  <Trash2 className="w-3 h-3" /> Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-lg shadow-xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 text-white">Create New Project</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Image Upload Area */}
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Project Image</label>
                <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-neutral-800 border-dashed rounded-md bg-neutral-950/50">
                  <div className="space-y-1 text-center">
                    {imageFile ? (
                      <div className="text-sm text-emerald-400 flex flex-col items-center">
                        <img src={URL.createObjectURL(imageFile)} alt="Preview" className="h-24 object-contain mb-2 rounded" />
                        <span>{imageFile.name} connected</span>
                        <button type="button" onClick={() => setImageFile(null)} className="text-xs text-red-400 mt-1 hover:text-red-300">Remove</button>
                      </div>
                    ) : (
                      <>
                        <UploadCloud className="mx-auto h-12 w-12 text-neutral-500" />
                        <div className="flex text-sm text-neutral-400 justify-center">
                          <label htmlFor="file-upload" className="relative cursor-pointer bg-neutral-900 rounded-md font-medium text-emerald-500 hover:text-emerald-400 focus-within:outline-none focus-within:ring-2 focus-within:ring-emerald-500">
                            <span>Upload a file</span>
                            <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                          </label>
                          <p className="pl-1">or drag and drop</p>
                        </div>
                        <p className="text-xs text-neutral-500">PNG, JPG, GIF up to 10MB</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Title</label>
                <input required name="title" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="Project Title" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Description</label>
                <textarea required name="description" rows={3} className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="What is this project about?"></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Goal Amount ($)</label>
                  <input required name="goal_amount" type="number" step="0.01" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="10000" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Status</label>
                  <select name="status" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500">
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="paused">Paused</option>
                  </select>
                </div>
              </div>
              
              <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-neutral-800">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-neutral-400 hover:text-white transition-colors">
                  Cancel
                </button>
                <button disabled={isSubmitting} type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Saving...' : 'Create Project'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
