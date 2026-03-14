'use client';

import { useState } from 'react';
import { Image as ImageIcon, Plus, Trash2, Tag, UploadCloud } from 'lucide-react';
import { createClient } from '@insforge/sdk';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

const CATEGORIES = ['General', 'Events', 'Projects', 'Community', 'Volunteers', 'Team'];

export default function GalleryClient({
  gallery,
  onAdd,
  onDelete,
}: {
  gallery: any[];
  onAdd: (formData: FormData) => Promise<any>;
  onDelete: (id: string) => Promise<any>;
}) {
  const [isModalOpen, setModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filterCat, setFilterCat] = useState('All');
  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    const formData = new FormData(e.currentTarget);
    
    try {
      if (!imageFile) {
        throw new Error('Please select an image file to upload.');
      }

      // Upload image to Insforge
      const fileExt = imageFile.name.split('.').pop();
      const fileName = `${Math.random()}.${fileExt}`;
      const filePath = `gallery/${fileName}`;

      const { error: uploadError } : any = await insforge.storage
        .from('media')
        .upload(filePath, imageFile);

      if (uploadError) {
        throw uploadError;
      }

      const { data: { publicUrl } } = insforge.storage
        .from('media')
        .getPublicUrl(filePath) as any;

      formData.append('media_url', publicUrl);

      const res = await onAdd(formData);
      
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
    if (!confirm('Remove this image from gallery?')) return;
    const res = await onDelete(id);
    if (res?.error) alert(res.error);
  };

  const filtered = filterCat === 'All' ? gallery : gallery.filter(g => g.category === filterCat);
  const allCategories = ['All', ...Array.from(new Set(gallery.map(g => g.category || 'General')))];

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-white">Gallery Management</h1>
        <button
          onClick={() => {
            setModalOpen(true);
            setImageFile(null);
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Photo
        </button>
      </div>

      {/* Category filter */}
      <div className="flex gap-2 flex-wrap mb-6">
        {allCategories.map(cat => (
          <button
            key={cat as string}
            onClick={() => setFilterCat(cat as string)}
            className={`px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
              filterCat === cat ? 'bg-emerald-600 text-white' : 'bg-neutral-800 text-neutral-400 hover:text-white'
            }`}
          >{cat as string}</button>
        ))}
      </div>

      {/* Gallery Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
        {filtered.length === 0 ? (
          <div className="col-span-full border border-neutral-800 rounded-lg p-12 text-center">
            <ImageIcon className="w-12 h-12 text-neutral-700 mx-auto mb-3" />
            <p className="text-neutral-500">No gallery items yet</p>
          </div>
        ) : (
          filtered.map(item => (
            <div key={item.id} className="group relative rounded-xl overflow-hidden aspect-square border border-neutral-800 bg-neutral-900">
              <img
                src={item.media_url}
                alt={item.caption || item.category || 'Gallery image'}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="400"><rect fill="%23262626"/><text x="50%" y="50%" fill="%23666" text-anchor="middle">Image Error</text></svg>';
                }}
              />
              <div className="absolute inset-0 bg-black/0 group-hover:bg-black/50 transition-colors flex items-end justify-between p-3 opacity-0 group-hover:opacity-100">
                <span className="text-white text-xs font-bold bg-emerald-600/80 px-2 py-1 rounded-full flex items-center gap-1">
                  <Tag className="w-3 h-3" />{item.category || 'General'}
                </span>
                <button
                  onClick={() => handleDelete(item.id)}
                  className="bg-red-600/80 hover:bg-red-600 text-white p-1.5 rounded-full transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Image Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-neutral-900 border border-neutral-800 rounded-xl shadow-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">
            <h2 className="text-xl font-bold mb-4 text-white">Add Gallery Image</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Image Upload Area */}
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Image Upload *</label>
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
                            <span>Upload a photo</span>
                            <input id="file-upload" name="file-upload" type="file" className="sr-only" accept="image/*" onChange={(e) => setImageFile(e.target.files?.[0] || null)} />
                          </label>
                        </div>
                        <p className="text-xs text-neutral-500">PNG, JPG, GIF up to 10MB</p>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Category</label>
                <select name="category" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500">
                  {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Caption (optional)</label>
                <input name="caption" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="Brief description" />
              </div>
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-neutral-800">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-neutral-400 hover:text-white transition-colors">Cancel</button>
                <button disabled={isSubmitting} type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Adding...' : 'Add to Gallery'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
