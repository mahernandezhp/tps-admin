'use client';
import { apiFetch } from '@/lib/api';

import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import { RichTextEditor } from '@/components/RichTextEditor';

interface ProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  product: any | null;
  categories: any[];
  onSuccess: () => void;
}

export default function ProductModal({ isOpen, onClose, product, categories, onSuccess }: ProductModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    sku: '',
    price: '',
    stock_quantity: '',
    category_id: '',
    description: '',
    short_description: '',
    meta_title: '',
    meta_description: '',
    meta_keywords: '',
    is_active: true
  });

  useEffect(() => {
    if (isOpen) {
      if (product) {
        setFormData({
          name: product.name || '',
          sku: product.sku || '',
          price: product.price || '',
          stock_quantity: product.stock_quantity || '',
          category_id: product.category_id || '',
          description: product.description || '',
          short_description: product.short_description || '',
          meta_title: product.meta_title || '',
          meta_description: product.meta_description || '',
          meta_keywords: product.meta_keywords || '',
          is_active: product.is_active === 1 || product.is_active === true
        });
      } else {
        setFormData({
          name: '',
          sku: '',
          price: '',
          stock_quantity: '',
          category_id: '',
          description: '',
          short_description: '',
          meta_title: '',
          meta_description: '',
          meta_keywords: '',
          is_active: true
        });
      }
    }
  }, [isOpen, product]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const url = product 
      ? `${process.env.NEXT_PUBLIC_API_URL}/backoffice/products/${product.id}`
      : `${process.env.NEXT_PUBLIC_API_URL}/backoffice/products`;
      
    const method = product ? 'PUT' : 'POST';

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
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-4xl translate-x-[-50%] translate-y-[-50%] gap-4 border bg-white p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg max-h-[90vh] overflow-y-auto">
          <div className="flex flex-col space-y-1.5 text-center sm:text-left">
            <Dialog.Title className="text-lg font-semibold leading-none tracking-tight text-[#181818]">
              {product ? 'Edit Product' : 'New Product'}
            </Dialog.Title>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-700 block mb-1">Product Name *</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>
              
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">SKU</label>
                <input type="text" value={formData.sku} onChange={e => setFormData({...formData, sku: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Category</label>
                <select value={formData.category_id} onChange={e => setFormData({...formData, category_id: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500">
                  <option value="">-- No Category --</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Price *</label>
                <input required type="number" step="0.01" value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Stock Quantity *</label>
                <input required type="number" value={formData.stock_quantity} onChange={e => setFormData({...formData, stock_quantity: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>
              
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-700 block mb-1">Short Description</label>
                <RichTextEditor value={formData.short_description} onChange={(val) => setFormData({...formData, short_description: val})} />
              </div>
              
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-700 block mb-1">Full Description</label>
                <RichTextEditor value={formData.description} onChange={(val) => setFormData({...formData, description: val})} />
              </div>
              
              <div className="col-span-2 pt-4 border-t border-gray-200 mt-2">
                <h3 className="text-sm font-semibold text-gray-800 mb-2">SEO Info</h3>
              </div>
              
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-700 block mb-1">Meta Title</label>
                <input type="text" value={formData.meta_title} onChange={e => setFormData({...formData, meta_title: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>
              
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-700 block mb-1">Meta Description</label>
                <textarea rows={2} value={formData.meta_description} onChange={e => setFormData({...formData, meta_description: e.target.value})} className="flex w-full rounded-md border border-gray-300 bg-transparent px-3 py-2 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>
              
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-700 block mb-1">Meta Keywords</label>
                <input type="text" value={formData.meta_keywords} onChange={e => setFormData({...formData, meta_keywords: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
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
            <button onClick={onClose} className="absolute right-4 top-4 rounded-sm opacity-70 ring-offset-white transition-opacity hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-gray-400 focus:ring-offset-2 disabled:pointer-events-none data-[state=open]:bg-gray-100 data-[state=open]:text-gray-500">
              <X className="h-4 w-4" />
              <span className="sr-only">Close</span>
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
