'use client';

import { useState } from 'react';
import { addEvent, deleteEvent } from './actions';
import { Plus, Trash2, Edit, Calendar, MapPin, UploadCloud } from 'lucide-react';
import { createClient } from '@insforge/sdk';

const insforge = createClient({
  baseUrl: process.env.NEXT_PUBLIC_INSFORGE_BASE_URL || '',
  anonKey: process.env.NEXT_PUBLIC_INSFORGE_ANON_KEY || '',
});

export default function EventsClient({ events }: { events: any[] }) {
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
        const filePath = `events/${fileName}`;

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

      const res = await addEvent(formData);
      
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
    if (confirm('Are you sure you want to delete this event?')) {
      const res = await deleteEvent(id);
      if (res?.error) alert(res.error);
    }
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold">Event Management</h1>
        <button 
          onClick={() => {
            setModalOpen(true);
            setImageFile(null);
          }}
          className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium text-sm transition-colors flex items-center gap-2"
        >
          <Plus className="w-4 h-4" /> Add Event
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {events.length === 0 ? (
          <div className="col-span-full border border-neutral-800 rounded-lg p-8 text-center text-neutral-500">
            No events found
          </div>
        ) : (
          events.map(event => (
            <div key={event.id} className="bg-neutral-900 border border-neutral-800 rounded-lg overflow-hidden flex flex-col relative">
              <div className="absolute top-4 right-4 z-10">
                <span className={`px-2 py-1 rounded-full text-xs font-medium backdrop-blur-md ${
                  event.status === 'upcoming' ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 
                  event.status === 'ongoing' ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30' :
                  'bg-neutral-800/80 text-neutral-400 border border-neutral-700'
                }`}>
                  {event.status}
                </span>
              </div>
              
              <div className="h-48 bg-neutral-800 flex items-center justify-center relative overflow-hidden">
                {event.image_url ? (
                  <img src={event.image_url} alt={event.title} className="w-full h-full object-cover" />
                ) : (
                  <>
                    <Calendar className="w-16 h-16 text-neutral-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-neutral-900 to-transparent"></div>
                  </>
                )}
              </div>
              
              <div className="p-5 flex-1 z-10 -mt-8">
                <h3 className="font-bold text-white text-lg leading-tight mb-2 drop-shadow-md">{event.title}</h3>
                <div className="space-y-3 mb-4 mt-4">
                  <div className="flex text-sm text-neutral-400">
                    <Calendar className="w-4 h-4 mr-2 shrink-0 text-emerald-500" />
                    <span className="truncate">{event.event_date ? new Date(event.event_date).toLocaleString() : 'Date TBD'}</span>
                  </div>
                  <div className="flex text-sm text-neutral-400">
                    <MapPin className="w-4 h-4 mr-2 shrink-0 text-emerald-500" />
                    <span className="truncate">{event.location || 'Location TBD'}</span>
                  </div>
                </div>
                <p className="text-neutral-400 text-sm line-clamp-2">
                  {event.description || 'No description provided.'}
                </p>
              </div>
              <div className="bg-neutral-800/50 border-t border-neutral-800 px-5 py-3 flex items-center justify-between">
                <button className="text-xs text-neutral-400 hover:text-white font-medium flex items-center gap-1 transition-colors">
                  <Edit className="w-3 h-3" /> Edit
                </button>
                <button onClick={() => handleDelete(event.id)} className="text-xs text-red-500/80 hover:text-red-400 font-medium flex items-center gap-1 transition-colors">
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
            <h2 className="text-xl font-bold mb-4 text-white">Add New Event</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Image Upload Area */}
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Event Image</label>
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
                            <span>Upload an image</span>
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
                <label className="block text-sm font-medium text-neutral-400 mb-1">Title</label>
                <input required name="title" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="Event Title" />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Description</label>
                <textarea required name="description" rows={3} className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="Details about the event"></textarea>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Date & Time</label>
                  <input required name="event_date" type="datetime-local" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-400 mb-1">Status</label>
                  <select name="status" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white focus:outline-none focus:ring-1 focus:ring-emerald-500">
                    <option value="upcoming">Upcoming</option>
                    <option value="ongoing">Ongoing</option>
                    <option value="past">Past</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-400 mb-1">Location</label>
                <input required name="location" type="text" className="w-full bg-neutral-950 border border-neutral-800 rounded-md px-3 py-2 text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-emerald-500" placeholder="e.g., Dhaka, Bangladesh" />
              </div>
              
              <div className="flex items-center justify-end gap-3 mt-6 pt-4 border-t border-neutral-800">
                <button type="button" onClick={() => setModalOpen(false)} className="px-4 py-2 text-neutral-400 hover:text-white transition-colors">
                  Cancel
                </button>
                <button disabled={isSubmitting} type="submit" className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-md font-medium transition-colors disabled:opacity-50">
                  {isSubmitting ? 'Saving...' : 'Create Event'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
