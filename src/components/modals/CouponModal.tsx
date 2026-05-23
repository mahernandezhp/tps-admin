'use client';
import { apiFetch } from '@/lib/api';

import { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';

interface CouponModalProps {
  isOpen: boolean;
  onClose: () => void;
  coupon: any | null;
  onSuccess: () => void;
}

export default function CouponModal({ isOpen, onClose, coupon, onSuccess }: CouponModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    discount_type: 'percent',
    discount_value: '',
    minimum_amount: '',
    quantity: '100',
    date_from: '',
    date_to: '',
    is_active: true
  });

  useEffect(() => {
    if (isOpen) {
      if (coupon) {
        setFormData({
          name: coupon.name || '',
          code: coupon.code || '',
          discount_type: coupon.discount_type || 'percent',
          discount_value: coupon.discount_value || '',
          minimum_amount: coupon.minimum_amount || '',
          quantity: coupon.quantity || '',
          date_from: coupon.date_from ? coupon.date_from.split(' ')[0] : '',
          date_to: coupon.date_to ? coupon.date_to.split(' ')[0] : '',
          is_active: coupon.is_active === 1 || coupon.is_active === true
        });
      } else {
        setFormData({
          name: '',
          code: '',
          discount_type: 'percent',
          discount_value: '',
          minimum_amount: '',
          quantity: '100',
          date_from: '',
          date_to: '',
          is_active: true
        });
      }
    }
  }, [isOpen, coupon]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    const url = coupon 
      ? `${process.env.NEXT_PUBLIC_API_URL}/backoffice/coupons/${coupon.id}`
      : `${process.env.NEXT_PUBLIC_API_URL}/backoffice/coupons`;
      
    const method = coupon ? 'PUT' : 'POST';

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
        <Dialog.Content className="fixed left-[50%] top-[50%] z-50 grid w-full max-w-3xl translate-x-[-50%] translate-y-[-50%] gap-4 border bg-white p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 sm:rounded-lg max-h-[90vh] overflow-y-auto">
          <div className="flex flex-col space-y-1.5 text-center sm:text-left">
            <Dialog.Title className="text-lg font-semibold leading-none tracking-tight text-[#181818]">
              {coupon ? 'Edit Coupon / Cart Rule' : 'New Coupon / Cart Rule'}
            </Dialog.Title>
          </div>
          
          <form onSubmit={handleSubmit} className="space-y-4 py-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-xs font-medium text-gray-700 block mb-1">Coupon Name *</label>
                <input required type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>
              
              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Code (Optional, leave empty to auto-generate)</label>
                <input type="text" value={formData.code} onChange={e => setFormData({...formData, code: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Quantity Available *</label>
                <input type="number" required value={formData.quantity} onChange={e => setFormData({...formData, quantity: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Discount Type *</label>
                <select value={formData.discount_type} onChange={e => setFormData({...formData, discount_type: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500">
                  <option value="percent">Percentage (%)</option>
                  <option value="amount">Fixed Amount ($)</option>
                  <option value="free_shipping">Free Shipping</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Discount Value</label>
                <input type="number" step="0.01" disabled={formData.discount_type === 'free_shipping'} value={formData.discount_value} onChange={e => setFormData({...formData, discount_value: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500 disabled:opacity-50" />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Minimum Amount</label>
                <input type="number" step="0.01" value={formData.minimum_amount} onChange={e => setFormData({...formData, minimum_amount: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>
              
              <div className="col-span-2 pt-4 border-t border-gray-200 mt-2">
                <h3 className="text-sm font-semibold text-gray-800 mb-2">Validity</h3>
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Valid From</label>
                <input type="date" value={formData.date_from} onChange={e => setFormData({...formData, date_from: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>

              <div>
                <label className="text-xs font-medium text-gray-700 block mb-1">Valid To</label>
                <input type="date" value={formData.date_to} onChange={e => setFormData({...formData, date_to: e.target.value})} className="flex h-9 w-full rounded-md border border-gray-300 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-500" />
              </div>
              
              <div className="col-span-2 flex items-center mt-2">
                <input type="checkbox" id="is_active_coupon" checked={formData.is_active} onChange={e => setFormData({...formData, is_active: e.target.checked})} className="mr-2 h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500" />
                <label htmlFor="is_active_coupon" className="text-sm text-gray-700">Active</label>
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
