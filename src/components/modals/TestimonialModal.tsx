'use client';
import { apiFetch } from '@/lib/api';

import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

interface TestimonialModalProps {
  isOpen: boolean;
  onClose: () => void;
  testimonial: any | null;
  onSuccess: () => void;
}

export default function TestimonialModal({ isOpen, onClose, testimonial, onSuccess }: TestimonialModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    submitter_name: '',
    message: '',
    from_location: '',
    image_path: '',
    is_active: true
  });

  useEffect(() => {
    if (isOpen) {
      if (testimonial) {
        setFormData({
          title: testimonial.title || '',
          submitter_name: testimonial.submitter_name || '',
          message: testimonial.message || '',
          from_location: testimonial.from_location || '',
          image_path: testimonial.image_path || '',
          is_active: testimonial.is_active === 1 || testimonial.is_active === true
        });
      } else {
        setFormData({
          title: '',
          submitter_name: '',
          message: '',
          from_location: '',
          image_path: '',
          is_active: true
        });
      }
    }
  }, [isOpen, testimonial]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const url = testimonial 
      ? `${process.env.NEXT_PUBLIC_API_URL}/backoffice/testimonials/${testimonial.id}`
      : `${process.env.NEXT_PUBLIC_API_URL}/backoffice/testimonials`;
      
    const method = testimonial ? 'PUT' : 'POST';

    try {
      const res = await apiFetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        onSuccess();
        onClose();
      } else {
        const data = await res.json();
        alert('Error: ' + JSON.stringify(data.errors || data.message));
      }
    } catch (error) {
      console.error('Error:', error);
      alert('Error de conexión');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/40 z-50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0" />
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-white p-6 shadow-lg duration-200 sm:rounded-lg">
          <div className="flex flex-col space-y-1.5 text-center sm:text-left">
            <Dialog.Title className="text-lg font-semibold leading-none tracking-tight text-[#181818]">
              {testimonial ? 'Edit Testimonial' : 'New Testimonial'}
            </Dialog.Title>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-700 block mb-1">Submitter Name *</label>
                <input required type="text" value={formData.submitter_name} onChange={e => setFormData({...formData, submitter_name: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>
              
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Title</label>
                <input type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Location</label>
                <input type="text" value={formData.from_location} onChange={e => setFormData({...formData, from_location: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>

              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-700 block mb-1">Message *</label>
                <textarea required rows={4} value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} className="flex w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>

              <div className="col-span-2 flex items-center mt-2">
                <input type="checkbox" id="is_active" checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})} className="mr-2 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <label htmlFor="is_active" className="text-sm text-gray-700">Active</label>
              </div>
            </div>

            <div className="flex justify-end space-x-2 mt-6">
              <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium border border-gray-300 rounded hover:bg-gray-50 text-gray-700">Cancel</button>
              <button type="submit" disabled={isSubmitting} className="px-4 py-2 text-sm font-medium rounded text-white bg-[#0176D3] hover:bg-[#015ba5] disabled:opacity-50">
                {isSubmitting ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>

          <Dialog.Close asChild>
            <button onClick={onClose} className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
